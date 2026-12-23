// Build-time static HTML and sitemap renderer for all 18 PageMuncher locales.
import { SITE_LOCALES, SITE_PAGES, SITE_ORIGIN, BING_SITE_VERIFICATION, localePath, localeUrl, EDGE_ADDONS_URL, CHROME_WEB_STORE_URL } from './config.mjs';
import { SUPPORTED_LOCALES } from '../../src/shared/i18n.js';

const GITHUB_URL = 'https://github.com/vinogradovnet/PageMuncher';
const GITHUB_SVG_18 = '<svg viewBox="0 0 16 16" width="18" height="18" aria-hidden="true" focusable="false"><path fill="currentColor" d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0 0 16 8c0-4.42-3.58-8-8-8z"/></svg>';
const GITHUB_SVG_16 = GITHUB_SVG_18.replace('width="18" height="18"', 'width="16" height="16"');
const GITHUB_SVG_13 = GITHUB_SVG_18.replace('width="18" height="18"', 'width="13" height="13"');

// Official Chrome Web Store badge (496x150 PNG with border, unmodified; Google
// branding rules allow proportional resizing only). Google ships English artwork only.
function cwsBadge(alt, { eager = false, extraClass = '' } = {}) {
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const cls = extraClass ? `cws-badge ${extraClass}` : 'cws-badge';
  return `<a class="${cls}" href="${CHROME_WEB_STORE_URL}"><img src="/assets/cws-badge/chrome-web-store.png" alt="${escapeHtml(alt)}" width="165" height="50" ${loading} decoding="async"></a>`;
}

// Official Microsoft Edge Add-ons badge (1178x312 PNG, unmodified). Microsoft has no
// Dutch artwork, so the English badge is used on /nl/ with localized alt text.
function edgeBadge(locale, alt, { eager = false, extraClass = '' } = {}) {
  const file = locale.code === 'nl' ? 'en' : locale.code;
  const loading = eager ? 'fetchpriority="high"' : 'loading="lazy"';
  const cls = extraClass ? `edge-badge ${extraClass}` : 'edge-badge';
  return `<a class="${cls}" href="${EDGE_ADDONS_URL}"><img src="/assets/edge-badge/${file}.png" alt="${escapeHtml(alt)}" width="189" height="50" ${loading} decoding="async"></a>`;
}

export function escapeHtml(value) {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function safeJson(value) {
  return JSON.stringify(value)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(/\u2028/g, '\\u2028')
    .replace(/\u2029/g, '\\u2029');
}

function lookup(obj, dotPath) {
  return dotPath.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), obj);
}

export function renderHreflangTags(pagePath, indent = '') {
  const lines = SITE_LOCALES.map(
    (loc) => `${indent}<link rel="alternate" hreflang="${loc.code}" href="${localeUrl(loc, pagePath)}">`
  );
  lines.push(`${indent}<link rel="alternate" hreflang="x-default" href="${localeUrl(SITE_LOCALES[0], pagePath)}">`);
  return lines.join('\n');
}

function renderLangSwitcher(currentLocale, pagePath, meta) {
  const links = SITE_LOCALES.map((loc) => {
    const current = loc.code === currentLocale.code ? ' aria-current="page"' : '';
    return `<a href="${localePath(loc, pagePath)}" hreflang="${loc.code}"${current}>${escapeHtml(loc.label)}</a>`;
  }).join('');

  return `<details class="lang">
        <summary aria-label="${escapeHtml(meta.chooseLang)}"><span class="lang-full">${escapeHtml(currentLocale.langFull)}</span><span class="lang-code">${escapeHtml(currentLocale.shortCode)}</span></summary>
        <div class="lang-panel">
          <p>${escapeHtml(meta.langNote)}</p>
          <div class="lang-grid">
            ${links}
          </div>
        </div>
      </details>`;
}

export function renderHomePage({ locale, strings, homeCss, appVersion }) {
  const h = strings.home;
  const homeHref = localePath(locale, '');
  const extractHref = localePath(locale, 'extract/');
  const privacyHref = localePath(locale, 'privacy/');
  const termsHref = localePath(locale, 'terms/');
  const canonical = localeUrl(locale, '');
  const firstSample = h.bookSamples[0];
  const legalNoteHtml = escapeHtml(h.legalNote).replace(
    '{termsLink}',
    `<a href="${termsHref}">${escapeHtml(h.termsLink)}</a>`
  );
  const structuredData = safeJson({
    '@context': 'https://schema.org',
    '@type': 'SoftwareApplication',
    name: 'PageMuncher',
    alternateName: 'PageMuncher — OCR & Text Extractor for Kindle & Web Readers',
    applicationCategory: 'BrowserApplication',
    applicationSubCategory: 'OCR',
    operatingSystem: 'Microsoft Edge, Google Chrome, Brave, Arc, Vivaldi',
    softwareVersion: appVersion,
    inLanguage: locale.code,
    url: canonical,
    downloadUrl: EDGE_ADDONS_URL,
    installUrl: EDGE_ADDONS_URL,
    offers: { '@type': 'Offer', price: '0', priceCurrency: 'USD' },
    license: `${GITHUB_URL}/blob/main/LICENSE`,
    sameAs: [GITHUB_URL, CHROME_WEB_STORE_URL, EDGE_ADDONS_URL],
    description: h.description,
    featureList: [h.proofOffline, h.proofFormats, h.proofLicense]
  });

  const faqData = safeJson({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    inLanguage: locale.code,
    mainEntity: [1, 2, 3, 4].map((n) => ({
      '@type': 'Question',
      name: h[`faq${n}Q`],
      acceptedAnswer: { '@type': 'Answer', text: h[`faq${n}A`] }
    }))
  });

  const demoConfig = safeJson({
    samples: h.bookSamples,
    sampleFull: [h.sampleTitle, h.sampleBody1, h.sampleBody2],
    recognizing: h.recognizingOnDevice,
    ready: h.readyOnDevice,
    demoRecognizing: h.demoRecognizing,
    demoDone: h.demoDone
  });

  return `<!doctype html>
<html lang="${locale.code}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="theme-color" content="#f6f3ec">
<meta name="description" content="${escapeHtml(h.description)}">
<meta name="msvalidate.01" content="${BING_SITE_VERIFICATION}">
<meta property="og:title" content="${escapeHtml(h.title)}">
<meta name="twitter:card" content="summary_large_image">
<meta property="og:site_name" content="PageMuncher">
<meta property="og:image" content="${SITE_ORIGIN}/og-image.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${escapeHtml(h.title.replace(/<[^>]+>/g, ''))}">
<meta name="twitter:image" content="${SITE_ORIGIN}/og-image.png">
<script type="application/ld+json">${structuredData}</script>
<script type="application/ld+json">${faqData}</script>
<meta property="og:description" content="${escapeHtml(h.description)}">
<meta property="og:type" content="website">
<meta property="og:url" content="${canonical}">
<meta property="og:locale" content="${locale.ogLocale}">
<link rel="icon" href="/icon.svg" type="image/svg+xml">
<link rel="canonical" href="${canonical}">
${renderHreflangTags('')}
<title>${escapeHtml(h.title)}</title>
<style>
${homeCss.trim()}
</style>
</head>
<body>
<a class="skip" href="#main">${escapeHtml(h.skip)}</a>
<header>
  <div class="wrap nav">
    <a class="brand" href="${homeHref}" aria-label="${escapeHtml(h.brandAria)}"><span class="brand-mark" aria-hidden="true"></span>PageMuncher</a>
    <nav class="nav-links" aria-label="${escapeHtml(h.mainNav)}">
      <a href="#how">${escapeHtml(h.navHow)}</a>
      <a href="#install">${escapeHtml(h.install)}</a>
      <a href="#compare">${escapeHtml(h.navCompare)}</a>
      <a href="#privacy">${escapeHtml(h.navPrivacy)}</a>
      <a href="#faq">${escapeHtml(h.navFaq)}</a>
    </nav>
    <div class="nav-tools">
      <a class="nav-gh" href="${GITHUB_URL}" aria-label="${escapeHtml(h.repoLink)}">${GITHUB_SVG_18}<span>${escapeHtml(h.githubLabel)}</span></a>
      ${renderLangSwitcher(locale, '', strings.meta)}
      <a class="nav-cta" href="${extractHref}">${escapeHtml(h.openStudio)}</a>
    </div>
  </div>
</header>
<main id="main">
<section class="hero">
  <div class="wrap hero-grid">
    <div>
      <h1 class="hero-h1"><span class="hero-kicker mono">${escapeHtml(h.heroKicker)}</span><span class="hero-title">${h.heroTitle}</span></h1>
      <p class="hero-copy">${escapeHtml(h.heroCopy)}</p>
      <div class="hero-actions">
        ${cwsBadge(h.cwsBadgeAlt, { eager: true, extraClass: 'hero-badge' })}
        ${edgeBadge(locale, h.edgeBadgeAlt, { eager: true, extraClass: 'hero-badge' })}
        <a class="button secondary" href="#demo">${escapeHtml(h.tryDemo)}</a>
      </div>
      <p class="store-copy">${escapeHtml(h.cwsStoreNote)}<br>${escapeHtml(h.edgeStoreNote)} <a class="text-link" href="#install">${escapeHtml(h.installStepsLink)} <span aria-hidden="true">↓</span></a></p>
      <a class="hero-source" href="${GITHUB_URL}"><span>${escapeHtml(h.heroSource)}</span> <span aria-hidden="true">↗</span></a>
      <p class="fine">${escapeHtml(h.heroFine)}</p>
      <div class="hero-proof"><span>${escapeHtml(h.proofOffline)}</span><span>${escapeHtml(h.proofFormats)}</span><span>${escapeHtml(h.proofLicense)}</span></div>
    </div>
    <div class="book-stage">
      <div class="book" id="book" aria-label="${escapeHtml(h.bookLabel)}">
        <div class="page left">
          <div class="page-top"><span>${escapeHtml(h.renderedPage)}</span><span>01 / 02</span></div>
          <div class="printed-page" id="printedPage">
            <p class="print-title" id="printTitle">${escapeHtml(firstSample.title)}</p>
            <p>${escapeHtml(firstSample.lines[0])}</p>
            <p>${escapeHtml(firstSample.lines[1])}</p>
          </div>
          <span class="page-no">— 14 —</span>
        </div>
        <div class="page right">
          <div class="page-top"><span>${escapeHtml(h.recognizedText)}</span><span id="ocrBadge">LOCAL OCR</span></div>
          <div class="scanline" aria-hidden="true"></div>
          <div class="ocr-output" id="ocrOutput" aria-live="polite">${escapeHtml(firstSample.lines.join('\n\n'))}</div>
          <div class="status" id="bookStatus">${escapeHtml(h.readyOnDevice)}</div>
        </div>
      </div>
      <div class="book-controls">
        <button class="turn" id="turnPage" type="button">${escapeHtml(h.turnPage)}</button>
        <span class="book-caption">${h.bookCaption}</span>
      </div>
      <p class="demo-note">${escapeHtml(h.demoNote)}</p>
    </div>
  </div>
</section>
<section class="section" id="how">
  <div class="wrap">
    <div class="section-head">
      <div class="section-label mono">${escapeHtml(h.howLabel)}</div>
      <div><h2>${h.howTitle}</h2><p class="section-intro">${escapeHtml(h.howIntro)}</p></div>
    </div>
    <div class="demo-layout" id="demo">
      <div class="demo-aside">
        <p>${escapeHtml(h.demoAside)}</p>
        <a class="button" href="${extractHref}"><span>${escapeHtml(h.demoCta)}</span> <span class="arrow" aria-hidden="true">→</span></a>
      </div>
      <div class="demo-window">
        <div class="window-bar"><span>PageMuncher / OCR</span><span>${escapeHtml(h.sampleLabel)}</span></div>
        <div class="sample">
          <div class="sample-page">
            <h3>${escapeHtml(h.sampleTitle)}</h3>
            <p>${escapeHtml(h.sampleBody1)}</p>
            <p>${escapeHtml(h.sampleBody2)}</p>
          </div>
          <div class="output-pane"><span class="mono output-label">${escapeHtml(h.outputLabel)}</span><div class="sample-text" id="sampleText" aria-live="polite"><span class="muted">${escapeHtml(h.outputWaiting)}</span></div></div>
        </div>
        <div class="demo-actions">
          <button class="button" id="runDemo" type="button">${escapeHtml(h.runSample)}</button>
          <span class="demo-result" id="demoResult">${escapeHtml(h.demoWaiting)}</span>
        </div>
      </div>
    </div>
  </div>
</section>
<section class="section" id="compare">
  <div class="wrap">
    <div class="section-head">
      <div class="section-label mono">${escapeHtml(h.compareLabel)}</div>
      <div><h2>${h.compareTitle}</h2><p class="section-intro">${escapeHtml(h.compareIntro)}</p></div>
    </div>
    <div class="table-scroll-hint mono">${escapeHtml(h.scrollHint)}</div><div class="table-wrap" tabindex="0" role="region" aria-label="${escapeHtml(h.tableLabel)}">
      <table class="comparison-table">
        <caption>${escapeHtml(h.compareCaption)}</caption>
        <thead><tr><th scope="col">${escapeHtml(h.feature)}</th><th scope="col">TextMuncher</th><th scope="col">PageMuncher</th></tr></thead>
        <tbody>
          <tr><th scope="row">${escapeHtml(h.rowLimit)}</th><td>${escapeHtml(h.tmLimit)}</td><td>${escapeHtml(h.pmLimit)}</td></tr>
          <tr><th scope="row">${escapeHtml(h.rowAccount)}</th><td>${escapeHtml(h.tmAccount)}</td><td>${escapeHtml(h.pmAccount)}</td></tr>
          <tr><th scope="row">${escapeHtml(h.rowOffline)}</th><td>${escapeHtml(h.tmOffline)}</td><td>${escapeHtml(h.pmOffline)}</td></tr>
          <tr><th scope="row">${escapeHtml(h.rowReaders)}</th><td>${escapeHtml(h.tmReaders)}</td><td>${escapeHtml(h.pmReaders)}</td></tr>
          <tr><th scope="row">${escapeHtml(h.rowExport)}</th><td>${escapeHtml(h.tmExport)}</td><td>${escapeHtml(h.pmExport)}</td></tr>
          <tr><th scope="row">${escapeHtml(h.rowQuality)}</th><td>${escapeHtml(h.tmQuality)}</td><td>${escapeHtml(h.pmQuality)}</td></tr>
          <tr><th scope="row">${escapeHtml(h.rowLanguages)}</th><td>${escapeHtml(h.tmLanguages)}</td><td>${escapeHtml(h.pmLanguages)}</td></tr>
          <tr><th scope="row">${escapeHtml(h.rowLicense)}</th><td>${escapeHtml(h.tmLicense)}</td><td>${escapeHtml(h.pmLicense)}</td></tr>
        </tbody>
      </table>
    </div>
    <p class="compare-foot">${escapeHtml(h.compareFoot)}</p>
  </div>
</section>
<section class="section" id="install">
  <div class="wrap">
    <div class="section-head">
      <div class="section-label mono">${escapeHtml(h.installLabel)}</div>
      <div><h2>${h.installTitle}</h2><p class="section-intro">${escapeHtml(h.installIntro)}</p></div>
    </div>
    <div class="store-install primary">
      <div><h3>${escapeHtml(h.cwsInstallTitle)}</h3><p>${escapeHtml(h.cwsInstallCopy)}</p></div>
      ${cwsBadge(h.cwsBadgeAlt)}
    </div>
    <div class="store-install primary">
      <div><h3>${escapeHtml(h.edgeInstallTitle)}</h3><p>${escapeHtml(h.edgeInstallCopy)}</p></div>
      ${edgeBadge(locale, h.edgeBadgeAlt)}
    </div>
    <h3 class="install-sub">${escapeHtml(h.installManualTitle)}</h3>
    <div class="steps">
      <article class="step"><span class="step-number" aria-hidden="true"></span><h3>${escapeHtml(h.step1Title)}</h3><p>${h.step1Body.replaceAll('{version}', escapeHtml(appVersion))}</p></article>
      <article class="step"><span class="step-number" aria-hidden="true"></span><h3>${escapeHtml(h.step2Title)}</h3><p>${h.step2Body}</p></article>
      <article class="step"><span class="step-number" aria-hidden="true"></span><h3>${escapeHtml(h.step3Title)}</h3><p>${h.step3Body}</p></article>
    </div>
    <div class="install-note"><p>${escapeHtml(h.buildNote)}</p><a class="text-link" href="${GITHUB_URL}#option-2-build-from-source">${escapeHtml(h.sourceLink)} <span aria-hidden="true">↗</span></a></div>
  </div>
</section>
<section class="section privacy" id="privacy">
  <div class="wrap privacy-grid">
    <div class="section-label mono">${escapeHtml(h.privacyLabel)}</div>
    <div>
      <p class="privacy-lede">${h.privacyTitle}</p>
      <p class="section-intro">${escapeHtml(h.privacyIntro)}</p>
      <ul class="privacy-list">
        <li><h3>${escapeHtml(h.privacy1Title)}</h3><p>${escapeHtml(h.privacy1Body)}</p></li>
        <li><h3>${escapeHtml(h.privacy2Title)}</h3><p>${escapeHtml(h.privacy2Body)}</p></li>
        <li><h3>${escapeHtml(h.privacy3Title)}</h3><p>${escapeHtml(h.privacy3Body)}</p></li>
        <li><h3>${escapeHtml(h.privacy4Title)}</h3><p>${escapeHtml(h.privacy4Body)}</p></li>
      </ul>
      <p style="margin-top:2rem"><a class="text-link" href="${privacyHref}">${escapeHtml(h.privacyCta)}</a></p>
    </div>
  </div>
</section>
<section class="extract">
  <div class="wrap extract-inner">
    <div><h2>${h.extractTitle}</h2><p>${escapeHtml(h.extractCopy)}</p></div>
    <div class="extract-action"><a class="button" href="${extractHref}"><span>${escapeHtml(h.extractCta)}</span> <span class="arrow" aria-hidden="true">→</span></a><p class="fine">${escapeHtml(h.extractFine)}</p></div>
  </div>
</section>
<section class="section" id="faq">
  <div class="wrap faq-layout">
    <div class="section-label mono">${escapeHtml(h.faqLabel)}</div>
    <div>
      <h2 style="margin-bottom:2.5rem">${h.faqTitle}</h2>
      <div class="faq-list">
        <details><summary>${escapeHtml(h.faq1Q)}</summary><div class="faq-answer"><p>${escapeHtml(h.faq1A)}</p></div></details>
        <details><summary>${escapeHtml(h.faq2Q)}</summary><div class="faq-answer"><p>${escapeHtml(h.faq2A)}</p></div></details>
        <details><summary>${escapeHtml(h.faq3Q)}</summary><div class="faq-answer"><p>${escapeHtml(h.faq3A)}</p></div></details>
        <details><summary>${escapeHtml(h.faq4Q)}</summary><div class="faq-answer"><p>${escapeHtml(h.faq4A)}</p></div></details>
      </div>
    </div>
  </div>
</section>
</main>
<footer id="source">
  <div class="wrap">
    <div class="footer-top">
      <div class="footer-brand"><a class="brand" href="${homeHref}"><span class="brand-mark" aria-hidden="true"></span>PageMuncher</a><p>${escapeHtml(h.footerTag)}</p></div>
      <nav class="footer-links" aria-label="${escapeHtml(h.footerNav)}">
        <div><h2>${escapeHtml(h.footerProduct)}</h2><a href="${extractHref}">${escapeHtml(h.openStudio)}</a><a href="${GITHUB_URL}/releases">${escapeHtml(h.releases)}</a><a href="#install">${escapeHtml(h.install)}</a><a href="${CHROME_WEB_STORE_URL}">${escapeHtml(h.cwsBadgeAlt)}</a><a href="${EDGE_ADDONS_URL}">${escapeHtml(h.edgeBadgeAlt)}</a></div>
        <div><h2>${escapeHtml(h.footerProject)}</h2><a href="${GITHUB_URL}">${escapeHtml(h.sourceCode)}</a><a href="${GITHUB_URL}/blob/main/LICENSE">${escapeHtml(h.license)}</a><a href="${GITHUB_URL}/blob/main/THIRD_PARTY_NOTICES.md">${escapeHtml(h.notices)}</a></div>
        <div><h2>${escapeHtml(h.footerLegal)}</h2><a href="${privacyHref}">${escapeHtml(h.footerPrivacyLink)}</a><a href="${termsHref}">${escapeHtml(h.termsLink)}</a><a href="#faq">${escapeHtml(h.fairUse)}</a></div>
      </nav>
    </div>
      <p class="legal-note">${legalNoteHtml}</p>
    <div class="footer-bottom"><span>© 2026 PageMuncher</span><span>${escapeHtml(h.footerLocal)}</span></div>
  </div>
</footer>
<script>
(() => {
  const cfg = ${demoConfig};
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
  let sampleIndex = 0;
  let busy = false;
  const book = document.getElementById('book');
  const output = document.getElementById('ocrOutput');
  const sampleText = document.getElementById('sampleText');
  function typeText(el, text, done) {
    el.textContent = '';
    const cursor = document.createElement('span'); cursor.className = 'caret'; cursor.setAttribute('aria-hidden','true'); el.append(cursor);
    if (reduced.matches) { el.textContent = text; done?.(); return; }
    let i = 0;
    const tick = () => { i += Math.max(1, Math.round(text.length / 55)); el.textContent = text.slice(0,i); el.append(cursor); if (i < text.length) setTimeout(tick, 18); else { cursor.remove(); done?.(); } };
    setTimeout(tick, 180);
  }
  function recognizeBook() {
    if (busy) return; busy = true;
    const sample = cfg.samples[sampleIndex];
    document.getElementById('printTitle').textContent = sample.title;
    const printed = document.getElementById('printedPage').querySelectorAll('p');
    printed[0].textContent = sample.lines[0]; printed[1].textContent = sample.lines[1];
    document.getElementById('bookStatus').textContent = cfg.recognizing;
    document.getElementById('ocrBadge').textContent = 'LOCAL OCR';
    book.classList.remove('scanning'); void book.offsetWidth; book.classList.add('scanning');
    output.textContent = '';
    typeText(output, sample.lines.join('\\n\\n'), () => { busy = false; document.getElementById('bookStatus').textContent = cfg.ready; });
  }
  document.getElementById('turnPage').addEventListener('click', () => { sampleIndex = (sampleIndex + 1) % cfg.samples.length; recognizeBook(); });
  document.getElementById('runDemo').addEventListener('click', event => {
    const button = event.currentTarget; if (busy) return; busy = true; button.disabled = true;
    document.getElementById('demoResult').textContent = cfg.demoRecognizing;
    typeText(sampleText, cfg.sampleFull.join('\\n\\n'), () => { busy = false; button.disabled = false; document.getElementById('demoResult').textContent = cfg.demoDone; });
  });
  recognizeBook();
  document.querySelectorAll('.lang').forEach(details => details.addEventListener('toggle', () => { if (!details.open) details.querySelector('summary').blur(); }));
})();
</script>
</body>
</html>
`;
}

export function renderExtractPage({ locale, strings, uiMessages }) {
  const e = strings.extract;
  const t = (key) => {
    const val = lookup(uiMessages, key);
    if (typeof val !== 'string') throw new Error(`Missing UI locale key "${key}" for ${locale.code}`);
    return escapeHtml(val);
  };
  const homeHref = localePath(locale, '');
  const privacyHref = localePath(locale, 'privacy/');
  const termsHref = localePath(locale, 'terms/');
  const canonical = localeUrl(locale, 'extract/');

  const uiOptions = SUPPORTED_LOCALES.map((item) => {
    const selected = item.code === locale.tesseract ? ' selected' : '';
    return `<option value="${escapeHtml(item.code)}"${selected}>${escapeHtml(item.label)}</option>`;
  }).join('');

  return `<!DOCTYPE html>
<html lang="${locale.code}" data-page-locale="${locale.tesseract}" data-asset-base="/extract/">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(e.title)}</title>
  <meta name="description" content="${escapeHtml(e.description)}">
  <meta name="theme-color" content="#f6f3ec">
  <meta property="og:title" content="${escapeHtml(e.ogTitle)}">
  <meta property="og:description" content="${escapeHtml(e.ogDescription)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:locale" content="${locale.ogLocale}">
  <link rel="canonical" href="${canonical}">
${renderHreflangTags('extract/', '  ')}
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/extract/studio.css">
  <link rel="stylesheet" href="/extract/web.css">
</head>
<body>
  <noscript><div class="noscript">${escapeHtml(e.noscript)}</div></noscript>
  <div class="app">
    <aside class="sidebar">
      <div class="brand">
        <img src="/extract/icons/icon48.png" alt="PageMuncher" class="logo">
        <div>
          <h1>PageMuncher Studio <span id="appVersion" class="app-version"></span></h1>
          <span class="badge-local" data-i18n="studio.subtitle">${t('studio.subtitle')}</span>
        <a class="back-home" href="${homeHref}">← PageMuncher.org</a>
        <a class="back-home github-link" href="${GITHUB_URL}">${GITHUB_SVG_13}${escapeHtml(e.sourceCode)}</a>
          <select id="uiLanguage" data-locale-select data-populated="true" class="locale-select" aria-label="${escapeHtml(e.interfaceLanguage)}">${uiOptions}</select>
        </div>
      </div>

      <div class="upload-card" id="dropZone">
        <input type="file" id="fileInput" multiple accept=".png,.jpg,.jpeg,.webp,.zip,.epub,image/png,image/jpeg,image/webp,application/zip,application/epub+zip" hidden>
        <div class="upload-title" data-i18n="studio.uploadTitle">${t('studio.uploadTitle')}</div>
        <div class="upload-sub" data-i18n="studio.uploadSub">${t('studio.uploadSub')}</div>
        <div class="upload-row">
          <button id="btnPickFiles" class="btn btn-primary btn-sm" data-i18n="studio.pickFiles">${t('studio.pickFiles')}</button>
          <select id="epubMode" title="${escapeHtml(e.epubModeTitle)}">
            <option value="structured" data-i18n="studio.epubStructured">${t('studio.epubStructured')}</option>
            <option value="raw" data-i18n="studio.epubRaw">${t('studio.epubRaw')}</option>
          </select>
        </div>
        <div id="uploadStatus" class="upload-status"></div>
      </div>

      <div class="sidebar-head">
        <span data-i18n="studio.myBooks">${t('studio.myBooks')}</span>
        <button id="btnRefreshBooks" class="icon-btn" title="${escapeHtml(e.refreshBooksTitle)}">↻</button>
      </div>

      <div id="bookList" class="book-list"></div>

      <div class="sidebar-footer">
        <button id="btnDeleteAll" class="btn btn-ghost-danger btn-sm" data-i18n="studio.deleteAll">${t('studio.deleteAll')}</button>
      </div>
    </aside>

    <main class="main">
      <div id="emptyState" class="empty-state">
        <h2 data-i18n="studio.emptyTitle">${t('studio.emptyTitle')}</h2>
        <p data-i18n="studio.emptyDescription">${t('studio.emptyDescription')}</p>
      </div>

      <div id="workspace" class="workspace hidden">
        <header class="book-header">
          <div class="book-title-wrap">
            <input id="bookTitleInput" class="book-title-input" type="text" data-i18n-placeholder="studio.bookTitlePlaceholder" placeholder="${t('studio.bookTitlePlaceholder')}">
            <div id="bookMeta" class="book-meta"></div>
          </div>
          <div class="header-actions">
            <button id="btnDeleteBook" class="btn btn-ghost-danger btn-sm" data-i18n="studio.deleteBook">${t('studio.deleteBook')}</button>
          </div>
        </header>

        <section class="panel ocr-panel">
          <div class="panel-row">
            <div class="control-group">
              <label for="ocrLang" data-i18n="studio.ocrLanguage">${t('studio.ocrLanguage')}</label>
              <select id="ocrLang">
                <option value="eng" selected>English (eng · offline)</option>
                <option value="rus">Русский (rus · offline)</option>
                <option value="eng+rus">English + Русский (offline)</option>
                <option value="lav">Latviešu (lav)</option>
                <option value="eng+lav">English + Latviešu</option>
                <option value="deu">Deutsch (deu)</option>
                <option value="fra">Français (fra)</option>
                <option value="spa">Español (spa)</option>
                <option value="ita">Italiano (ita)</option>
                <option value="por">Português (por)</option>
                <option value="nld">Nederlands (nld)</option>
                <option value="pol">Polski (pol)</option>
                <option value="ces">Čeština (ces)</option>
                <option value="ukr">Українська (ukr)</option>
                <option value="jpn">日本語 (jpn)</option>
                <option value="swe">Svenska (swe)</option>
                <option value="dan">Dansk (dan)</option>
                <option value="nor">Norsk (nor)</option>
                <option value="fin">Suomi (fin)</option>
                <option value="tur">Türkçe (tur)</option>
              </select>
            </div>

            <div class="control-group">
              <label for="workerCount" data-i18n="studio.workers">${t('studio.workers')}</label>
              <select id="workerCount">
                <option value="1">1</option>
                <option value="2">2</option>
                <option value="4" selected data-i18n="studio.workersRecommended">${t('studio.workersRecommended')}</option>
                <option value="6">6</option>
              </select>
            </div>

            <div class="control-checks">
              <label><input type="checkbox" id="optDehyphen" checked> <span data-i18n="studio.dehyphenate">${t('studio.dehyphenate')}</span></label>
              <label><input type="checkbox" id="optStripChrome" checked> <span data-i18n="studio.stripChrome">${t('studio.stripChrome')}</span></label>
              <label><input type="checkbox" id="optUnwrap"> <span data-i18n="studio.unwrapLines">${t('studio.unwrapLines')}</span></label>
            </div>

            <div class="ocr-buttons">
              <button id="btnRunOcr" class="btn btn-primary" data-i18n="studio.runOcr">${t('studio.runOcr')}</button>
              <button id="btnReRunAll" class="btn btn-secondary" data-i18n="studio.rerunAll">${t('studio.rerunAll')}</button>
              <button id="btnStopOcr" class="btn btn-danger hidden" data-i18n="studio.stop">${t('studio.stop')}</button>
            </div>
          </div>

          <div id="ocrProgressWrap" class="progress-wrap hidden">
            <div class="progress-bar"><div id="ocrProgressFill" class="progress-fill"></div></div>
            <div id="ocrProgressText" class="progress-text"></div>
          </div>

          <details class="quality-details" id="qualityDetails">
            <summary data-i18n="studio.qualityMode">${t('studio.qualityMode')}</summary>
            <div class="quality-grid">
              <div class="control-group">
                <label for="visionPreset" data-i18n="studio.provider">${t('studio.provider')}</label>
                <select id="visionPreset">
                  <option value="ollama">Local Ollama</option>
                  <option value="gemini">Google Gemini (OpenAI compat)</option>
                  <option value="openrouter">OpenRouter</option>
                  <option value="openai">OpenAI</option>
                  <option value="custom">Custom OpenAI-compatible</option>
                </select>
              </div>
              <div class="control-group">
                <label for="visionEndpoint" data-i18n="studio.visionEndpoint">${t('studio.visionEndpoint')}</label>
                <input id="visionEndpoint" type="text" placeholder="http://localhost:11434/v1/chat/completions">
              </div>
              <div class="control-group">
                <label for="visionModel" data-i18n="studio.visionModel">${t('studio.visionModel')}</label>
                <input id="visionModel" type="text" placeholder="qwen2.5vl:7b">
              </div>
              <div class="control-group">
                <label for="visionApiKey" data-i18n="studio.visionApiKey">${t('studio.visionApiKey')}</label>
                <input id="visionApiKey" type="password" placeholder="${escapeHtml(e.visionApiKeyPlaceholder)}">
              </div>
              <div class="control-group">
                <label for="visionThreshold" data-i18n="studio.visionThreshold">${t('studio.visionThreshold')}</label>
                <input id="visionThreshold" type="number" min="40" max="98" value="78">
              </div>
              <div class="quality-actions">
                <label><input type="checkbox" id="visionHybrid" checked> <span data-i18n="studio.visionHybrid">${t('studio.visionHybrid')}</span></label>
                <div class="btn-row">
                  <button id="btnSaveVision" class="btn btn-secondary btn-sm" data-i18n="studio.saveConfig">${t('studio.saveConfig')}</button>
                  <button id="btnVisionFlagged" class="btn btn-accent btn-sm"><span data-i18n="studio.visionFlagged">${t('studio.visionFlagged')}</span> (<span id="flaggedCount">0</span>)</button>
                </div>
              </div>
            </div>
          </details>
        </section>

        <section class="panel export-panel">
          <div class="export-left">
            <button id="btnCopyText" class="btn btn-success" data-i18n="studio.copyText">${t('studio.copyText')}</button>
            <button id="btnExportTxt" class="btn btn-secondary" data-i18n="studio.downloadTxt">${t('studio.downloadTxt')}</button>
            <button id="btnExportMd" class="btn btn-secondary" data-i18n="studio.downloadMd">${t('studio.downloadMd')}</button>
            <div class="pdf-group">
              <select id="pdfPageSize" title="${escapeHtml(e.pdfPageSizeTitle)}">
                <option value="match" data-i18n="studio.pdfOriginal">${t('studio.pdfOriginal')}</option>
                <option value="a4" data-i18n="studio.pdfA4">${t('studio.pdfA4')}</option>
                <option value="letter" data-i18n="studio.pdfLetter">${t('studio.pdfLetter')}</option>
              </select>
              <button id="btnExportPdf" class="btn btn-secondary" data-i18n="studio.searchablePdf">${t('studio.searchablePdf')}</button>
            </div>
            <button id="btnExportZip" class="btn btn-secondary" data-i18n="studio.downloadZip">${t('studio.downloadZip')}</button>
          </div>
          <div id="textStats" class="text-stats"></div>
        </section>

        <div class="tabs">
          <button class="tab active" data-tab="pages"><span data-i18n="studio.pagesCountShort">${t('studio.pagesCountShort')}</span> (<span id="tabPagesCount">0</span>)</button>
          <button class="tab" data-tab="text" data-i18n="studio.textTab">${t('studio.textTab')}</button>
          <div class="tab-filter">
            <label><input type="checkbox" id="filterFlaggedOnly"> <span data-i18n="studio.flaggedOnly">${t('studio.flaggedOnly')}</span></label>
          </div>
        </div>

        <section id="viewPages" class="pages-grid"></section>

        <section id="viewText" class="text-view hidden">
          <div class="text-toolbar">
            <label><input type="checkbox" id="optPageHeaders"> <span data-i18n="studio.pageHeaders">${t('studio.pageHeaders')}</span></label>
            <span id="copyToast" class="toast"></span>
          </div>
          <textarea id="combinedText" readonly data-i18n-placeholder="studio.placeholder" placeholder="${t('studio.placeholder')}"></textarea>
        </section>
      </div>
      <footer class="legal-footer">
        <span data-i18n="studio.legalNotice">${t('studio.legalNotice')}</span>
        <nav><a href="${privacyHref}" target="_blank" rel="noopener" data-i18n="studio.privacyLink">${t('studio.privacyLink')}</a><a href="${termsHref}" target="_blank" rel="noopener" data-i18n="studio.termsLink">${t('studio.termsLink')}</a><a href="${GITHUB_URL}/blob/main/THIRD_PARTY_NOTICES.md" target="_blank" rel="noopener" data-i18n="studio.noticesLink">${t('studio.noticesLink')}</a></nav>
      </footer>
    </main>
  </div>

  <!-- Page Inspector Modal -->
  <div id="pageModal" class="modal hidden">
    <div class="modal-card">
      <div class="modal-head">
        <strong id="modalTitle">${escapeHtml(e.modalTitle)}</strong>
        <div class="modal-actions">
          <button id="btnModalOcr" class="btn btn-secondary btn-sm" data-i18n="studio.ocrThisPage">${t('studio.ocrThisPage')}</button>
          <button id="btnModalVision" class="btn btn-accent btn-sm" data-i18n="studio.visionThisPage">${t('studio.visionThisPage')}</button>
          <button id="btnModalSave" class="btn btn-primary btn-sm" data-i18n="studio.saveEdits">${t('studio.saveEdits')}</button>
          <button id="btnModalClose" class="icon-btn">✕</button>
        </div>
      </div>
      <div class="modal-body">
        <div class="modal-img-wrap">
          <img id="modalImg" alt="${escapeHtml(e.modalImgAlt)}" src="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=">
        </div>
        <div class="modal-text-wrap">
          <div id="modalMeta" class="modal-meta"></div>
          <textarea id="modalTextarea" placeholder="${escapeHtml(e.modalPlaceholder)}"></textarea>
        </div>
      </div>
    </div>
  </div>

  <script type="module" src="/extract/studio.js"></script>
</body>
</html>
`;
}

export function renderLegalPage({ pageId, locale, strings }) {
  const isPrivacy = pageId === 'privacy';
  const page = isPrivacy ? strings.privacy : strings.terms;
  const pagePath = `${pageId}/`;
  const otherId = isPrivacy ? 'terms' : 'privacy';
  const homeHref = localePath(locale, '');
  const otherHref = localePath(locale, `${otherId}/`);
  const extractHref = localePath(locale, 'extract/');
  const canonical = localeUrl(locale, pagePath);
  const enLegalHref = `/${pagePath}`;

  const navOtherLabel = isPrivacy ? page.navTerms : page.navPrivacy;
  const footerOtherLabel = isPrivacy ? page.footerTerms : page.footerPrivacy;

  const governingHtml = locale.code === 'en'
    ? escapeHtml(page.governingNotice)
    : escapeHtml(page.governingNotice).replace(
        '{enLink}',
        `<a href="${enLegalHref}" hreflang="en">${escapeHtml(page.governingNoticeLinkText)}</a>`
      );

  const sectionsHtml = page.sections.map((section) => {
    const paras = section.paragraphs.map((p) => `    <p>${p}</p>`).join('\n');
    return `    <h2>${escapeHtml(section.heading)}</h2>\n${paras}`;
  }).join('\n\n');

  return `<!doctype html>
<html lang="${locale.code}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width,initial-scale=1">
  <title>${escapeHtml(page.title)}</title>
  <meta name="description" content="${escapeHtml(page.description)}">
  <meta property="og:title" content="${escapeHtml(page.title)}">
  <meta property="og:description" content="${escapeHtml(page.description)}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${canonical}">
  <meta property="og:locale" content="${locale.ogLocale}">
  <link rel="canonical" href="${canonical}">
${renderHreflangTags(pagePath, '  ')}
  <link rel="icon" href="/icon.svg" type="image/svg+xml">
  <link rel="stylesheet" href="/site.css">
</head>
<body>
  <header class="site-header">
    <a class="wordmark" href="${homeHref}">PageMuncher<span>.</span></a>
    <div class="header-right">
      <nav><a class="header-link" href="${GITHUB_URL}" aria-label="${escapeHtml(page.githubAria)}">${GITHUB_SVG_16}GitHub</a><a class="header-link" href="${otherHref}">${escapeHtml(navOtherLabel)}</a><a class="header-link" href="${extractHref}">${escapeHtml(page.navExtract)}</a></nav>
      ${renderLangSwitcher(locale, pagePath, strings.meta)}
    </div>
  </header>
  <main class="legal">
    <h1>${escapeHtml(page.h1)}</h1>
    <p class="doc-meta">${escapeHtml(page.eyebrow)}</p>
    <aside class="lang-notice" role="note">
      <p>${governingHtml}</p>
    </aside>
    <p>${page.intro}</p>

${sectionsHtml}
    <p class="legal-back"><a href="${homeHref}">${escapeHtml(page.footerBack)}</a><a href="${otherHref}">${escapeHtml(footerOtherLabel)}</a><a href="${extractHref}">${escapeHtml(page.footerExtract)}</a></p>
  </main>
</body>
</html>
`;
}

export function renderSitemap({ lastmod = new Date().toISOString().slice(0, 10) } = {}) {
  const entries = [];
  for (const page of SITE_PAGES) {
    const alternates = [
      ...SITE_LOCALES.map(
        (alt) => `    <xhtml:link rel="alternate" hreflang="${alt.code}" href="${localeUrl(alt, page.path)}"/>`
      ),
      `    <xhtml:link rel="alternate" hreflang="x-default" href="${localeUrl(SITE_LOCALES[0], page.path)}"/>`
    ].join('\n');

    for (const loc of SITE_LOCALES) {
      entries.push(`  <url>
    <loc>${localeUrl(loc, page.path)}</loc>
${alternates}
    <lastmod>${lastmod}</lastmod>
    <priority>${page.priority}</priority>
  </url>`);
    }
  }

  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${entries.join('\n')}
</urlset>
`;
}
