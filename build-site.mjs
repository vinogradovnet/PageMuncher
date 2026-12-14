// Build the public pagemuncher.org static site for Cloudflare Pages.
// Generates static localized pages for all 18 languages:
//   /, /extract/, /privacy/, /terms/ (English)
//   /<lang>/, /<lang>/extract/, /<lang>/privacy/, /<lang>/terms/ (17 other languages)
// Reuses the exact Studio source and local OCR assets from the extension.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { SITE_LOCALES, localePath } from './site/i18n/config.mjs';
import {
  renderHomePage,
  renderExtractPage,
  renderLegalPage,
  renderSitemap
} from './site/i18n/render.mjs';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'dist', 'site');
const EXTRACT = path.join(OUT, 'extract');

function copy(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

function writeHtml(relDir, html) {
  const dest = path.join(OUT, relDir.replace(/^\/+/, ''), 'index.html');
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.writeFileSync(dest, html, 'utf8');
}

function readJson(filePath) {
  return JSON.parse(fs.readFileSync(filePath, 'utf8'));
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(EXTRACT, { recursive: true });

// Bundle Studio JS once under /extract/studio.js (shared across all /<lang>/extract/ pages).
const appVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')).version;

await build({
  define: { '__PAGEMUNCHER_VERSION__': JSON.stringify(appVersion) },
  entryPoints: [path.join(ROOT, 'src/studio/studio.js')],
  bundle: true,
  format: 'esm',
  target: ['chrome110', 'firefox115', 'safari16'],
  outfile: path.join(EXTRACT, 'studio.js'),
  minify: true,
  legalComments: 'eof'
});

// Copy public static assets (excluding build-time site/i18n/ and site/home.css).
copy(path.join(ROOT, 'site/site.css'), path.join(OUT, 'site.css'));
copy(path.join(ROOT, 'site/icon.svg'), path.join(OUT, 'icon.svg'));
copy(path.join(ROOT, 'site/assets'), path.join(OUT, 'assets'));
copy(path.join(ROOT, 'site/og-image.png'), path.join(OUT, 'og-image.png'));
fs.writeFileSync(
  path.join(OUT, 'llms.txt'),
  fs.readFileSync(path.join(ROOT, 'site/llms.txt'), 'utf8').replaceAll('{version}', appVersion),
  'utf8'
);
copy(path.join(ROOT, 'site/robots.txt'), path.join(OUT, 'robots.txt'));
copy(path.join(ROOT, 'site/_headers'), path.join(OUT, '_headers'));
copy(path.join(ROOT, 'site/_redirects'), path.join(OUT, '_redirects'));
copy(path.join(ROOT, 'site/extract/studio.css'), path.join(EXTRACT, 'studio.css'));
copy(path.join(ROOT, 'site/extract/web.css'), path.join(EXTRACT, 'web.css'));
copy(path.join(ROOT, 'src/shared/locales'), path.join(EXTRACT, 'locales'));
copy(path.join(ROOT, 'icons/icon48.png'), path.join(EXTRACT, 'icons/icon48.png'));

const vendor = path.join(EXTRACT, 'vendor');
copy(path.join(ROOT, 'node_modules/tesseract.js/dist/worker.min.js'), path.join(vendor, 'tesseract/worker.min.js'));
for (const core of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js']) {
  copy(path.join(ROOT, 'node_modules/tesseract.js-core', core), path.join(vendor, 'tesseract', core));
}
for (const lang of ['eng', 'rus']) {
  const dest = path.join(vendor, 'tesseract/lang', `${lang}.traineddata`);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  const compressed = fs.readFileSync(
    path.join(ROOT, `node_modules/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`)
  );
  fs.writeFileSync(dest, zlib.gunzipSync(compressed));
}
copy(path.join(ROOT, 'assets/fonts/LiberationSans-Regular.ttf'), path.join(vendor, 'fonts/LiberationSans-Regular.ttf'));
copy(path.join(ROOT, 'assets/fonts/LIBERATION_FONT_LICENSE.txt'), path.join(vendor, 'fonts/LIBERATION_FONT_LICENSE.txt'));
copy(path.join(ROOT, 'icons/icon128.png'), path.join(OUT, 'icon-128.png'));
copy(path.join(ROOT, 'LICENSE'), path.join(OUT, 'LICENSE.txt'));
copy(path.join(ROOT, 'THIRD_PARTY_NOTICES.md'), path.join(OUT, 'THIRD_PARTY_NOTICES.txt'));

// Generate static localized HTML for all 18 languages × 4 routes = 72 pages.
const homeCss = fs.readFileSync(path.join(ROOT, 'site/home.css'), 'utf8');
let pageCount = 0;

for (const locale of SITE_LOCALES) {
  const strings = readJson(path.join(ROOT, 'site/i18n', `${locale.code}.json`));
  const uiMessages = readJson(path.join(ROOT, 'src/shared/locales', `${locale.localeFile}.json`));

  writeHtml(localePath(locale, ''), renderHomePage({ locale, strings, homeCss, appVersion }));
  writeHtml(localePath(locale, 'extract/'), renderExtractPage({ locale, strings, uiMessages }));
  writeHtml(localePath(locale, 'privacy/'), renderLegalPage({ pageId: 'privacy', locale, strings }));
  writeHtml(localePath(locale, 'terms/'), renderLegalPage({ pageId: 'terms', locale, strings }));
  pageCount += 4;
}

// Generate multi-language sitemap.xml with hreflang alternates for all 72 pages.
fs.writeFileSync(path.join(OUT, 'sitemap.xml'), renderSitemap(), 'utf8');

console.log(`Built PageMuncher website (${SITE_LOCALES.length} locales, ${pageCount} static pages) -> ${OUT}`);
