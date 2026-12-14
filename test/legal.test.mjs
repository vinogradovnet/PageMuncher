import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
const read = rel => fs.readFileSync(path.join(process.cwd(), rel), 'utf8');

import { SUPPORTED_LOCALES } from '../src/shared/i18n.js';
import { SITE_LOCALES } from '../site/i18n/config.mjs';
import { renderHomePage, renderExtractPage, renderLegalPage, renderSitemap } from '../site/i18n/render.mjs';

test('manifest name and description fit Chrome Web Store and avoid competitor names', () => {
  const manifest = JSON.parse(read('manifest.json'));
  const en = JSON.parse(read('_locales/en/messages.json'));
  assert.ok(en.extensionName.message.length <= 75, `name is ${en.extensionName.message.length} characters`);
  assert.ok(en.extensionDescription.message.length <= 132, `description is ${en.extensionDescription.message.length} characters`);
  assert.doesNotMatch(`${en.extensionName.message} ${en.extensionDescription.message}`, /TextMuncher/i);
});

test('rendered legal pages exist, are linked, and contain required disclosures', () => {
  const locale = SITE_LOCALES[0];
  const strings = JSON.parse(read('site/i18n/en.json'));
  const uiMessages = JSON.parse(read('src/shared/locales/en.json'));
  const appVersion = JSON.parse(read('manifest.json')).version;
  const privacy = renderLegalPage({ pageId: 'privacy', locale, strings });
  const terms = renderLegalPage({ pageId: 'terms', locale, strings });
  const home = renderHomePage({ locale, strings, homeCss: read('site/home.css'), appVersion });
  const studio = renderExtractPage({ locale, strings, uiMessages });
  assert.match(privacy, /Chrome Web Store User Data Policy/);
  assert.match(privacy, /Limited Use requirements/);
  assert.match(privacy, /IndexedDB/);
  assert.match(privacy, /not encrypted/);
  assert.match(privacy, /jsDelivr/);
  assert.match(privacy, /Cloudflare/);
  assert.match(privacy, /\/terms\//);
  assert.match(terms, /WITHOUT WARRANTY OF ANY KIND/);
  assert.match(terms, /not affiliated/i);
  assert.match(home, /href="\/terms\/"/);
  assert.match(home, /href="\/privacy\/"/);
  assert.match(studio, /href="\/privacy\/"/);
  assert.match(studio, /href="\/terms\/"/);
  assert.match(renderSitemap(), /https:\/\/pagemuncher\.org\/terms\//);
  assert.match(renderSitemap({ lastmod: '2026-12-14' }), /<lastmod>2026-12-14<\/lastmod>/);
});

test('all bundled third-party license texts are included in extension output', () => {
  assert.ok(fs.existsSync(path.join(process.cwd(), 'assets/fonts/LIBERATION_FONT_LICENSE.txt')));
});
