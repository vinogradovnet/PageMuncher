// Section readers (Cambridge GO and other Readium-based web readers):
// the book is split into HTML sections. Each section is one long scrolling
// strip inside iframe.content-sandbox; #next-page-button loads the next one.
//
// Hybrid capture, one pass per section:
//   - screenshots of the strip, screen by screen, cut at text-line and image
//     boundaries so no line is split and nothing is repeated (PDF, look);
//   - the section's DOM text as plain text and Markdown with headings, lists
//     and tables (TXT/MD, search; no OCR needed);
//   - figures copied from the <img> elements the reader has already loaded.
// Nothing is downloaded from the publisher: only what the reader shows.

const FRAME_SELECTOR = 'iframe.content-sandbox';
const NEXT_SELECTOR = '#next-page-button';
const KNOWN_SCROLLER = '#reflow-scrolling-container';
const BLOCK_SELECTOR = 'h1,h2,h3,h4,h5,h6,p,ul,ol,dl,table,blockquote,pre,figure,hr,img';
const MIN_FIGURE_SIDE = 64; // smaller images are icons and glyphs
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

// ---------------------------------------------------------------------------
// Geometry. "Viewer" coordinates are this frame's viewport; the section
// document lives in the content iframe, offset by the iframe's content box.

function frameContentOrigin(frame) {
  const r = frame.getBoundingClientRect();
  return { x: r.left + frame.clientLeft, y: r.top + frame.clientTop };
}

function findScroller(frame) {
  const known = document.querySelector(KNOWN_SCROLLER);
  if (known && known.contains(frame) && known.scrollHeight > known.clientHeight + 4) return known;
  for (let el = frame.parentElement; el && el !== document.documentElement; el = el.parentElement) {
    if (el.scrollHeight > el.clientHeight + 10) return el;
  }
  const outer = document.scrollingElement;
  if (outer && outer.scrollHeight > outer.clientHeight + 10) return outer;
  const inner = frame.contentDocument?.scrollingElement;
  if (inner && inner.scrollHeight > inner.clientHeight + 10) return inner;
  return known && known.contains(frame) ? known : outer;
}

// Top of the scroller's viewport, in viewer coordinates.
function scrollerViewportTop(scroller, frame) {
  if (scroller === document.scrollingElement) return 0;
  if (scroller.ownerDocument === frame.contentDocument) return frameContentOrigin(frame).y;
  return scroller.getBoundingClientRect().top + scroller.clientTop;
}

// Visible part of the section, in viewer coordinates.
function visibleArea(scroller, frame) {
  const fr = frame.getBoundingClientRect();
  let top = fr.top + frame.clientTop;
  let bottom = top + frame.clientHeight;
  let left = fr.left + frame.clientLeft;
  let right = left + frame.clientWidth;
  if (scroller.ownerDocument === document && scroller !== document.scrollingElement) {
    const sr = scroller.getBoundingClientRect();
    top = Math.max(top, sr.top + scroller.clientTop);
    bottom = Math.min(bottom, sr.top + scroller.clientTop + scroller.clientHeight);
    left = Math.max(left, sr.left + scroller.clientLeft);
    right = Math.min(right, sr.left + scroller.clientLeft + scroller.clientWidth);
  }
  top = Math.max(top, 0);
  bottom = Math.min(bottom, window.innerHeight);
  left = Math.max(left, 0);
  right = Math.min(right, window.innerWidth);
  return { top, bottom, left, right };
}

// Section document rect -> viewer coordinates.
function toViewer(rect, origin) {
  return { top: rect.top + origin.y, bottom: rect.bottom + origin.y, left: rect.left + origin.x, right: rect.right + origin.x };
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

function contentBottom(doc, origin) {
  let bottom = 0;
  for (const el of doc.body.querySelectorAll('*')) {
    const r = el.getBoundingClientRect();
    if (r.height > 0 && r.bottom > bottom) bottom = r.bottom;
  }
  if (!bottom) bottom = doc.body.getBoundingClientRect().bottom;
  return bottom + origin.y;
}

// ---------------------------------------------------------------------------
// DOM -> plain text / Markdown.

function cleanText(text) {
  return String(text || '').replace(/[ \t\u00a0]+/g, ' ').replace(/ *\n */g, '\n').trim();
}

function collectBlocks(root) {
  const blocks = [];
  const visit = (el) => {
    for (const child of el.children) {
      if (child.matches('script,style,template,noscript')) continue;
      if (!isVisible(child) && child.tagName !== 'IMG') continue;
      if (child.matches(BLOCK_SELECTOR)) blocks.push(child);
      else if (child.querySelector(BLOCK_SELECTOR)) visit(child);
      else if (cleanText(child.innerText)) blocks.push(child);
    }
  };
  if (root) visit(root);
  return blocks;
}

function inlineMarkdown(node) {
  let out = '';
  for (const child of node.childNodes) {
    if (child.nodeType === Node.TEXT_NODE) {
      out += child.nodeValue.replace(/\s+/g, ' ');
      continue;
    }
    if (child.nodeType !== Node.ELEMENT_NODE) continue;
    const tag = child.tagName;
    if (tag === 'BR') {
      out += '\n';
    } else if (tag === 'IMG' || tag === 'SCRIPT' || tag === 'STYLE') {
      // figures are emitted after the block
    } else if (tag === 'B' || tag === 'STRONG') {
      const inner = inlineMarkdown(child).trim();
      if (inner) out += `**${inner}** `;
    } else if (tag === 'I' || tag === 'EM') {
      const inner = inlineMarkdown(child).trim();
      if (inner) out += `*${inner}* `;
    } else {
      out += inlineMarkdown(child);
    }
  }
  return out;
}

const cellText = (cell) => cleanText(cell.innerText).replace(/\n+/g, ' ').replace(/\|/g, '\\|');

function tableMarkdown(table) {
  const rows = [...table.rows].map((row) => {
    const cells = [];
    for (const cell of row.cells) {
      cells.push(cellText(cell));
      for (let i = 1; i < (cell.colSpan || 1); i++) cells.push('');
    }
    return cells;
  }).filter((cells) => cells.length);
  if (!rows.length) return { md: '', plain: '' };
  const width = Math.max(...rows.map((r) => r.length));
  const pad = (r) => [...r, ...Array(width - r.length).fill('')];
  const line = (r) => `| ${pad(r).join(' | ')} |`;
  const md = [line(rows[0]), `| ${Array(width).fill('---').join(' | ')} |`, ...rows.slice(1).map(line)].join('\n');
  const plain = rows.map((r) => r.join('\t')).join('\n');
  return { md, plain };
}

function listMarkdown(list, depth = 0) {
  const lines = [];
  let n = Number(list.getAttribute('start')) || 1;
  for (const li of list.children) {
    if (li.tagName !== 'LI') continue;
    const marker = list.tagName === 'OL' ? `${n++}.` : '-';
    const clone = li.cloneNode(true);
    clone.querySelectorAll('ul,ol').forEach((nested) => nested.remove());
    lines.push(`${'  '.repeat(depth)}${marker} ${cleanText(inlineMarkdown(clone))}`);
    for (const nested of li.querySelectorAll(':scope > ul, :scope > ol')) lines.push(...listMarkdown(nested, depth + 1));
  }
  return lines;
}

function blockText(el) {
  const tag = el.tagName;
  if (/^H[1-6]$/.test(tag)) {
    const text = cleanText(el.innerText).replace(/\n+/g, ' ');
    return { md: text ? `${'#'.repeat(Number(tag[1]))} ${text}` : '', plain: text };
  }
  if (tag === 'TABLE') return tableMarkdown(el);
  if (tag === 'UL' || tag === 'OL') return { md: listMarkdown(el).join('\n'), plain: cleanText(el.innerText) };
  if (tag === 'PRE') {
    const text = el.innerText.replace(/\s+$/, '');
    return { md: text ? `\`\`\`\n${text}\n\`\`\`` : '', plain: text };
  }
  if (tag === 'HR') return { md: '---', plain: '' };
  if (tag === 'IMG') return { md: '', plain: '' };
  if (tag === 'BLOCKQUOTE' || tag === 'FIGURE') {
    const inner = collectBlocks(el).map(blockText).filter((b) => b.md || b.plain);
    const text = inner.length ? inner : [{ md: cleanText(inlineMarkdown(el)), plain: cleanText(el.innerText) }];
    const md = text.map((b) => b.md).filter(Boolean).join('\n\n');
    return {
      md: tag === 'BLOCKQUOTE' ? md.split('\n').map((l) => `> ${l}`).join('\n') : md,
      plain: text.map((b) => b.plain).filter(Boolean).join('\n')
    };
  }
  return { md: cleanText(inlineMarkdown(el)), plain: cleanText(el.innerText) };
}

// ---------------------------------------------------------------------------
// Figures: copy loaded <img> pixels; the reader already downloaded them.

function figureImages(block) {
  const imgs = block.tagName === 'IMG' ? [block] : [...block.querySelectorAll('img')];
  return imgs.filter((img) => img.complete && img.naturalWidth >= MIN_FIGURE_SIDE && img.naturalHeight >= MIN_FIGURE_SIDE);
}

function copyImage(img) {
  try {
    const canvas = img.ownerDocument.createElement('canvas');
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    canvas.getContext('2d').drawImage(img, 0, 0);
    return canvas.toDataURL('image/png');
  } catch {
    return null; // cross-origin image: the screenshot still shows it
  }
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

async function waitSectionReady(frame, timeoutMs = 4000) {
  const end = Date.now() + timeoutMs;
  while (Date.now() < end) {
    const doc = frame.contentDocument;
    if (doc && doc.readyState === 'complete' && doc.body) break;
    await sleep(100);
  }
  const doc = frame.contentDocument;
  while (doc && Date.now() < end && [...doc.images].some((img) => !img.complete)) await sleep(100);
  await nextFrame();
  await nextFrame();
}

function bookInfo() {
  const hash = `${location.hash} ${location.search} ${location.pathname}`;
  const id = hash.match(/book\/(\d+)/)?.[1] || hash.match(/(97[89]\d{10})/)?.[1] || location.pathname;
  const title = cleanText(document.title) || `Cambridge book ${id}`;
  return { id: `section-reader:${location.hostname}:${id}`, title };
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
  await chrome.runtime.sendMessage({ type: 'CAPTURE_START_BOOK', book: { id: book.id, title: book.title, source: 'section-reader' } });

  const usedFigures = new Map(); // image src -> stored figure name
  let figureCount = 0;
  let lastCaptureAt = 0;
  let sectionIndex = 0;

  while (!state.stopRequested) {
    const { frame } = findSectionReader() || reader;
    await waitSectionReady(frame);
    const doc = frame.contentDocument;
    if (!doc?.body) throw new Error('section document is not accessible');
    const key = sectionKey(frame);
    const file = sectionFile(key);
    sectionIndex++;
    const heading = cleanText(doc.querySelector('h1,h2,h3')?.innerText || '').split('\n')[0].slice(0, 80);
    const label = heading || file;

    const scroller = findScroller(frame);
    scroller.scrollTop = 0;
    if (doc.scrollingElement && doc.scrollingElement !== scroller) doc.scrollingElement.scrollTop = 0;
    await nextFrame();

    const blocks = collectBlocks(doc.body);
    const emitted = new Set();
    let capturedTo = 0; // section content captured so far, scroller coordinates
    let screen = 0;

    while (!state.stopRequested && screen < MAX_SCREENS_PER_SECTION) {
      await nextFrame();
      const offset = await frameOffset();
      const origin = frameContentOrigin(frame);
      const area = visibleArea(scroller, frame);
      if (offset) {
        // parts of this frame hidden behind the top page's scrollbars or edges
        area.bottom = Math.min(area.bottom, offset.clipHeight - offset.y);
        area.right = Math.min(area.right, offset.clipWidth - offset.x);
      }
      const viewTop = scrollerViewportTop(scroller, frame);
      const toContent = (y) => y - viewTop + scroller.scrollTop;
      const fromContent = (y) => y + viewTop - scroller.scrollTop;
      const end = contentBottom(doc, origin);
      const start = Math.max(area.top, fromContent(capturedTo));
      const atEnd = scroller.scrollTop + scroller.clientHeight >= scroller.scrollHeight - 2;
      let cut = atEnd ? Math.min(area.bottom, Math.ceil(end)) : cutPosition(doc, origin, start, area.bottom);
      if (cut > end) cut = Math.ceil(end);

      if (cut - start >= 8) {
        // text of the blocks that start on this screen (all that remain on the last one)
        const isLast = atEnd || cut >= end - 1;
        const screenBlocks = blocks.filter((b) => !emitted.has(b) && (isLast || toViewer(b.getBoundingClientRect(), origin).top < cut));
        const md = [];
        const plain = [];
        const figures = [];
        for (const block of screenBlocks) {
          emitted.add(block);
          const text = blockText(block);
          if (text.md) md.push(text.md);
          if (text.plain) plain.push(text.plain);
          for (const img of figureImages(block)) {
            const src = img.currentSrc || img.src;
            const alt = cleanText(img.alt);
            let name = usedFigures.get(src);
            if (!name) {
              const pixels = copyImage(img);
              if (!pixels) continue;
              name = `figure_${String(++figureCount).padStart(4, '0')}.png`;
              usedFigures.set(src, name);
              figures.push({ name, alt, width: img.naturalWidth, height: img.naturalHeight, dataUrl: pixels });
            }
            md.push(`![${alt.replace(/[[\]]/g, '')}](images/${name})`);
            plain.push(alt ? `[Figure: ${alt}]` : '[Figure]');
          }
        }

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
            signature: `sr:${file}:${Math.round(toContent(start))}:${page.width}x${page.height}`,
            counterText: `${label} · ${screen}`,
            textLayer: plain.join('\n\n') || null,
            markdown: md.join('\n\n') || null,
            figures: figures.length ? figures : null
          }
        });
        if (res?.ok && !res.duplicate) state.capturedCount++;
        if (!res?.ok) throw new Error(res?.error || 'page was not saved');
        updateHud(t('hud.section_progress', { section: sectionIndex, screen, count: state.capturedCount }));
        reportStatus();
        if (maxPages > 0 && state.capturedCount >= maxPages) {
          state.lastStatus = 'limit_reached';
          return;
        }
      }

      capturedTo = toContent(cut);
      if (atEnd || cut >= end - 1) break;
      const before = scroller.scrollTop;
      scroller.scrollTop = capturedTo - (area.top - viewTop);
      await sleep(120);
      if (scroller.scrollTop === before) break; // cannot scroll further
    }

    if (state.stopRequested) break;

    // next section
    const next = document.querySelector(NEXT_SELECTOR);
    if (!isVisible(next)) {
      state.lastStatus = 'completed';
      return;
    }
    await sleep(delayMs);
    next.click();
    const deadline = Date.now() + SECTION_TIMEOUT_MS;
    let moved = false;
    while (Date.now() < deadline && !state.stopRequested) {
      await sleep(100);
      const current = findSectionReader()?.frame;
      const k = current ? sectionKey(current) : '';
      if (k && k !== key && current.contentDocument?.readyState !== 'loading') {
        moved = true;
        break;
      }
    }
    if (!moved && !state.stopRequested) {
      state.lastStatus = 'turn_failed';
      return;
    }
  }
  if (state.stopRequested) state.lastStatus = 'stopped';
}
