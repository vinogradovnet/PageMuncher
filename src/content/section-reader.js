import { sendKey } from './turning.js';

// Section readers (Cambridge GO and other Readium-based web readers):
// the book is split into HTML sections. Each section is one long scrolling
// strip inside iframe.content-sandbox; #next-page-button loads the next one.
//
// Screenshot capture with two keys, like a reader: PageDown scrolls the
// section screen by screen, ArrowRight opens the next section. On Cambridge GO
// the keys only work when dispatched to the section document (the reader's
// own handlers scroll #reflow-scrolling-container inside it); measured live.
// Each screen is cut at a text-line or image boundary and the scroll position
// corrected, so no line is split or repeated. Fallbacks: scrollTop when
// PageDown does not move, the Next button when ArrowRight does not turn. Text is recognised later by OCR in the
// Studio, so the page keeps its look: layout, fonts, figures and tables.
// Nothing is downloaded from the publisher: only what the reader shows.

const FRAME_SELECTOR = 'iframe.content-sandbox';
const NEXT_SELECTOR = '#next-page-button';
const KNOWN_SCROLLER = '#reflow-scrolling-container';
const SECTION_TIMEOUT_MS = 12000;
const MIN_CAPTURE_GAP_MS = 650; // captureVisibleTab allows 2 calls per second
const MAX_SCREENS_PER_SECTION = 400;
const OFFSET_TIMEOUT_MS = 1500;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const nextFrame = () => new Promise((r) => requestAnimationFrame(() => r()));

export function findSectionReader(doc = document) {
  const frame = doc.querySelector(FRAME_SELECTOR);
  const next = doc.querySelector(NEXT_SELECTOR);
  if (!frame || !next) return null;
  return { frame, next };
}

export function isSectionReaderHost(hostname = location.hostname) {
  return /(^|\.)cambridge\.org$/i.test(hostname);
}

const isVisible = (el) => !!el && el.isConnected && el.getClientRects().length > 0;

// ---------------------------------------------------------------------------
// Frame offset: where this frame's viewport sits inside the tab screenshot.
// Each frame asks its parent over postMessage; the parent adds the position of
// the child <iframe> and asks its own parent, up to the top frame, which
// answers with the accumulated offset and its viewport width (for the scale).
// Every frame with the content script installs the relay.

const pendingOffsets = new Map(); // id -> resolve (requests started here)
const relayed = new Map(); // id -> child window (requests passing through)

function childFrameFor(source) {
  for (const el of document.querySelectorAll('iframe,frame')) {
    if (el.contentWindow === source) return el;
  }
  return null;
}

// Set in the top frame when a nested frame reports a section reader, so the
// top frame stops answering the popup on hosts that are not listed.
export const frameState = { childSectionReader: false };

export function installFrameOffsetRelay() {
  if (window.__pagemuncherOffsetRelay) return;
  window.__pagemuncherOffsetRelay = true;
  window.addEventListener('message', (event) => {
    const data = event.data;
    if (!data || typeof data !== 'object' || typeof data.__pagemuncher !== 'string') return;

    if (data.__pagemuncher === 'section-reader-present') {
      if (window === window.top) frameState.childSectionReader = true;
      return;
    }

    if (data.__pagemuncher === 'offset-request') {
      const child = childFrameFor(event.source);
      if (!child) return;
      const r = child.getBoundingClientRect();
      const x = data.x + r.left + child.clientLeft;
      const y = data.y + r.top + child.clientTop;
      if (window === window.top) {
        event.source.postMessage({ __pagemuncher: 'offset-result', id: data.id, x, y, ...topViewport() }, '*');
      } else {
        relayed.set(data.id, event.source);
        window.parent.postMessage({ __pagemuncher: 'offset-request', id: data.id, x, y }, '*');
      }
      return;
    }

    if (data.__pagemuncher === 'offset-result' && event.source === window.parent) {
      const resolve = pendingOffsets.get(data.id);
      if (resolve) {
        pendingOffsets.delete(data.id);
        resolve({ x: data.x, y: data.y, viewportWidth: data.viewportWidth, clipWidth: data.clipWidth, clipHeight: data.clipHeight });
        return;
      }
      const child = relayed.get(data.id);
      if (child) {
        relayed.delete(data.id);
        child.postMessage(data, '*');
      }
    }
  });
}

export function announceSectionReader() {
  if (window !== window.top && findSectionReader()) {
    try {
      window.top.postMessage({ __pagemuncher: 'section-reader-present' }, '*');
    } catch {
      // detached frame
    }
  }
}

// The tab screenshot covers the top viewport including its scrollbars;
// clipWidth/clipHeight is the part not covered by them.
function topViewport() {
  const root = document.documentElement;
  return {
    viewportWidth: window.innerWidth,
    clipWidth: root.clientWidth || window.innerWidth,
    clipHeight: root.clientHeight || window.innerHeight
  };
}

export function frameOffset() {
  if (window === window.top) {
    return Promise.resolve({ x: 0, y: 0, ...topViewport() });
  }
  const id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`;
  return new Promise((resolve) => {
    const timer = setTimeout(() => {
      pendingOffsets.delete(id);
      resolve(null);
    }, OFFSET_TIMEOUT_MS);
    pendingOffsets.set(id, (value) => {
      clearTimeout(timer);
      resolve(value);
    });
    window.parent.postMessage({ __pagemuncher: 'offset-request', id, x: 0, y: 0 }, '*');
  });
}

function cleanText(text) {
  return String(text || '').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').trim();
}

// ---------------------------------------------------------------------------
// Geometry. "Viewer" coordinates are this frame's viewport. Positions are
// always measured, never assumed: the reader may scroll an outer container,
// the section document itself, or move the frame.

function frameContentOrigin(frame) {
  const r = frame.getBoundingClientRect();
  return { x: r.left + frame.clientLeft, y: r.top + frame.clientTop };
}

// Top of the section content, in viewer coordinates.
function docTop(frame) {
  const doc = frame.contentDocument;
  return frameContentOrigin(frame).y + (doc?.documentElement.getBoundingClientRect().top || 0);
}

// Height of the section's content. scrollHeight is not enough: when the
// reader sizes the frame to the previous (longer) section, scrollHeight
// reports the frame height and the tail would be captured as blank screens.
function contentHeight(doc) {
  const rootTop = doc.documentElement.getBoundingClientRect().top;
  let bottom = 0;
  for (const el of doc.body?.querySelectorAll('*') || []) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.width > 0 && r.bottom > bottom) bottom = r.bottom;
  }
  const scroll = Math.max(doc.documentElement.scrollHeight, doc.body?.scrollHeight || 0);
  if (!bottom) return scroll;
  const margin = parseFloat(getComputedStyle(doc.body).marginBottom) || 0;
  return Math.min(scroll, Math.ceil(bottom - rootTop + margin + 8));
}

// Part of the frame that is actually on screen: clipped by every ancestor
// with overflow other than visible, by the viewport and, via offset, by the
// top page's scrollbars.
function visibleArea(frame, offset) {
  const origin = frameContentOrigin(frame);
  let top = origin.y;
  let left = origin.x;
  let bottom = top + frame.clientHeight;
  let right = left + frame.clientWidth;
  for (let el = frame.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    const cs = getComputedStyle(el);
    if (cs.overflowX === 'visible' && cs.overflowY === 'visible') continue;
    const r = el.getBoundingClientRect();
    top = Math.max(top, r.top + el.clientTop);
    left = Math.max(left, r.left + el.clientLeft);
    bottom = Math.min(bottom, r.top + el.clientTop + el.clientHeight);
    right = Math.min(right, r.left + el.clientLeft + el.clientWidth);
  }
  const root = document.documentElement;
  top = Math.max(top, 0);
  left = Math.max(left, 0);
  bottom = Math.min(bottom, root.clientHeight || window.innerHeight);
  right = Math.min(right, root.clientWidth || window.innerWidth);
  // the section document's own scrollbars
  const inner = frame.contentDocument?.documentElement;
  if (inner) {
    bottom = Math.min(bottom, origin.y + inner.clientHeight);
    right = Math.min(right, origin.x + inner.clientWidth);
  }
  if (offset) {
    bottom = Math.min(bottom, offset.clipHeight - offset.y);
    right = Math.min(right, offset.clipWidth - offset.x);
  }
  return { top, bottom, left, right };
}

function toViewer(rect, origin) {
  return { top: rect.top + origin.y, bottom: rect.bottom + origin.y };
}

// Where to end the current screen: above the first text line or image that
// crosses the bottom edge, so the next screen starts with it in full.
function cutPosition(doc, origin, start, bottom) {
  const minCut = start + (bottom - start) * 0.5;
  let cut = bottom;
  const consider = (r) => {
    if (r.top < bottom && r.bottom > bottom && r.top > minCut && r.top < cut) cut = r.top;
  };
  const walker = doc.createTreeWalker(doc.body, NodeFilter.SHOW_TEXT);
  const range = doc.createRange();
  for (let node = walker.nextNode(); node; node = walker.nextNode()) {
    if (!node.nodeValue.trim()) continue;
    range.selectNodeContents(node);
    for (const r of range.getClientRects()) consider(toViewer(r, origin));
  }
  for (const el of doc.querySelectorAll('img,svg,canvas,video,tr,hr')) {
    const r = toViewer(el.getBoundingClientRect(), origin);
    if (r.bottom - r.top < (bottom - start) * 0.9) consider(r);
  }
  return Math.floor(cut);
}

// ---------------------------------------------------------------------------
// Waiting for the reader: section loaded, layout settled, fade-in finished.

function effectiveOpacity(el) {
  let value = 1;
  for (let node = el; node && node.nodeType === Node.ELEMENT_NODE; node = node.parentElement) {
    value *= Number(getComputedStyle(node).opacity) || 0;
  }
  return value;
}

function runningAnimations(doc) {
  try {
    return doc.getAnimations().filter((a) => a.playState === 'running' && a.effect?.getComputedTiming().iterations !== Infinity).length;
  } catch {
    return 0;
  }
}

async function waitSettled(frame, timeoutMs) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const doc = frame.contentDocument;
    if (doc && doc.readyState === 'complete' && doc.body) break;
    await sleep(100);
  }
  let doc = frame.contentDocument;
  while (doc && Date.now() < end && [...doc.images].some((img) => !img.complete)) await sleep(100);
  let last = '';
  let stable = 0;
  while (Date.now() < end) {
    await nextFrame();
    doc = frame.contentDocument;
    if (!doc?.body) {
      await sleep(100);
      continue;
    }
    const opacity = Math.min(effectiveOpacity(frame), effectiveOpacity(doc.body));
    const busy = runningAnimations(document) + runningAnimations(doc);
    const sig = `${Math.round(frame.getBoundingClientRect().height)}:${contentHeight(doc)}:${Math.round(docTop(frame))}`;
    if (opacity >= 0.99 && !busy && sig === last) stable++;
    else stable = 0;
    last = sig;
    if (stable >= 3) return true;
    await sleep(120);
  }
  return false;
}

// ---------------------------------------------------------------------------
// Scrolling: try the candidates and keep the one that really moves the text.

function scrollCandidates(frame, preferred) {
  const list = [];
  const add = (el) => {
    if (el && !list.includes(el)) list.push(el);
  };
  add(preferred);
  add(document.querySelector(KNOWN_SCROLLER));
  for (let el = frame.parentElement; el; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 1) add(el);
  }
  add(document.scrollingElement);
  add(frame.contentDocument?.scrollingElement);
  return list;
}

async function scrollBy(frame, delta, memo) {
  const before = docTop(frame);
  for (const el of scrollCandidates(frame, memo.scroller)) {
    const prev = el.scrollTop;
    el.scrollTop = prev + delta;
    await nextFrame();
    const moved = before - docTop(frame);
    if (Math.abs(moved) >= 1) {
      memo.scroller = el;
      memo.how = el.id ? `#${el.id}` : el === frame.contentDocument?.scrollingElement ? 'section-document' : el.tagName.toLowerCase();
      return moved;
    }
    el.scrollTop = prev;
  }
  // Last resort: let the browser scroll every ancestor to the next element.
  const doc = frame.contentDocument;
  const target = [...doc.body.querySelectorAll('*')].find((el) => {
    const r = el.getBoundingClientRect();
    return r.height > 0 && r.top + docTop(frame) - doc.documentElement.getBoundingClientRect().top >= before + delta - 1;
  });
  if (target) {
    target.scrollIntoView({ block: 'start', inline: 'nearest' });
    await nextFrame();
    const moved = before - docTop(frame);
    if (Math.abs(moved) >= 1) {
      memo.how = 'scrollIntoView';
      return moved;
    }
  }
  return 0;
}

async function scrollToSectionTop(frame, memo) {
  for (const el of scrollCandidates(frame, memo.scroller)) el.scrollTop = 0;
  await nextFrame();
}

// ---------------------------------------------------------------------------
// Scroll models. "inner": a scrollable element inside the section document
// (Cambridge GO: #reflow-scrolling-container; plain readers: the document
// itself). "outer": the frame is as tall as its section and something in the
// viewer scrolls (handled by the measured candidates above).

function innerScroller(doc) {
  let best = null;
  for (const el of [doc.scrollingElement, ...doc.querySelectorAll('*')]) {
    if (el && el.scrollHeight > el.clientHeight + 4 && el.clientHeight > 40 && (!best || el.scrollHeight > best.scrollHeight)) best = el;
  }
  return best;
}

async function waitFor(fn, timeoutMs, stepMs = 50) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    if (fn()) return true;
    await sleep(stepMs);
  }
  return !!fn();
}

async function waitStill(read, timeoutMs = 1500) {
  let last = read();
  let still = 0;
  const end = Date.now() + timeoutMs;
  while (Date.now() < end && still < 3) {
    await nextFrame();
    const now = read();
    still = now === last ? still + 1 : 0;
    last = now;
  }
}

function makeModel(frame, doc, memo) {
  const S = innerScroller(doc);
  if (S) {
    const viewTop = () => {
      const origin = frameContentOrigin(frame);
      if (S === doc.scrollingElement) return origin.y;
      return origin.y + S.getBoundingClientRect().top + S.clientTop;
    };
    return {
      kind: S === doc.scrollingElement ? 'section-document' : (S.id ? `#${S.id}` : S.tagName.toLowerCase()),
      clip(area) {
        if (S === doc.scrollingElement) return area;
        const origin = frameContentOrigin(frame);
        const r = S.getBoundingClientRect();
        return {
          top: Math.max(area.top, origin.y + r.top + S.clientTop),
          bottom: Math.min(area.bottom, origin.y + r.top + S.clientTop + S.clientHeight),
          left: Math.max(area.left, origin.x + r.left + S.clientLeft),
          right: Math.min(area.right, origin.x + r.left + S.clientLeft + S.clientWidth)
        };
      },
      top: () => viewTop() - S.scrollTop,
      height: () => S.scrollHeight,
      async reset() {
        S.scrollTop = 0;
        await nextFrame();
      },
      // Page Down, then put the first uncaptured line exactly at the top.
      async advance(delta) {
        const before = S.scrollTop;
        const desired = before + delta;
        if (memo.pageDown !== false) {
          sendKey(doc, 'PageDown');
          const moved = await waitFor(() => S.scrollTop !== before, memo.pageDown ? 1500 : 700);
          if (moved) await waitStill(() => S.scrollTop);
          if (memo.pageDown === undefined) memo.pageDown = moved;
          if (moved) memo.keyScrolls++;
        }
        if (S.scrollTop === before || S.scrollTop > desired + 1) {
          if (S.scrollTop !== before) memo.corrections++;
          else memo.scrollTopMoves++;
          S.scrollTop = desired;
          await nextFrame();
        }
        return S.scrollTop - before;
      }
    };
  }
  return {
    kind: 'outer',
    clip: (area) => area,
    top: () => docTop(frame),
    height: () => contentHeight(doc),
    reset: () => scrollToSectionTop(frame, memo),
    async advance(delta) {
      memo.scrollTopMoves++;
      return scrollBy(frame, delta, memo);
    }
  };
}

// ---------------------------------------------------------------------------
// Screenshot crop.

async function cropScreenshot(dataUrl, area, offset, quality, lossless) {
  const img = new Image();
  await new Promise((resolve, reject) => {
    img.onload = resolve;
    img.onerror = () => reject(new Error('screenshot decode failed'));
    img.src = dataUrl;
  });
  const scale = img.naturalWidth / (offset.viewportWidth || window.innerWidth);
  const sx = Math.max(0, Math.round((area.left + offset.x) * scale));
  const sy = Math.max(0, Math.round((area.top + offset.y) * scale));
  const sw = Math.min(img.naturalWidth - sx, Math.round((area.right - area.left) * scale));
  const sh = Math.min(img.naturalHeight - sy, Math.round((area.bottom - area.top) * scale));
  if (sw < 8 || sh < 8) return null;
  const canvas = document.createElement('canvas');
  canvas.width = sw;
  canvas.height = sh;
  const ctx = canvas.getContext('2d', { alpha: false });
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, sw, sh);
  ctx.drawImage(img, sx, sy, sw, sh, 0, 0, sw, sh);
  const mime = lossless ? 'image/png' : 'image/jpeg';
  return { dataUrl: canvas.toDataURL(mime, quality), mime, width: sw, height: sh };
}

// ---------------------------------------------------------------------------
// Capture loop.

function sectionKey(frame) {
  try {
    return frame.contentDocument?.location?.href || '';
  } catch {
    return '';
  }
}

function sectionFile(key) {
  return (key.split('#')[0].split('?')[0].split('/').pop() || 'section').replace(/\.x?html?$/i, '');
}

function bookInfo() {
  const hash = `${location.hash} ${location.search} ${location.pathname}`;
  const id = hash.match(/book\/(\d+)/)?.[1] || hash.match(/(97[89]\d{10})/)?.[1] || location.pathname;
  const title = cleanText(document.title) || `Cambridge book ${id}`;
  return { id: `section-reader:${location.hostname}:${id}`, title };
}

// Short diagnostic trail, returned with PING: how the section scrolled and
// turned, its height, the screens. No book text.
function trace(state, line) {
  state.trace = [...(state.trace || []).slice(-299), line];
}

async function waitSectionChange(key, timeoutMs, state) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end && !state.stopRequested) {
    await sleep(100);
    const current = findSectionReader()?.frame;
    const k = current ? sectionKey(current) : '';
    if (k && k !== key && current.contentDocument?.readyState !== 'loading') return true;
  }
  return false;
}

export async function runSectionReaderCapture({ options, state, t, updateHud, reportStatus, captureFrame }) {
  const reader = findSectionReader();
  if (!reader) throw new Error('section reader not found in this frame');
  const quality = typeof options.quality === 'number' ? options.quality : 0.92;
  const lossless = !!options.lossless;
  const maxPages = Math.max(0, Number(options.maxPages) || 0);
  const delayMs = Math.max(150, Number(options.delayMs) || 400);

  const book = bookInfo();
  state.bookId = book.id;
  state.bookTitle = book.title;
  state.strategy = 'section-reader';
  state.trace = [];
  await chrome.runtime.sendMessage({ type: 'CAPTURE_START_BOOK', book: { id: book.id, title: book.title, source: 'section-reader' } });

  // learned once per run: does PageDown / ArrowRight work on this reader?
  const memo = { scroller: null, how: '', pageDown: undefined, arrow: undefined };
  const visited = new Set();
  let lastCaptureAt = 0;
  let sectionIndex = 0;

  while (!state.stopRequested) {
    const { frame } = findSectionReader() || reader;
    const settled = await waitSettled(frame, 8000);
    const doc = frame.contentDocument;
    if (!doc?.body) throw new Error('section document is not accessible');
    const key = sectionKey(frame);
    const file = sectionFile(key);
    if (visited.has(key)) {
      // the reader went back or loops: stop instead of capturing twice
      trace(state, `${file}: already captured, stop`);
      state.lastStatus = 'completed';
      return;
    }
    visited.add(key);
    sectionIndex++;
    const heading = cleanText(doc.querySelector('h1,h2,h3')?.innerText || '').split('\n')[0].slice(0, 80);
    const label = heading || file;

    const model = makeModel(frame, doc, memo);
    Object.assign(memo, { keyScrolls: 0, corrections: 0, scrollTopMoves: 0 });
    await model.reset();
    let capturedTo = 0; // section content captured so far, from the top of the section
    let screen = 0;
    let unreachable = 0;
    let stuck = false;

    while (!state.stopRequested && screen < MAX_SCREENS_PER_SECTION) {
      await nextFrame();
      const offset = await frameOffset();
      const area = model.clip(visibleArea(frame, offset));
      const top = model.top();
      const height = model.height();
      const contentEnd = top + height;
      const start = Math.max(area.top, top + capturedTo);
      const limit = Math.min(area.bottom, contentEnd);
      const lastScreen = contentEnd <= area.bottom + 1;
      if (screen === 0) trace(state, `${file}: settled=${settled} scroller=${model.kind} height=${height} area=${Math.round(area.top)}-${Math.round(area.bottom)}`);

      if (limit - start >= 8) {
        const origin = frameContentOrigin(frame);
        const cut = lastScreen ? Math.ceil(limit) : cutPosition(doc, origin, start, area.bottom);
        const wait = MIN_CAPTURE_GAP_MS - (Date.now() - lastCaptureAt);
        if (wait > 0) await sleep(wait);
        const shot = await captureFrame();
        lastCaptureAt = Date.now();
        const page = offset && shot?.dataUrl
          ? await cropScreenshot(shot.dataUrl, { ...area, top: start, bottom: cut }, offset, quality, lossless)
          : shot;
        if (!page?.dataUrl) throw new Error('screenshot failed');

        screen++;
        const res = await chrome.runtime.sendMessage({
          type: 'PAGE_CAPTURED',
          bookId: book.id,
          page: {
            dataUrl: page.dataUrl,
            mime: page.mime || 'image/png',
            width: page.width,
            height: page.height,
            signature: `sr:${file}:${Math.round(start - top)}:${page.width}x${page.height}`,
            counterText: `${label} · ${screen}`
          }
        });
        if (!res?.ok) throw new Error(res?.error || 'page was not saved');
        if (!res.duplicate) state.capturedCount++;
        updateHud(t('hud.section_progress', { section: sectionIndex, screen, count: state.capturedCount }));
        reportStatus();
        if (maxPages > 0 && state.capturedCount >= maxPages) {
          state.lastStatus = 'limit_reached';
          return;
        }
        capturedTo = cut - top;
      }

      if (lastScreen || capturedTo >= height - 1) break;
      const delta = top + capturedTo - area.top;
      const moved = await model.advance(delta);
      if (moved < 1) {
        // Nothing scrolls: at the very end the rest may sit under the page's
        // own scrollbars; anything larger means scrolling does not work here.
        unreachable = Math.round(height - capturedTo);
        stuck = unreachable > 40;
        break;
      }
      await sleep(120);
    }
    trace(state, `${file}: screens=${screen} captured=${Math.round(capturedTo)}/${model.height()} scroll=${model.kind === 'outer' ? (memo.how || '-') : model.kind} pagedown=${memo.keyScrolls} corrected=${memo.corrections} scrolltop=${memo.scrollTopMoves}${unreachable ? ` unreachable=${unreachable}` : ''}${stuck ? ' STUCK' : ''}`);

    if (state.stopRequested) break;

    // Next section: ArrowRight to the section document, the Next button as fallback.
    const next = document.querySelector(NEXT_SELECTOR);
    if (!isVisible(next)) {
      state.lastStatus = 'completed';
      return;
    }
    await sleep(delayMs);
    let turned = false;
    let how = 'button';
    if (memo.arrow !== false) {
      sendKey(frame.contentDocument || doc, 'ArrowRight');
      turned = await waitSectionChange(key, memo.arrow ? SECTION_TIMEOUT_MS : 3000, state);
      if (memo.arrow === undefined) memo.arrow = turned;
      if (turned) how = 'ArrowRight';
    }
    if (!turned && !state.stopRequested) {
      next.click();
      turned = await waitSectionChange(key, SECTION_TIMEOUT_MS, state);
    }
    trace(state, `${file}: next=${turned ? how : 'failed'}`);
    if (!turned && !state.stopRequested) {
      state.lastStatus = 'turn_failed';
      return;
    }
  }
  if (state.stopRequested) state.lastStatus = 'stopped';
}
