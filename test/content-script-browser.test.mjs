// End-to-end check of the built content script in a real Chromium.
// Regression: v1.1.8 and earlier fetched chrome-extension://<id>/locales/*.json
// from the content script; web pages cannot load extension files that are not
// web-accessible, so Chrome returned chrome-extension://invalid/ and the capture
// loop died with "TypeError: Failed to fetch" before it started.
//
// Needs Chromium or Chrome for Testing (branded Chrome ignores --load-extension).
// Set PAGEMUNCHER_CHROME=/path/to/chrome, or the Playwright Chromium cache is used.
// Skipped when no browser or no build (npm run build) is available.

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
  const events = [];
  ws.onmessage = (e) => {
    const msg = JSON.parse(e.data);
    if (msg.id && pending.has(msg.id)) {
      const { resolve, reject } = pending.get(msg.id);
      pending.delete(msg.id);
      if (msg.error) reject(new Error(msg.error.message));
      else resolve(msg.result);
    } else if (msg.method) {
      events.push(msg);
    }
  };
  const opened = new Promise((resolve, reject) => {
    ws.onopen = resolve;
    ws.onerror = reject;
  });
  return {
    events,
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

test('content script starts a capture on a web page without fetching extension files', { timeout: 90_000 }, async (t) => {
  const chrome = findChrome();
  if (!chrome) return t.skip('no Chromium found (set PAGEMUNCHER_CHROME)');
  if (!fs.existsSync(path.join(OUT, 'content.js'))) return t.skip('run npm run build first');

  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'pagemuncher-e2e-'));
  const ext = path.join(tmp, 'extension');
  fs.cpSync(OUT, ext, { recursive: true });
  const manifestPath = path.join(ext, 'manifest.json');
  const manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf8'));
  // Let the test page play the role of read.amazon.com.
  manifest.host_permissions.push('http://127.0.0.1/*');
  manifest.content_scripts[0].matches.push('http://127.0.0.1/*');
  fs.writeFileSync(manifestPath, JSON.stringify(manifest, null, 2));

  const server = http.createServer((_req, res) => {
    res.writeHead(200, { 'content-type': 'text/html; charset=utf-8' });
    res.end('<!doctype html><title>PageMuncher e2e</title><body><p>page</p></body>');
  });
  await new Promise((r) => server.listen(0, '127.0.0.1', r));
  const pageUrl = `http://127.0.0.1:${server.address().port}/book`;

  const browser = spawn(chrome, [
    '--headless=new',
    '--no-sandbox',
    '--no-first-run',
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
    const port = await waitFor(() => stderr.match(/DevTools listening on ws:\/\/127\.0\.0\.1:(\d+)\//)?.[1], 20_000, 'DevTools port');
    const base = `http://127.0.0.1:${port}`;

    // Chromium also runs built-in component extensions; pick ours by its manifest.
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
    const pageTarget = (await (await fetch(`${base}/json`)).json()).find((x) => x.type === 'page');

    const page = cdpSession(pageTarget.webSocketDebuggerUrl);
    sessions.push(page, sw);
    await page.opened;
    await page.send('Runtime.enable');
    await page.send('Log.enable');
    await page.send('Page.enable');
    await page.send('Page.navigate', { url: pageUrl });

    await waitFor(
      () => page.evaluate(`document.readyState === 'complete' && location.href`).then((u) => u === pageUrl),
      15_000,
      'test page load'
    );

    // Same message the popup sends; retry until the content script is listening.
    await waitFor(() => sw.evaluate(`(async () => {
      // No "tabs" permission: tab URLs may be hidden, so message every tab.
      const tabs = await chrome.tabs.query({});
      const results = await Promise.all(tabs.map((tab) => chrome.tabs.sendMessage(tab.id, {
        type: 'START_CAPTURE',
        options: { mode: 'universal', maxPages: 1, delayMs: 250, jitterMs: 0, locale: 'deu' }
      }).catch(() => null)));
      return results.some((res) => res && res.ok);
    })()`), 15_000, 'START_CAPTURE accepted');

    const hud = await waitFor(
      () => page.evaluate(`document.querySelector('#pagemuncher-hud-text')?.textContent || ''`),
      15_000,
      'capture HUD'
    );
    // German strings come from the bundle: the HUD is translated, not a raw key.
    assert.match(hud, /^PageMuncher/);
    assert.doesNotMatch(hud, /hud\./);

    await sleep(1000);
    const failures = page.events
      .filter((e) => e.method === 'Log.entryAdded' || e.method === 'Runtime.exceptionThrown')
      .map((e) => e.params.entry ? `${e.params.entry.url || ''} ${e.params.entry.text}` : e.params.exceptionDetails.exception?.description || '')
      .filter((s) => /chrome-extension:|Failed to fetch|loadLocale/.test(s));
    assert.deepEqual(failures, [], 'content script must not fetch extension files');
  } finally {
    for (const s of sessions) s.close();
    const exited = new Promise((r) => browser.once('exit', r));
    browser.kill('SIGKILL');
    await Promise.race([exited, sleep(5000)]);
    server.close();
    fs.rmSync(tmp, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 });
  }
});
