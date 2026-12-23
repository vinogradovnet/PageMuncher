import { test } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { CHROME_WEB_STORE_URL, EDGE_ADDONS_URL } from '../site/i18n/config.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const read = (p) => fs.readFileSync(path.join(ROOT, p), 'utf8');

test('Chrome Web Store listing points at the published item', () => {
  assert.match(
    CHROME_WEB_STORE_URL,
    /^https:\/\/chromewebstore\.google\.com\/detail\/[^/]+\/lmfhdhegccdaenkbejhcccnohbfemfcd$/,
  );
});

test('official Chrome Web Store badge is shipped unmodified (496x150 PNG)', () => {
  const buf = fs.readFileSync(path.join(ROOT, 'site/assets/cws-badge/chrome-web-store.png'));
  assert.equal(buf.toString('ascii', 1, 4), 'PNG');
  assert.equal(buf.readUInt32BE(16), 496);
  assert.equal(buf.readUInt32BE(20), 150);
});

test('every README shows the Chrome Web Store badge before the Edge badge', () => {
  const docs = fs
    .readdirSync(path.join(ROOT, 'docs'))
    .filter((f) => /^README\.[a-z]{2}\.md$/.test(f))
    .map((f) => `docs/${f}`);
  const files = ['README.md', ...docs];
  assert.equal(files.length, 18);
  for (const f of files) {
    const md = read(f);
    assert.equal(md.split(`(${CHROME_WEB_STORE_URL})`).length - 1, 2, `${f}: header + install badge`);
    assert.ok(md.includes('assets/cws-badge/chrome-web-store.png'), `${f}: badge image`);
    assert.ok(md.indexOf(CHROME_WEB_STORE_URL) < md.indexOf(EDGE_ADDONS_URL), `${f}: CWS before Edge`);
  }
});

test('site source wires the CWS badge into hero, install block, JSON-LD and llms.txt', () => {
  const render = read('site/i18n/render.mjs');
  assert.ok(render.includes("cwsBadge(h.cwsBadgeAlt, { eager: true, extraClass: 'hero-badge' })"));
  assert.ok(render.includes('cwsBadge(h.cwsBadgeAlt)'));
  assert.ok(render.includes('sameAs: [GITHUB_URL, CHROME_WEB_STORE_URL, EDGE_ADDONS_URL]'));
  assert.ok(read('site/llms.txt').includes(CHROME_WEB_STORE_URL));
  const locales = fs.readdirSync(path.join(ROOT, 'site/i18n')).filter((f) => f.endsWith('.json'));
  for (const f of locales) {
    const h = JSON.parse(read(`site/i18n/${f}`)).home;
    for (const k of ['cwsBadgeAlt', 'cwsStoreNote', 'cwsInstallTitle', 'cwsInstallCopy']) {
      assert.ok(h[k]?.trim(), `${f}: ${k}`);
    }
  }
});

test('built home page renders the CWS badge twice, before Edge', (t) => {
  const home = path.join(ROOT, 'dist/site/index.html');
  if (!fs.existsSync(home)) return t.skip('run npm run build:site to verify the generated pages');
  const html = fs.readFileSync(home, 'utf8');
  assert.equal(html.split('class="cws-badge').length - 1, 2);
  assert.ok(html.indexOf(`href="${CHROME_WEB_STORE_URL}"`) < html.indexOf(`href="${EDGE_ADDONS_URL}"`));
  const footer = html.slice(html.lastIndexOf('<footer'));
  assert.ok(footer.includes(`href="${CHROME_WEB_STORE_URL}">Chrome Web Store</a>`), 'footer links to the Chrome Web Store');
  assert.ok(footer.includes(`href="${EDGE_ADDONS_URL}">Microsoft Edge Add-ons</a>`), 'footer links to Edge Add-ons');
});
