// End-to-end check of the section-reader (Cambridge GO / Readium) hybrid mode
// in a real Chromium. The fixture mirrors the structure found on Cambridge GO:
// top page -> cross-origin viewer frame -> #reflow-scrolling-container
// (overflow hidden) -> iframe.content-sandbox sized to its section, plus
// #next-page-button that loads the next section and hides on the last one.
//
// Needs Chromium or Chrome for Testing (see content-script-browser.test.mjs).

import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'dist', 'extension');

function findChrome() {
  if (process.env.PAGEMUNCHER_CHROME) return process.env.PAGEMUNCHER_CHROME;
  const cache = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (!fs.existsSync(cache)) return null;
  for (const dir of fs.readdirSync(cache).filter((d) => /^chromium-\d+$/.test(d)).sort().reverse()) {
    const bin = path.join(cache, dir, 'chrome-linux64', 'chrome');
    if (fs.existsSync(bin)) return bin;
  }
  return null;
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function waitFor(fn, timeoutMs, label) {
  const end = Date.now() + timeoutMs;
  let last;
  while (Date.now() < end) {
    try {
      last = await fn();
      if (last) return last;
    } catch (err) {
      last = err;
    }
    await sleep(250);
  }
  throw new Error(`timed out waiting for ${label}: ${last}`);
}

function cdpSession(wsUrl) {
  const ws = new WebSocket(wsUrl);
  let id = 0;
  const pending = new Map();
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    }
  };
  const opened = new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  return {
    opened,
    send(method, params = {}) {
      const msgId = ++id;
      ws.send(JSON.stringify({ id: msgId, method, params }));
      return new Promise((resolve, reject) => pending.set(msgId, { resolve, reject }));
    },
    async evaluate(expression) {
      const res = await this.send('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true });
      if (res.exceptionDetails) throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text);
      return res.result.value;
    },
    close() {
      ws.close();
    }
  };
}

// 24-bit BMP, solid colour with a darker frame.
function bmp(width, height, [r, g, b]) {
  const rowSize = Math.ceil((width * 3) / 4) * 4;
  const size = 54 + rowSize * height;
  const buf = Buffer.alloc(size);
  buf.write('BM', 0);
  buf.writeUInt32LE(size, 2);
  buf.writeUInt32LE(54, 10);
  buf.writeUInt32LE(40, 14);
  buf.writeInt32LE(width, 18);
  buf.writeInt32LE(height, 22);
  buf.writeUInt16LE(1, 26);
  buf.writeUInt16LE(24, 28);
  buf.writeUInt32LE(rowSize * height, 34);
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const edge = x < 3 || y < 3 || x >= width - 3 || y >= height - 3;
      const o = 54 + y * rowSize + x * 3;
      buf[o] = edge ? 0 : b;
      buf[o + 1] = edge ? 0 : g;
      buf[o + 2] = edge ? 0 : r;
    }
  }
  return buf;
}

const PARAGRAPHS = Array.from({ length: 40 }, (_, i) =>
  `Paragraph ${String(i + 1).padStart(2, '0')}: the quick brown fox jumps over the lazy dog while the reader keeps scrolling down the section strip.`);

const SECTIONS = {
  'ch01.xhtml': `<h1>Chapter One</h1>
${PARAGRAPHS.slice(0, 12).map((p) => `<p>${p}</p>`).join('\n')}
<ul><li>First point</li><li>Second <b>bold</b> point</li></ul>
<figure><img src="figure.bmp" alt="Diagram of the water cycle" width="200" height="100"><img src="icon.bmp" alt="icon" width="16" height="16"></figure>
${PARAGRAPHS.slice(12, 28).map((p) => `<p>${p}</p>`).join('\n')}
<table><tr><th>Word</th><th>Meaning</th></tr><tr><td>cloud</td><td>water | vapour</td></tr><tr><td>rain</td><td>falling water</td></tr></table>
${PARAGRAPHS.slice(28).map((p) => `<p>${p}</p>`).join('\n')}`,
  'ch02.xhtml': '<h1>Chapter Two</h1><p>Short section text.</p>',
  'ch03.xhtml': '<h2>Acknowledgements</h2><p>Thanks to everybody.</p>'
};
const ORDER = Object.keys(SECTIONS);

const VIEWER = `<!doctype html><html><head><style>
html,body{margin:0;height:100%;overflow:hidden;font:16px sans-serif}
#bar{height:40px;background:#eee}
#reflow-scrolling-container{position:absolute;top:40px;bottom:0;left:0;right:0;overflow:hidden}
iframe.content-sandbox{border:0;width:100%;display:block}
#next-page-button{position:absolute;right:4px;top:4px}
</style></head><body>
<div id="bar"><button id="next-page-button">Next</button></div>
<div id="reflow-scrolling-container"><iframe class="content-sandbox" src="ch01.xhtml"></iframe></div>
<script>
const order = ${JSON.stringify(ORDER)};
const frame = document.querySelector('iframe.content-sandbox');
const next = document.querySelector('#next-page-button');
const scroller = document.querySelector('#reflow-scrolling-container');
let index = 0;
frame.addEventListener('load', () => {
  frame.style.height = frame.contentDocument.documentElement.scrollHeight + 'px';
  scroller.scrollTop = 0;
  next.style.display = index >= order.length - 1 ? 'none' : '';
  location.hash = 'book/151/' + order[index];
});
next.addEventListener('click', () => {
  if (index >= order.length - 1) return;
  index++;
  setTimeout(() => { frame.src = order[index]; }, 150);
});
</script></body></html>`;

test('section reader: hybrid capture of a Readium-like reader in nested cross-origin frames', { timeout: 180_000 }, async (t) => {
  const chrome = findChrome();
  if (!chrome) return t.skip('no Chromium found (set PAGEMUNCHER_CHROME)');
  if (!fs.existsSync(path.join(OUT, 'content.js'))) return t.skip('run npm run build first');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pagemuncher-sr-'));
  const ext = path.join(tmp, 'extension');
  fs.cpSync(OUT, ext, { recursive: true });
  const manifestPath = path.join(ext, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  // captureVisibleTab needs activeTab (the popup click) or <all_urls>; tests have no click.
  manifest.host_permissions.push('<all_urls>');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const figure = bmp(200, 100, [40, 120, 220]);
  const icon = bmp(16, 16, [220, 40, 40]);
  let port = 0;
  const server = http.createServer((req, res) => {
    const name = req.url.split('?')[0].replace(/^\//, '');
    const send = (type, body) => {
      res.writeHead(200, { 'content-type': type });
      res.end(body);
    };
    if (name === 'top.html') return send('text/html', `<!doctype html><title>Test Book</title><body style="margin:0"><iframe src="http://localhost:${port}/viewer.html" style="border:0;width:100vw;height:100vh"></iframe></body>`);
    if (name === 'viewer.html') return send('text/html', VIEWER);
    if (SECTIONS[name]) return send('text/html', `<!doctype html><html><head><style>body{margin:16px;font:16px/1.5 serif}</style></head><body>${SECTIONS[name]}</body></html>`);
    if (name === 'figure.bmp') return send('image/bmp', figure);
    if (name === 'icon.bmp') return send('image/bmp', icon);
    res.writeHead(404);
    res.end();
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  port = server.address().port;
  const pageUrl = `http://127.0.0.1:${port}/top.html`;

  const browser = spawn(chrome, [
    '--headless=new',
    '--no-sandbox',
    '--no-first-run',
    '--window-size=900,700',
    '--remote-debugging-port=0',
    `--user-data-dir=${path.join(tmp, 'profile')}`,
    `--disable-extensions-except=${ext}`,
    `--load-extension=${ext}`,
    'about:blank'
  ], { stdio: ['ignore', 'ignore', 'pipe'] });

  const sessions = [];
  try {
    let stderr = '';
    browser.stderr.on('data', (d) => { stderr += d; });
    const devtools = await waitFor(() => stderr.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//)?.[1], 20_000, 'DevTools port');
    const base = `http://127.0.0.1:${devtools}`;

    const sw = await waitFor(async () => {
      const targets = await (await fetch(`${base}/json`)).json();
      for (const target of targets.filter((x) => x.type === 'service_worker' && x.url.endsWith('/background.js'))) {
        const session = cdpSession(target.webSocketDebuggerUrl);
        await session.opened;
        const name = await session.evaluate('chrome.runtime.getManifest().short_name').catch(() => null);
        if (name === 'PageMuncher') return session;
        session.close();
      }
      return null;
    }, 30_000, 'PageMuncher service worker');
    sessions.push(sw);

    const pageTarget = (await (await fetch(`${base}/json`)).json()).find((x) => x.type === 'page');
    const page = cdpSession(pageTarget.webSocketDebuggerUrl);
    sessions.push(page);
    await page.opened;
    await page.send('Page.enable');
    await page.send('Page.navigate', { url: pageUrl });
    await waitFor(() => page.evaluate(`document.readyState === 'complete' && location.href`).then((u) => u === pageUrl), 15_000, 'top page');
    await sleep(800);

    // What INJECT_CONTENT_SCRIPT does for section-reader hosts, then the popup's START_CAPTURE.
    const started = await sw.evaluate(`(async () => {
      const [tab] = await chrome.tabs.query({ url: ${JSON.stringify(pageUrl)} });
      await chrome.scripting.executeScript({ target: { tabId: tab.id, allFrames: true }, files: ['content.js'] });
      await new Promise((r) => setTimeout(r, 500));
      const pong = await chrome.tabs.sendMessage(tab.id, { type: 'PING' });
      const res = await chrome.tabs.sendMessage(tab.id, {
        type: 'START_CAPTURE',
        options: { mode: 'section-reader', maxPages: 0, delayMs: 200, quality: 0.9, locale: 'en' }
      });
      return { pong, res, tabId: tab.id };
    })()`);
    assert.equal(started.pong?.sectionReader, true, 'the viewer frame answers PING');
    assert.equal(started.res?.ok, true, 'START_CAPTURE accepted');

    const final = await waitFor(async () => {
      const pong = await sw.evaluate(`chrome.tabs.sendMessage(${started.tabId}, { type: 'PING' })`);
      return pong?.state && !pong.state.running && !['idle', 'running'].includes(pong.state.lastStatus) ? pong.state : null;
    }, 120_000, 'capture to finish');
    assert.equal(final.lastStatus, 'completed', `capture status: ${final.lastStatus}`);

    const pages = await sw.evaluate(`new Promise((resolve, reject) => {
      const open = indexedDB.open('pagemuncher_db');
      open.onerror = () => reject(open.error);
      open.onsuccess = () => {
        const req = open.result.transaction('pages').objectStore('pages').getAll();
        req.onsuccess = () => resolve(req.result
          .sort((a, b) => a.index - b.index)
          .map((p) => ({
            index: p.index, width: p.width, height: p.height, mime: p.mime, size: p.blob?.size || 0,
            counterText: p.counterText, textLayer: p.textLayer, ocrText: p.ocrText, ocrEngine: p.ocrEngine,
            markdown: p.markdown,
            figures: (p.figures || []).map((f) => ({ name: f.name, alt: f.alt, width: f.width, height: f.height, size: f.blob?.size || 0 }))
          })));
        req.onerror = () => reject(req.error);
      };
    })`);

    if (process.env.PM_DUMP) {
      const dump = await sw.evaluate(`new Promise((resolve) => {
        const open = indexedDB.open('pagemuncher_db');
        open.onsuccess = () => {
          const req = open.result.transaction('pages').objectStore('pages').getAll();
          req.onsuccess = async () => {
            const out = [];
            for (const p of req.result.sort((a, b) => a.index - b.index)) {
              const buf = new Uint8Array(await p.blob.arrayBuffer());
              let bin = ''; for (const b of buf) bin += String.fromCharCode(b);
              out.push({ name: p.filename, mime: p.mime, b64: btoa(bin) });
            }
            resolve(out);
          };
        };
      })`);
      fs.mkdirSync(process.env.PM_DUMP, { recursive: true });
      for (const d of dump) fs.writeFileSync(path.join(process.env.PM_DUMP, d.name), Buffer.from(d.b64, 'base64'));
      fs.writeFileSync(path.join(process.env.PM_DUMP, 'pages.json'), JSON.stringify(pages, null, 1));
    }

    const chapterOne = pages.filter((p) => /^Chapter One · /.test(p.counterText));
    assert.ok(chapterOne.length >= 3, `chapter one is split into screens (got ${chapterOne.length})`);
    assert.ok(pages.some((p) => /^Chapter Two · 1$/.test(p.counterText)), 'chapter two captured');
    assert.ok(pages.some((p) => /^Acknowledgements · 1$/.test(p.counterText)), 'last section captured');

    for (const p of pages) {
      assert.ok(p.size > 1000 && p.width > 300 && p.height > 8, `screenshot stored for ${p.counterText}`);
      assert.ok(p.height <= 700 * 2, `screen fits the viewport: ${p.counterText}`);
      assert.equal(p.ocrEngine, 'text-layer', 'DOM text replaces OCR');
    }

    // Every paragraph exactly once, in order: no lost or repeated text at screen cuts.
    const allText = pages.map((p) => p.textLayer || '').join('\n');
    let last = -1;
    for (const para of PARAGRAPHS) {
      const count = allText.split(para).length - 1;
      assert.equal(count, 1, `"${para.slice(0, 13)}" appears once (got ${count})`);
      const at = allText.indexOf(para);
      assert.ok(at > last, `"${para.slice(0, 13)}" is in order`);
      last = at;
    }

    const md = pages.map((p) => p.markdown || '').join('\n\n');
    assert.match(md, /^# Chapter One$/m);
    assert.match(md, /^## Acknowledgements$/m);
    assert.match(md, /^- Second \*\*bold\*\* point$/m);
    assert.match(md, /^\| Word \| Meaning \|$/m);
    assert.match(md, /^\| cloud \| water \\\| vapour \|$/m);
    assert.match(md, /!\[Diagram of the water cycle\]\(images\/figure_0001\.png\)/);
    assert.match(allText, /\[Figure: Diagram of the water cycle\]/);

    const figures = pages.flatMap((p) => p.figures);
    assert.equal(figures.length, 1, 'one figure; the 16 px icon is skipped');
    assert.deepEqual([figures[0].width, figures[0].height], [200, 100]);
    assert.ok(figures[0].size > 500, 'figure pixels stored');
  } finally {
    for (const s of sessions) s.close();
    const exited = new Promise((r) => browser.once('exit', r));
    browser.kill('SIGKILL');
    await Promise.race([exited, sleep(5000)]);
    server.close();
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
