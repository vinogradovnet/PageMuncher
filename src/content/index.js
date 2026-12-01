// Content script entry point: runs automated capture loop on Kindle Cloud Reader or any web reader.

import {
  isKindleHost,
  getBookId,
  getBookTitle,
  readerPosition,
  pageCandidates,
  extractAccessibleTextLayer
} from './dom.js';
import { createTurnProber } from './turning.js';
import { inspectViews, renderRegion, fingerprintDataUrl, signatureForDataUrl } from './capture.js';

import { initI18n, t } from '../shared/i18n.js';

if (!window.__PAGEMUNCHER_LOADED__) {
  window.__PAGEMUNCHER_LOADED__ = true;

  const state = {
    running: false,
    stopRequested: false,
    bookId: null,
    bookTitle: null,
    capturedCount: 0,
    skippedDuplicates: 0,
    maxPages: 0,
    lastStatus: 'idle',
    strategy: null,
    counter: null
  };

  let overlayEl = null;

  const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

  function ensureOverlay() {
    if (overlayEl && overlayEl.isConnected) return overlayEl;
    const el = document.createElement('div');
    el.id = 'pagemuncher-hud';
    el.style.cssText = [
      'position:fixed',
      'bottom:16px',
      'right:16px',
      'z-index:2147483647',
      'background:rgba(17,24,39,0.94)',
      'color:#f9fafb',
      'font:500 13px/1.4 -apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,sans-serif',
      'padding:10px 14px',
      'border-radius:10px',
      'box-shadow:0 8px 24px rgba(0,0,0,0.35)',
      'display:flex',
      'align-items:center',
      'gap:10px',
      'border:1px solid rgba(255,255,255,0.14)'
    ].join(';');

    const label = document.createElement('span');
    label.id = 'pagemuncher-hud-text';
    label.textContent = t('hud.ready');

    const stopBtn = document.createElement('button');
    stopBtn.textContent = t('hud.stop');
    stopBtn.style.cssText = [
      'background:#ef4444',
      'color:#fff',
      'border:none',
      'border-radius:6px',
      'padding:4px 10px',
      'font-size:12px',
      'font-weight:600',
      'cursor:pointer'
    ].join(';');
    stopBtn.addEventListener('click', () => {
      state.stopRequested = true;
      updateHud(t('hud.stopping'));
    });

    el.append(label, stopBtn);
    document.documentElement.appendChild(el);
    overlayEl = el;
    return el;
  }

  function updateHud(text) {
    const el = ensureOverlay();
    const label = el.querySelector('#pagemuncher-hud-text');
    if (label) label.textContent = text;
  }

  function removeHud() {
    if (overlayEl) {
      overlayEl.remove();
      overlayEl = null;
    }
  }

  function reportStatus() {
    chrome.runtime.sendMessage({
      type: 'CAPTURE_PROGRESS',
      state: { ...state }
    }).catch(() => {});
  }

  async function captureKindleFrame(options) {
    const candidates = pageCandidates();
    if (!candidates.length) return { views: [], textLayer: null };

    const views = [];
    for (const candidate of candidates) {
      const inspected = await inspectViews(candidate.element, options.splitSpreads);
      for (const view of inspected) {
        views.push({ element: candidate.element, ...view });
      }
    }
    const textLayer = extractAccessibleTextLayer();
    return { views, textLayer };
  }

  async function captureUniversalFrame() {
    // Hide HUD during tab screenshot so it never appears in the captured image
    if (overlayEl) overlayEl.style.display = 'none';
    await sleep(60);
    const res = await chrome.runtime.sendMessage({ type: 'CAPTURE_VISIBLE_TAB' });
    if (overlayEl) overlayEl.style.display = 'flex';
    if (!res?.ok || !res.dataUrl) {
      throw new Error(res?.error || 'captureVisibleTab failed');
    }
    const meta = await signatureForDataUrl(res.dataUrl);
    return {
      dataUrl: res.dataUrl,
      mime: 'image/png',
      width: meta.width,
      height: meta.height,
      signature: meta.signature
    };
  }

  async function runCaptureLoop(options) {
    if (state.running) return;
    await initI18n(options.locale);
    state.running = true;
    state.stopRequested = false;
    state.bookId = getBookId();
    state.bookTitle = options.customTitle || getBookTitle();
    state.capturedCount = 0;
    state.skippedDuplicates = 0;
    state.maxPages = Number(options.maxPages) || 0;
    state.lastStatus = 'running';

    const mode = options.mode || (isKindleHost() ? 'kindle' : 'universal');
    const delayMs = Math.max(250, Number(options.delayMs) || 900);
    const jitterMs = Math.max(0, Number(options.jitterMs) || 250);
    const quality = Number(options.quality) || 0.92;
    const lossless = Boolean(options.lossless);
    const splitSpreads = options.splitSpreads !== false;

    const initRes = await chrome.runtime.sendMessage({
      type: 'CAPTURE_START_BOOK',
      book: {
        id: state.bookId,
        title: state.bookTitle,
        source: mode
      }
    });

    const prober = createTurnProber(initRes?.book?.turnStrategy || null, {
      direction: options.direction || 'ltr',
      turnKey: options.turnKey || null,
      nextSelector: options.nextSelector || ''
    });

    const seenInRun = new Set();
    let lastFrameKey = '';
    let stalledCount = 0;
    const settledStallLimit = Math.max(2, Number(options.stallLimit) || 3);

    updateHud(t('hud.starting', { title: state.bookTitle }));
    reportStatus();

    try {
      while (!state.stopRequested) {
        const counter = mode === 'kindle' ? readerPosition() : null;
        state.counter = counter;

        let frameKey = '';
        let savedThisStep = 0;

        if (mode === 'kindle') {
          const { views, textLayer } = await captureKindleFrame({ splitSpreads });
          if (!views.length) {
            // Fallback to universal capture if DOM has no .kg-full-page-img
            const snap = await captureUniversalFrame();
            frameKey = snap.signature;
            if (!seenInRun.has(snap.signature)) {
              seenInRun.add(snap.signature);
              const res = await chrome.runtime.sendMessage({
                type: 'PAGE_CAPTURED',
                bookId: state.bookId,
                page: {
                  dataUrl: snap.dataUrl,
                  mime: snap.mime,
                  width: snap.width,
                  height: snap.height,
                  signature: snap.signature,
                  counterText: counter?.raw || null,
                  totalEstimate: counter?.total || null,
                  textLayer
                }
              });
              if (res?.duplicate) state.skippedDuplicates += 1;
              else if (res?.ok) {
                state.capturedCount += 1;
                savedThisStep += 1;
              }
            }
          } else {
            const sigs = [];
            for (const view of views) {
              let sig = view.signature;
              let rendered = null;
              if (!sig) {
                rendered = renderRegion(view.element, view.region, quality, lossless);
                if (!rendered) continue;
                sig = fingerprintDataUrl(rendered.dataUrl, rendered.width, rendered.height);
              }
              sigs.push(sig);
              if (seenInRun.has(sig)) continue;
              seenInRun.add(sig);

              // Check DB before encoding if we already have signature
              if (!rendered) {
                const exists = await chrome.runtime.sendMessage({
                  type: 'CHECK_SIGNATURE',
                  bookId: state.bookId,
                  signature: sig
                });
                if (exists?.exists) {
                  state.skippedDuplicates += 1;
                  continue;
                }
                rendered = renderRegion(view.element, view.region, quality, lossless);
                if (!rendered) continue;
              }

              const res = await chrome.runtime.sendMessage({
                type: 'PAGE_CAPTURED',
                bookId: state.bookId,
                page: {
                  dataUrl: rendered.dataUrl,
                  mime: rendered.mime,
                  width: rendered.width,
                  height: rendered.height,
                  signature: sig,
                  counterText: counter?.raw || null,
                  totalEstimate: counter?.total || null,
                  textLayer: views.length === 1 ? textLayer : null
                }
              });
              if (res?.duplicate) state.skippedDuplicates += 1;
              else if (res?.ok) {
                state.capturedCount += 1;
                savedThisStep += 1;
              }
            }
            frameKey = sigs.join('|');
          }
        } else {
          const snap = await captureUniversalFrame();
          frameKey = snap.signature;
          if (!seenInRun.has(snap.signature)) {
            seenInRun.add(snap.signature);
            const res = await chrome.runtime.sendMessage({
              type: 'PAGE_CAPTURED',
              bookId: state.bookId,
              page: {
                dataUrl: snap.dataUrl,
                mime: snap.mime,
                width: snap.width,
                height: snap.height,
                signature: snap.signature
              }
            });
            if (res?.duplicate) state.skippedDuplicates += 1;
            else if (res?.ok) {
              state.capturedCount += 1;
              savedThisStep += 1;
            }
          }
        }

        const moved = frameKey && frameKey !== lastFrameKey;
        if (moved) {
          lastFrameKey = frameKey;
          stalledCount = 0;
          const settled = prober.settle();
          if (settled) {
            state.strategy = settled;
            chrome.runtime.sendMessage({
              type: 'SAVE_TURN_STRATEGY',
              bookId: state.bookId,
              turnStrategy: settled
            }).catch(() => {});
          }
        } else {
          stalledCount += 1;
        }

        const progressText = counter
          ? t('hud.counter', { count: state.capturedCount, counter: counter.raw })
          : t('hud.pages', { count: state.capturedCount });
        updateHud(progressText);
        reportStatus();

        // Stop if maxPages reached
        if (state.maxPages > 0 && state.capturedCount >= state.maxPages) {
          state.lastStatus = 'limit_reached';
          break;
        }

        // Stop if at the last page according to counter and stalled at least once
        if (counter && counter.total > 0 && counter.value >= counter.total && stalledCount >= 1) {
          state.lastStatus = 'completed';
          break;
        }

        // Stop if reader no longer advances
        if (stalledCount >= prober.stallBudget(settledStallLimit)) {
          state.lastStatus = 'completed';
          break;
        }

        // Turn the page
        const strat = prober.turn();
        if (!strat) {
          state.lastStatus = 'turn_failed';
          break;
        }
        state.strategy = strat;

        // Wait for page turn + jitter
        const waitTime = delayMs + Math.floor(Math.random() * jitterMs);
        await sleep(waitTime);

        // Extra settle poll in Kindle mode if image hasn't changed yet
        if (mode === 'kindle' && !state.stopRequested) {
          for (let poll = 0; poll < 6; poll++) {
            const cands = pageCandidates();
            if (cands.length) {
              const check = await inspectViews(cands[0].element, splitSpreads);
              const sig = check.map((v) => v.signature).join('|');
              if (sig && sig !== lastFrameKey) break;
            }
            await sleep(200);
          }
        }
      }

      if (state.stopRequested) {
        state.lastStatus = 'stopped';
      }
    } catch (err) {
      state.lastStatus = `error: ${err.message || err}`;
    } finally {
      state.running = false;
      reportStatus();
      chrome.runtime.sendMessage({
        type: 'CAPTURE_FINISHED',
        state: { ...state }
      }).catch(() => {});
      updateHud(t('hud.done', { count: state.capturedCount, status: t(`status.${state.lastStatus}`) }));
      setTimeout(removeHud, 4500);
    }
  }

  chrome.runtime.onMessage.addListener((msg, _sender, sendResponse) => {
    if (msg.type === 'PING') {
      sendResponse({
        ok: true,
        isKindle: isKindleHost(),
        bookId: getBookId(),
        bookTitle: getBookTitle(),
        counter: isKindleHost() ? readerPosition() : null,
        state: { ...state }
      });
      return false;
    }

    if (msg.type === 'START_CAPTURE') {
      runCaptureLoop(msg.options || {});
      sendResponse({ ok: true });
      return false;
    }

    if (msg.type === 'STOP_CAPTURE') {
      state.stopRequested = true;
      sendResponse({ ok: true });
      return false;
    }

    return false;
  });
}
