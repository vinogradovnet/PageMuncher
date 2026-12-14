import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execFileSync } from 'node:child_process';
import { SITE_LOCALES, SITE_PAGES, localePath, localeUrl, EDGE_ADDONS_URL } from '../site/i18n/config.mjs';
import { toBcp47 } from '../src/shared/i18n.js';
import { assetUrl } from '../src/shared/runtime.js';
import { renderHomePage, escapeHtml } from '../site/i18n/render.mjs';

const ROOT = process.cwd();
const I18N_DIR = path.join(ROOT, 'site', 'i18n');
const DIST_SITE = path.join(ROOT, 'dist', 'site');

function schemaShape(value) {
  if (Array.isArray(value)) {
    return value.map((item) => schemaShape(item));
  }
  if (value && typeof value === 'object') {
    const out = {};
    for (const key of Object.keys(value).sort()) {
      out[key] = schemaShape(value[key]);
    }
    return out;
  }
  return typeof value;
}

function collectStrings(value, prefix = '', out = []) {
  if (Array.isArray(value)) {
    value.forEach((item, idx) => collectStrings(item, `${prefix}[${idx}]`, out));
  } else if (value && typeof value === 'object') {
    for (const [k, v] of Object.entries(value)) {
      collectStrings(v, prefix ? `${prefix}.${k}` : k, out);
    }
  } else if (typeof value === 'string') {
    out.push([prefix, value]);
  }
  return out;
}

test('no Pages Function intercepts static localized routes', () => {
  assert.equal(fs.existsSync(path.join(ROOT, 'functions/[[path]].js')), false);
  assert.equal(fs.existsSync(path.join(ROOT, 'site/functions/[[path]].js')), false);
});

test('toBcp47 maps all 18 Tesseract locale codes to standard BCP-47 tags', () => {
  for (const loc of SITE_LOCALES) {
    assert.equal(toBcp47(loc.tesseract), loc.code);
  }
});

test('assetUrl resolves against data-asset-base for localized /<lang>/extract/ pages', () => {
  const prevDoc = Object.getOwnPropertyDescriptor(globalThis, 'document');
  Object.defineProperty(globalThis, 'document', {
    configurable: true,
    writable: true,
    value: {
      baseURI: 'https://pagemuncher.org/ru/extract/',
      documentElement: { dataset: { assetBase: '/extract/' } }
    }
  });
  try {
    assert.equal(
      assetUrl('vendor/tesseract/worker.min.js'),
      'https://pagemuncher.org/extract/vendor/tesseract/worker.min.js'
    );
    assert.equal(
      assetUrl('locales/rus.json'),
      'https://pagemuncher.org/extract/locales/rus.json'
    );
  } finally {
    if (prevDoc) Object.defineProperty(globalThis, 'document', prevDoc);
    else delete globalThis.document;
  }
});

test('Microsoft Edge Add-ons badge is linked from every rendered home page and every README', () => {
  const homeCss = fs.readFileSync(path.join(ROOT, 'site', 'home.css'), 'utf8');
  const appVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')).version;

  for (const loc of SITE_LOCALES) {
    // Microsoft ships no Dutch badge artwork, so /nl/ uses the English image.
    const badgeFile = loc.code === 'nl' ? 'en' : loc.code;
    const badgePath = path.join(ROOT, 'site', 'assets', 'edge-badge', `${badgeFile}.png`);
    assert.ok(fs.existsSync(badgePath), `Missing badge image: ${badgePath}`);
    const png = fs.readFileSync(badgePath);
    assert.equal(png.readUInt32BE(16), 1178, `${badgePath}: unexpected badge width`);
    assert.equal(png.readUInt32BE(20), 312, `${badgePath}: unexpected badge height`);

    // Render in memory: dist/site does not exist yet when tests run before build:site.
    const strings = JSON.parse(fs.readFileSync(path.join(I18N_DIR, `${loc.code}.json`), 'utf8'));
    const home = renderHomePage({ locale: loc, strings, homeCss, appVersion });
    const badge = `href="${EDGE_ADDONS_URL}"><img src="/assets/edge-badge/${badgeFile}.png"`;
    assert.equal(home.split(badge).length - 1, 2, `Expected the official store badge in the hero and the install section for ${loc.code}`);
    assert.ok(home.includes(escapeHtml(strings.home.edgeStoreNote)), `Missing store note for ${loc.code}`);
    assert.ok(home.includes(escapeHtml(strings.home.edgeInstallCopy)), `Missing store description for ${loc.code}`);

    const readme = loc.code === 'en'
      ? path.join(ROOT, 'README.md')
      : path.join(ROOT, 'docs', `README.${loc.code}.md`);
    const readmeText = fs.readFileSync(readme, 'utf8');
    const prefix = loc.code === 'en' ? 'site' : '../site';
    assert.equal(
      readmeText.split(`(${EDGE_ADDONS_URL})`).length - 1,
      2,
      `Expected header badge and install section link in ${readme}`
    );
    // README files always reference the locale-named file; nl.png is the English artwork.
    assert.ok(readmeText.includes(`${prefix}/assets/edge-badge/${loc.code}.png`), `Badge image missing in ${readme}`);
  }

  const buildScript = fs.readFileSync(path.join(ROOT, 'build-site.mjs'), 'utf8');
  assert.match(buildScript, /site\/assets'\), path\.join\(OUT, 'assets'\)/, 'build-site.mjs must copy badge assets');
});

test('home pages link Install, put the store first, and carry machine-readable metadata', () => {
  const homeCss = fs.readFileSync(path.join(ROOT, 'site', 'home.css'), 'utf8');
  const appVersion = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')).version;
  const llms = fs.readFileSync(path.join(ROOT, 'site', 'llms.txt'), 'utf8');
  const og = fs.readFileSync(path.join(ROOT, 'site', 'og-image.png'));
  assert.equal(og.readUInt32BE(16), 1200, 'og-image.png must be 1200 px wide');
  assert.equal(og.readUInt32BE(20), 630, 'og-image.png must be 630 px high');
  assert.ok(llms.includes(EDGE_ADDONS_URL), 'llms.txt must link the store page');
  assert.ok(llms.includes('{version}'), 'llms.txt must keep the version placeholder for the build');
  assert.match(
    fs.readFileSync(path.join(ROOT, 'README.md'), 'utf8'),
    /### Option 3: Build from Source/,
    'README build section must be reachable by the site link'
  );

  for (const loc of SITE_LOCALES) {
    const strings = JSON.parse(fs.readFileSync(path.join(I18N_DIR, `${loc.code}.json`), 'utf8'));
    const home = renderHomePage({ locale: loc, strings, homeCss, appVersion });

    assert.ok(home.includes(`<a href="#install">${escapeHtml(strings.home.install)}</a>`), `Missing nav Install link for ${loc.code}`);
    const storeAt = home.indexOf('class="store-install primary"');
    const stepsAt = home.indexOf('class="steps"');
    assert.ok(storeAt > 0 && stepsAt > storeAt, `Store install must come before manual steps for ${loc.code}`);
    assert.ok(home.includes(strings.home.installManualTitle), `Missing manual install heading for ${loc.code}`);
    assert.ok(
      home.includes('href="https://github.com/vinogradovnet/PageMuncher#option-3-build-from-source"'),
      `Build instructions link must point to GitHub for ${loc.code}`
    );
    assert.ok(!home.includes('href="#source"'), `Dead #source link must be gone for ${loc.code}`);

    const ld = home.match(/<script type="application\/ld\+json">([^<]+)<\/script>/);
    assert.ok(ld, `Missing JSON-LD for ${loc.code}`);
    const data = JSON.parse(ld[1]);
    assert.equal(data['@type'], 'SoftwareApplication');
    assert.equal(data.installUrl, EDGE_ADDONS_URL);
    assert.equal(data.softwareVersion, appVersion);
    assert.equal(data.inLanguage, loc.code);
    assert.equal(data.offers.price, '0');
    assert.ok(home.includes('<meta name="twitter:card" content="summary_large_image">'), `Large Twitter card for ${loc.code}`);
    assert.ok(home.includes('<meta name="msvalidate.01" content="BD0BB3C4A760A3E0BA64A58260C46B80">'), `Bing verification tag for ${loc.code}`);
    assert.ok(home.includes('<meta property="og:site_name" content="PageMuncher">'), `og:site_name for ${loc.code}`);
    assert.ok(/OCR/.test(strings.home.title) && strings.home.title.length <= 62, `Title must name OCR and fit 62 chars for ${loc.code}`);
    assert.ok(home.includes(`<span class="hero-kicker mono">${escapeHtml(strings.home.heroKicker)}</span>`), `H1 must start with the descriptive kicker for ${loc.code}`);
    assert.ok(/OCR/.test(strings.home.heroKicker), `Kicker must name OCR for ${loc.code}`);
    const faqLd = [...home.matchAll(/<script type="application\/ld\+json">([^<]+)<\/script>/g)].map((m) => JSON.parse(m[1])).find((x) => x['@type'] === 'FAQPage');
    assert.ok(faqLd, `Missing FAQPage JSON-LD for ${loc.code}`);
    assert.equal(faqLd.mainEntity.length, 4);
    for (const q of faqLd.mainEntity) {
      assert.ok(q.name && q.acceptedAnswer.text, `Empty FAQ item for ${loc.code}`);
      assert.ok(home.includes(escapeHtml(q.name)), `FAQ JSON-LD question must be visible on the page for ${loc.code}`);
    }
    assert.ok(home.includes(`<meta property="og:image" content="https://pagemuncher.org/og-image.png">`), `Missing og:image for ${loc.code}`);
    assert.ok(home.includes(`<a class="edge-badge hero-badge" href="${EDGE_ADDONS_URL}">`), `Hero must use the official store badge for ${loc.code}`);
    assert.ok(!home.includes(`<a class="button" href="${EDGE_ADDONS_URL}">`), `Hero must not use a home-made store button for ${loc.code}`);
    assert.ok(!home.includes('class="store-callout"'), `Redundant hero badge callout must be gone for ${loc.code}`);
    const heroNote = home.match(/<p class="store-copy">([\s\S]*?)<\/p>/);
    assert.ok(heroNote, `Missing hero store note for ${loc.code}`);
    assert.ok(heroNote[1].includes(`<a class="text-link" href="#install">${escapeHtml(strings.home.installStepsLink)}`), `Hero note must link the Installation section for ${loc.code}`);
    assert.ok(!heroNote[1].includes('/releases'), `Hero note must not send users straight to the ZIP for ${loc.code}`);
    assert.ok(home.includes(strings.home.compareCaption) && strings.home.compareCaption.includes(appVersion), `Compare caption must cite README ${appVersion} for ${loc.code}`);
  }
});

test('all 18 site translation files match en.json schema, placeholders, and non-empty strings', () => {
  const en = JSON.parse(fs.readFileSync(path.join(I18N_DIR, 'en.json'), 'utf8'));
  const expectedShape = JSON.stringify(schemaShape(en));

  for (const loc of SITE_LOCALES) {
    const filePath = path.join(I18N_DIR, `${loc.code}.json`);
    assert.ok(fs.existsSync(filePath), `Missing translation file: ${filePath}`);
    const data = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    assert.equal(
      JSON.stringify(schemaShape(data)),
      expectedShape,
      `Schema mismatch in site/i18n/${loc.code}.json`
    );

    for (const [key, val] of collectStrings(data)) {
      assert.ok(val.trim().length > 0, `Empty string in ${loc.code}.json at ${key}`);
    }

    assert.ok(
      data.home.legalNote.includes('{termsLink}'),
      `${loc.code}.json home.legalNote must contain {termsLink}`
    );

    if (loc.code !== 'en') {
      assert.ok(
        data.privacy.governingNotice.includes('{enLink}'),
        `${loc.code}.json privacy.governingNotice must contain {enLink}`
      );
      assert.ok(
        data.terms.governingNotice.includes('{enLink}'),
        `${loc.code}.json terms.governingNotice must contain {enLink}`
      );
      assert.notEqual(
        data.home.title,
        en.home.title,
        `${loc.code}.json home.title should be localized`
      );
      assert.notEqual(
        data.privacy.h1,
        en.privacy.h1,
        `${loc.code}.json privacy.h1 should be localized`
      );
      assert.notEqual(
        data.terms.h1,
        en.terms.h1,
        `${loc.code}.json terms.h1 should be localized`
      );
    }
  }
});

test('build:site generates all 72 static localized pages with correct lang, canonical, hreflang, legal notices, and sitemap', () => {
  execFileSync(process.execPath, [path.join(ROOT, 'build-site.mjs')], {
    cwd: ROOT,
    stdio: 'pipe'
  });

  // Internal build-only files must not leak into dist/site
  assert.equal(fs.existsSync(path.join(DIST_SITE, 'i18n')), false);
  assert.equal(fs.existsSync(path.join(DIST_SITE, 'home.css')), false);
  assert.equal(fs.existsSync(path.join(DIST_SITE, 'functions')), false);
  assert.equal(fs.existsSync(path.join(DIST_SITE, '_redirects')), true);

  for (const loc of SITE_LOCALES) {
    const strings = JSON.parse(fs.readFileSync(path.join(I18N_DIR, `${loc.code}.json`), 'utf8'));

    for (const page of SITE_PAGES) {
      const rel = localePath(loc, page.path).replace(/^\/+/, '');
      const htmlPath = path.join(DIST_SITE, rel, 'index.html');
      assert.ok(fs.existsSync(htmlPath), `Missing built page: ${htmlPath}`);
      const html = fs.readFileSync(htmlPath, 'utf8');

      // Correct <html lang="...">
      assert.match(html, new RegExp(`<html lang="${loc.code}"(?:\\s|>)`), `${htmlPath}: wrong html lang`);

      // Self-referencing canonical
      const canonical = localeUrl(loc, page.path);
      assert.ok(
        html.includes(`<link rel="canonical" href="${canonical}">`),
        `${htmlPath}: missing canonical ${canonical}`
      );

      // Bidirectional hreflang for all 18 locales + x-default
      for (const alt of SITE_LOCALES) {
        const altTag = `<link rel="alternate" hreflang="${alt.code}" href="${localeUrl(alt, page.path)}">`;
        assert.ok(html.includes(altTag), `${htmlPath}: missing hreflang ${alt.code}`);
      }
      const xDefaultTag = `<link rel="alternate" hreflang="x-default" href="${localeUrl(SITE_LOCALES[0], page.path)}">`;
      assert.ok(html.includes(xDefaultTag), `${htmlPath}: missing hreflang x-default`);

      // Page-specific checks
      if (page.id === 'home') {
        assert.ok(html.includes(`<title>${escapeHtml(strings.home.title)}</title>`), `${htmlPath}: missing localized title`);
        assert.ok(
          html.includes(`href="${localePath(loc, 'extract/')}"`),
          `${htmlPath}: missing localized extract link`
        );
        assert.ok(
          html.includes(`href="${localePath(loc, 'privacy/')}"`),
          `${htmlPath}: missing localized privacy link`
        );
        assert.ok(
          html.includes(`href="${localePath(loc, 'terms/')}"`),
          `${htmlPath}: missing localized terms link`
        );
        // No client-side translation dictionary
        assert.equal(html.includes('const translations ='), false, `${htmlPath}: should not ship client-side translations`);
      }

      if (page.id === 'extract') {
        assert.ok(html.includes(`data-page-locale="${loc.tesseract}"`), `${htmlPath}: missing data-page-locale`);
        assert.ok(html.includes('data-asset-base="/extract/"'), `${htmlPath}: missing data-asset-base`);
        assert.ok(html.includes('href="/extract/studio.css"'), `${htmlPath}: studio.css must be root-relative`);
        assert.ok(html.includes('href="/extract/web.css"'), `${htmlPath}: web.css must be root-relative`);
        assert.ok(html.includes('src="/extract/studio.js"'), `${htmlPath}: studio.js must be root-relative`);
        assert.ok(html.includes('src="/extract/icons/icon48.png"'), `${htmlPath}: icon48.png must be root-relative`);
        assert.ok(html.includes(`href="${localePath(loc, 'privacy/')}"`), `${htmlPath}: missing localized privacy link`);
        assert.ok(html.includes(`href="${localePath(loc, 'terms/')}"`), `${htmlPath}: missing localized terms link`);
      }

      if (page.id === 'privacy' || page.id === 'terms') {
        assert.ok(html.includes('<aside class="lang-notice" role="note">'), `${htmlPath}: missing governing-language notice`);
        if (loc.code !== 'en') {
          assert.ok(
            html.includes(`<a href="/${page.id}/" hreflang="en">`),
            `${htmlPath}: non-English legal page must link to English /${page.id}/`
          );
          assert.equal(html.includes('{enLink}'), false, `${htmlPath}: unreplaced {enLink} placeholder`);
        }
      }
    }
  }

  // Sitemap contains all 72 canonical URLs and xhtml:link alternates
  const sitemap = fs.readFileSync(path.join(DIST_SITE, 'sitemap.xml'), 'utf8');
  assert.ok(sitemap.includes('xmlns:xhtml="http://www.w3.org/1999/xhtml"'));
  const locs = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  assert.equal(locs.length, SITE_LOCALES.length * SITE_PAGES.length);
  for (const loc of SITE_LOCALES) {
    for (const page of SITE_PAGES) {
      assert.ok(locs.includes(localeUrl(loc, page.path)), `sitemap missing ${localeUrl(loc, page.path)}`);
    }
  }
});
