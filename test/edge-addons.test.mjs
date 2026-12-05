import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';
import { SUPPORTED_LOCALES, toBcp47 } from '../src/shared/i18n.js';

const read = rel => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');
const manifest = JSON.parse(read('manifest.json'));
const LOCALE_NAMES = { lav: 'lv', deu: 'de', fra: 'fr', spa: 'es', ita: 'it', por: 'pt', nld: 'nl', pol: 'pl', ces: 'cs', ukr: 'uk', swe: 'sv', dan: 'da', nor: 'no', fin: 'fi', tur: 'tr', jpn: 'ja' };

test('store manifest uses localized name and description for every UI language', () => {
  assert.equal(manifest.name, '__MSG_extensionName__');
  assert.equal(manifest.description, '__MSG_extensionDescription__');
  assert.equal(manifest.default_locale, 'en');
  for (const { code } of SUPPORTED_LOCALES) {
    const locale = LOCALE_NAMES[code] || code;
    const messages = JSON.parse(read(`_locales/${locale}/messages.json`));
    assert.ok(messages.extensionName.message.startsWith('PageMuncher'), locale);
    assert.ok(messages.extensionName.message.length <= 75, locale);
    assert.ok(messages.extensionDescription.message.length > 0, locale);
    assert.ok(messages.extensionDescription.message.length <= 132, locale);
    assert.doesNotMatch(messages.extensionDescription.message, /TextMuncher/i, locale);
  }
});

test('every UI language maps to a distinct store locale', () => {
  const mapped = SUPPORTED_LOCALES.map(({ code }) => LOCALE_NAMES[code] || toBcp47(code));
  assert.equal(new Set(mapped).size, SUPPORTED_LOCALES.length);
  assert.ok(mapped.includes('en'));
  assert.ok(mapped.includes('ru'));
});

test('Edge package commands are available', () => {
  const pkg = JSON.parse(read('package.json'));
  assert.ok(pkg.scripts['pack:edge']);
  assert.ok(pkg.scripts['verify:edge']);
});

test('Edge submission guide contains all mandatory sections', () => {
  const guide = read('docs/MICROSOFT_EDGE_ADDONS.md');
  for (const heading of ['Single purpose', 'Permission justification', 'Remote code', 'Data usage', 'Privacy Policy URL', 'Notes for certification']) {
    assert.ok(guide.includes(heading), heading);
  }
  assert.match(guide, /250/);
  assert.match(guide, /300 x 300|300×300/);
  assert.match(guide, /1280 x 800|1280×800/);
  assert.doesNotMatch(guide, /OWNER|<your-email>/);
});

test('generated store ZIP is Edge-compatible when present', async (t) => {
  const file = path.join('dist', 'cws', `pagemuncher-cws-v${manifest.version}.zip`);
  if (!fs.existsSync(file)) return t.skip('run npm run pack:edge to verify the generated package');
  const sourceManifest = JSON.parse(read('manifest.json'));
  const zip = await JSZip.loadAsync(fs.readFileSync(file));
  const names = Object.keys(zip.files);
  assert.ok(names.includes('manifest.json'));
  assert.ok(!names.some(name => name.startsWith('pagemuncher/')));
  assert.ok(!names.some(name => name.startsWith('store/')));
  const compressed = names.filter(name => /\.(?:zip|7z|rar|tar|gz|tgz|bz2|xz)$/i.test(name));
  assert.deepEqual(compressed, [], `Edge rejects nested compressed files: ${compressed.join(', ')}`);
  for (const lang of ['eng', 'rus']) {
    const model = zip.file(`vendor/tesseract/lang/${lang}.traineddata`);
    assert.ok(model, `${lang}.traineddata missing`);
    assert.notEqual((await model.async('nodebuffer')).subarray(0, 2).toString('hex'), '1f8b', `${lang} model is gzip-compressed`);
  }
  assert.equal(JSON.parse(await zip.file('manifest.json').async('string')).version, sourceManifest.version);
  for (const { code } of SUPPORTED_LOCALES) {
    const locale = LOCALE_NAMES[code] || code;
    assert.ok(names.includes(`_locales/${locale}/messages.json`), locale);
  }
  for (const required of ['LICENSE.txt', 'THIRD_PARTY_NOTICES.txt', 'vendor/fonts/LIBERATION_FONT_LICENSE.txt']) {
    assert.ok(names.includes(required), required);
  }
});

test('on-demand CDN languages keep gzip while bundled models stay uncompressed', async () => {
  const fs = await import('node:fs');
  const src = fs.readFileSync(new URL('../src/studio/studio.js', import.meta.url), 'utf8');
  assert.match(src, /gzip:\s*!langPath/, 'gzip must be enabled for jsDelivr languages (only .traineddata.gz is hosted there)');
  assert.doesNotMatch(src, /gzip:\s*false/, 'gzip:false breaks on-demand languages (404 on .traineddata)');
});
