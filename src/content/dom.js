// Isolated DOM adapter for Amazon Kindle Cloud Reader (read.amazon.*).
// All assumptions about Amazon's markup live here so future reader updates only touch this file.

const PAGE_SELECTOR = '.kg-full-page-img img';
const PAGE_FALLBACK_SELECTOR = '.kg-full-page-img img, canvas';
const COUNTER_SELECTOR = '[item-i-d="reader-footer-title"], .reader-footer, [data-testid="footer"], #kindleReader_footer_message';
const COUNTER_PATTERN = /\b(Page|Location)\s+([\d,]+)\s+of\s+([\d,]+)\b/i;
const TITLE_SELECTORS = [
  '[data-testid="book-title"]',
  '#reader-header-title',
  '.kr-title',
  '[item-i-d="reader-header-title"]',
  'ion-title'
];

export const RENDERER_SELECTOR = '#kr-renderer, .kr-renderer-container-fullpage, #KindleReaderIFrame';
const NEXT_BUTTON_SELECTOR_LTR = 'button[aria-label="Next page"], button.chevron.right, #kindleReader_pageTurnAreaRight';
const NEXT_AREA_SELECTOR_LTR = '[aria-label="Next page"], .kr-chevron-container-right, .chevron.right';
const NEXT_BUTTON_SELECTOR_RTL = 'button[aria-label="Previous page"], button.chevron.left, #kindleReader_pageTurnAreaLeft';
const NEXT_AREA_SELECTOR_RTL = '[aria-label="Previous page"], .kr-chevron-container-left, .chevron.left';

const MIN_PAGE_SIDE = 100;
const DOMINANT_AREA_RATIO = 0.5;
const MAX_ROOTS = 50;
const MAX_ROOT_DEPTH = 3;
const MAX_TEXT_NODES = 20000;

let counterHost = null;

export function isKindleHost(hostname = location.hostname) {
  return /^read\.amazon\./i.test(hostname);
}

export function nextPageControl(direction = 'ltr', customSelector = '') {
  if (customSelector && customSelector.trim()) {
    try {
      const el = document.querySelector(customSelector.trim());
      if (el) return el;
    } catch {
      // Invalid CSS selector ignored
    }
  }
  const btnSel = direction === 'rtl' ? NEXT_BUTTON_SELECTOR_RTL : NEXT_BUTTON_SELECTOR_LTR;
  const areaSel = direction === 'rtl' ? NEXT_AREA_SELECTOR_RTL : NEXT_AREA_SELECTOR_LTR;
  return document.querySelector(btnSel) ?? document.querySelector(areaSel);
}

export function getBookId(href = location.href) {
  try {
    const url = new URL(href);
    const asin =
      url.searchParams.get('asin') ||
      url.hash.match(/asin[=/]([A-Z0-9]{6,})/i)?.[1] ||
      url.pathname.match(/\/asin\/([A-Z0-9]{6,})/i)?.[1];
    if (asin) return asin.toUpperCase();
    const slug = `${url.hostname}${url.pathname}`.replace(/[^a-zA-Z0-9]+/g, '-').replace(/^-|-$/g, '');
    return slug.slice(0, 80) || 'web-book';
  } catch {
    return 'web-book';
  }
}

export function getBookTitle() {
  for (const sel of TITLE_SELECTORS) {
    const el = document.querySelector(sel);
    const text = el?.textContent?.trim();
    if (text && text.length >= 2 && !/^kindle$/i.test(text)) {
      return text;
    }
  }
  const docTitle = (document.title || '')
    .replace(/\s*[-|–—]\s*Kindle\s*(?:Cloud\s*)?Reader.*$/i, '')
    .replace(/^Kindle\s*(?:Cloud\s*)?Reader\s*[-|:–—]?\s*/i, '')
    .trim();
  return docTitle || getBookId();
}

function collectRoots() {
  const found = [];
  const visit = (root, depth) => {
    if (found.length >= MAX_ROOTS || found.includes(root)) return;
    found.push(root);
    if (depth >= MAX_ROOT_DEPTH) return;
    const elements = root.querySelectorAll ? root.querySelectorAll('*') : [];
    for (const element of elements) {
      if (element.shadowRoot) visit(element.shadowRoot, depth + 1);
      if (element.localName !== 'iframe') continue;
      let inner = null;
      try {
        inner = element.contentDocument;
      } catch {
        inner = null;
      }
      if (inner) visit(inner, depth + 1);
    }
  };
  visit(document, 0);
  return found;
}

/** Parse "Page 12 of 340" or "Location 4,879 of 4,879". */
export function parseCounter(text) {
  if (!text) return null;
  const match = COUNTER_PATTERN.exec(text);
  if (!match) return null;
  const digits = (value) => Number(value.replace(/,/g, ''));
  return {
    kind: match[1].toLowerCase() === 'location' ? 'location' : 'page',
    value: digits(match[2]),
    total: digits(match[3]),
    raw: match[0]
  };
}

export function readerPosition() {
  if (counterHost?.isConnected) {
    const cached = parseCounter(counterHost.textContent || '');
    if (cached) return cached;
  }
  counterHost = null;
  for (const node of document.querySelectorAll(COUNTER_SELECTOR)) {
    const counter = parseCounter(node.textContent || '');
    if (!counter) continue;
    counterHost = node;
    return counter;
  }
  return searchCounter(collectRoots());
}

function searchCounter(rootList) {
  let examined = 0;
  for (const root of rootList) {
    const doc = root.nodeType === 9 ? root : (root.ownerDocument || document);
    const startNode = root.body || root;
    if (!startNode) continue;
    const walker = doc.createTreeWalker(startNode, NodeFilter.SHOW_TEXT);
    for (let node = walker.nextNode(); node; node = walker.nextNode()) {
      if (++examined > MAX_TEXT_NODES) return null;
      const parent = node.parentElement;
      if (!parent || parent.checkVisibility?.() === false) continue;
      const counter = parseCounter(node.textContent || '');
      if (!counter) continue;
      counterHost = parent;
      return counter;
    }
  }
  return null;
}

function visibleCandidates(elements) {
  const candidates = [];
  for (const element of elements) {
    const rect = element.getBoundingClientRect();
    if (rect.width < MIN_PAGE_SIDE || rect.height < MIN_PAGE_SIDE) continue;
    if (rect.bottom <= 0 || rect.top >= innerHeight) continue;
    candidates.push({ element, rect, area: rect.width * rect.height });
  }
  if (!candidates.length) return [];
  const largest = Math.max(...candidates.map((c) => c.area));
  return candidates
    .filter((c) => c.area >= largest * DOMINANT_AREA_RATIO)
    .sort((a, b) => (a.rect.left - b.rect.left) || (a.rect.top - b.rect.top));
}

export function pageCandidates() {
  const direct = visibleCandidates([...document.querySelectorAll(PAGE_SELECTOR)]);
  if (direct.length) return direct;

  const roots = collectRoots();
  for (const selector of [PAGE_SELECTOR, PAGE_FALLBACK_SELECTOR]) {
    const found = visibleCandidates(
      roots.flatMap((root) => [...root.querySelectorAll(selector)])
    );
    if (found.length) return found;
  }
  return [];
}

/**
 * Some Kindle sample / accessible views expose a screen-reader text layer.
 * If non-empty prose is present, capture it directly (100% exact, skips OCR).
 */
export function extractAccessibleTextLayer() {
  const selectors = [
    '.kg-client-dictionary-text',
    '#kr-renderer [role="document"] p',
    '#kr-renderer .sr-only',
    '.kg-page-text'
  ];
  for (const sel of selectors) {
    const nodes = [...document.querySelectorAll(sel)];
    if (!nodes.length) continue;
    const text = nodes.map((n) => (n.textContent || '').trim()).filter(Boolean).join('\n\n').trim();
    if (text.length >= 40) return text;
  }
  return null;
}
