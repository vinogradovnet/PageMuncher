// Popup controller: inspects active tab, starts/stops automated capture, and opens OCR Studio.

import { initI18n, setLocale, t, getLocale } from '../shared/i18n.js';
import { getAppVersion } from '../shared/version.js';

const els = {
  statusDot: document.getElementById('statusDot'),
  statusTitle: document.getElementById('statusTitle'),
  statusMeta: document.getElementById('statusMeta'),
  uiLanguage: document.getElementById('uiLanguage'),
  maxPages: document.getElementById('maxPages'),
  delayMs: document.getElementById('delayMs'),
  delayVal: document.getElementById('delayVal'),
  qualityMode: document.getElementById('qualityMode'),
  direction: document.getElementById('direction'),
  splitSpreads: document.getElementById('splitSpreads'),
  universalBox: document.getElementById('universalBox'),
  turnKey: document.getElementById('turnKey'),
  nextSelector: document.getElementById('nextSelector'),
  btnCapture: document.getElementById('btnCapture'),
  btnStudio: document.getElementById('btnStudio'),
  liveBox: document.getElementById('liveBox'),
  liveText: document.getElementById('liveText'),
  booksList: document.getElementById('booksList'),
  btnClearAll: document.getElementById('btnClearAll')
};

let currentTab = null;
let isKindle = false;
let isSectionHost = false;
// Section readers (Cambridge GO): the book sits in cross-origin nested frames,
// which activeTab does not cover, so these origins are requested on click.
const SECTION_READER_ORIGINS = ['https://*.cambridge.org/*'];
const SECTION_READER_HOST = /(^|\.)cambridge\.org$/i;
let currentBookId = null;
let isRunning = false;
let pollTimer = null;

const QUALITY_MAP = {
  balanced: { quality: 0.88, lossless: false },
  high: { quality: 0.94, lossless: false },
  lossless: { quality: 1, lossless: true }
};

const isCapturableUrl = (url) => /^https?:\/\//i.test(url || '');

async function pingTab(tabId) {
  try {
    return await chrome.tabs.sendMessage(tabId, { type: 'PING' });
  } catch {
    return null;
  }
}

async function savePrefs() {
  await chrome.storage.local.set({
    capturePrefs: {
      maxPages: Number(els.maxPages.value) || 0,
      delayMs: Number(els.delayMs.value) || 900,
      qualityMode: els.qualityMode.value,
      direction: els.direction.value,
      splitSpreads: els.splitSpreads.checked,
      turnKey: els.turnKey.value,
      nextSelector: els.nextSelector.value
    }
  });
}

async function loadPrefs() {
  const { capturePrefs } = await chrome.storage.local.get('capturePrefs');
  if (!capturePrefs) return;
  els.maxPages.value = capturePrefs.maxPages ?? 0;
  els.delayMs.value = capturePrefs.delayMs ?? 900;
  els.delayVal.textContent = els.delayMs.value;
  els.qualityMode.value = capturePrefs.qualityMode || 'high';
  els.direction.value = capturePrefs.direction || 'ltr';
  els.splitSpreads.checked = capturePrefs.splitSpreads !== false;
  els.turnKey.value = capturePrefs.turnKey || 'ArrowRight';
  els.nextSelector.value = capturePrefs.nextSelector || '';
}

function updateRunButton(running) {
  isRunning = running;
  if (running) {
    els.btnCapture.textContent = t('popup.stop');
    els.btnCapture.className = 'btn btn-danger';
  } else {
    els.btnCapture.textContent = isKindle
      ? t('popup.startKindle')
      : t('popup.startUniversal');
    els.btnCapture.className = 'btn btn-primary';
  }
}

async function refreshBooks() {
  const res = await chrome.runtime.sendMessage({ type: 'LIST_BOOKS' });
  const books = res?.books || [];
  if (!books.length) {
    els.booksList.innerHTML = `<div class="empty">${t('popup.noBooks')}</div>`;
    return;
  }

  els.booksList.innerHTML = '';
  for (const book of books) {
    const item = document.createElement('div');
    item.className = 'book-item';
    const title = document.createElement('div');
    title.className = 'book-title';
    title.textContent = book.title || book.id;

    const stats = document.createElement('div');
    stats.className = 'book-stats';
    stats.textContent = t('popup.bookStats', { count: book.pageCount, ocr: book.ocrDone });

    item.append(title, stats);
    item.addEventListener('click', () => chrome.runtime.sendMessage({ type: 'OPEN_STUDIO', bookId: book.id }));
    els.booksList.appendChild(item);
  }
}

async function refreshTabState() {
  const [tab] = await chrome.tabs.query({ active: true, currentWindow: true });
  currentTab = tab || null;

  if (!currentTab || !isCapturableUrl(currentTab.url)) {
    els.statusDot.className = 'dot warn';
    els.statusTitle.textContent = t('popup.openReader');
    els.statusMeta.textContent = t('popup.orStudio');
    els.btnCapture.disabled = true;
    return;
  }
  els.btnCapture.disabled = false;

  const host = new URL(currentTab.url).hostname;
  isKindle = /^read\.amazon\./i.test(host);
  isSectionHost = SECTION_READER_HOST.test(host);

  const pong = await pingTab(currentTab.id);
  if (pong?.ok) {
    currentBookId = pong.bookId;
    els.statusDot.className = isKindle ? 'dot kindle' : 'dot universal';
    els.statusTitle.textContent = isKindle
      ? t('popup.kindleDetected')
      : pong.sectionReader ? t('popup.sectionReaderDetected') : t('popup.webPage', { host });
    const counterPart = pong.counter?.raw ? ` · ${pong.counter.raw}` : '';
    els.statusMeta.textContent = `${pong.bookTitle || host}${counterPart}`;
    if (pong.state?.running) {
      els.liveBox.classList.remove('hidden');
      els.liveText.textContent = t('popup.capturing', {
        count: pong.state.capturedCount,
        strategy: pong.state.strategy || ''
      });
      updateRunButton(true);
    } else {
      updateRunButton(false);
    }
  } else {
    els.statusDot.className = isKindle ? 'dot kindle' : 'dot universal';
    els.statusTitle.textContent = isKindle ? t('popup.kindleReady') : t('popup.universal', { host });
    els.statusMeta.textContent = currentTab.title || host;
    if (!isKindle) els.universalBox.open = true;
    updateRunButton(false);
  }
}

els.delayMs.addEventListener('input', () => {
  els.delayVal.textContent = els.delayMs.value;
});

for (const input of [els.maxPages, els.delayMs, els.qualityMode, els.direction, els.splitSpreads, els.turnKey, els.nextSelector]) {
  input.addEventListener('change', savePrefs);
}

els.uiLanguage.addEventListener('change', async () => {
  await setLocale(els.uiLanguage.value);
  updateRunButton(isRunning);
  await refreshTabState();
  await refreshBooks();
});

els.btnCapture.addEventListener('click', async () => {
  if (!currentTab) return;

  if (isRunning) {
    await chrome.tabs.sendMessage(currentTab.id, { type: 'STOP_CAPTURE', locale: getLocale() }).catch(() => {});
    updateRunButton(false);
    els.liveText.textContent = t('popup.stopping');
    return;
  }

  // Must run before the first await: permission prompts need the click gesture.
  const sectionAccess = isSectionHost
    ? chrome.permissions.request({ origins: SECTION_READER_ORIGINS }).catch(() => false)
    : Promise.resolve(true);
  if (isSectionHost && !(await sectionAccess)) {
    els.liveBox.classList.remove('hidden');
    els.liveText.textContent = t('popup.sectionReaderPermission');
    return;
  }

  await savePrefs();
  let pong = await pingTab(currentTab.id);
  if (!pong?.ok || (isSectionHost && !pong.sectionReader)) {
    const inj = await chrome.runtime.sendMessage({
      type: 'INJECT_CONTENT_SCRIPT',
      tabId: currentTab.id,
      locale: getLocale(),
      allFrames: isSectionHost
    });
    if (!inj?.ok) {
      els.liveBox.classList.remove('hidden');
      els.liveText.textContent = t('popup.tabError', { error: inj?.error || '' });
      return;
    }
    pong = await pingTab(currentTab.id);
  }
  if (isSectionHost && !pong?.sectionReader) {
    els.liveBox.classList.remove('hidden');
    els.liveText.textContent = t('popup.sectionReaderMissing');
    return;
  }

  const q = QUALITY_MAP[els.qualityMode.value] || QUALITY_MAP.high;
  await chrome.tabs.sendMessage(currentTab.id, {
    type: 'START_CAPTURE',
    locale: getLocale(),
    options: {
      mode: isKindle ? 'kindle' : pong?.sectionReader ? 'section-reader' : 'universal',
      maxPages: Number(els.maxPages.value) || 0,
      delayMs: Number(els.delayMs.value) || 900,
      jitterMs: 250,
      quality: q.quality,
      lossless: q.lossless,
      direction: els.direction.value,
      splitSpreads: els.splitSpreads.checked,
      turnKey: els.turnKey.value,
      nextSelector: els.nextSelector.value.trim()
    }
  });
  updateRunButton(true);
  els.liveBox.classList.remove('hidden');
  els.liveText.textContent = t('popup.started');
});

els.btnStudio.addEventListener('click', () => {
  chrome.runtime.sendMessage({ type: 'OPEN_STUDIO', bookId: currentBookId });
});

els.btnClearAll.addEventListener('click', async () => {
  if (!confirm(t('popup.deleteAllConfirm'))) return;
  await chrome.runtime.sendMessage({ type: 'DELETE_ALL_BOOKS' });
  await refreshBooks();
});

async function init() {
  await initI18n();
  const versionEl = document.getElementById('appVersion');
  if (versionEl) versionEl.textContent = `v${getAppVersion()}`;
  await loadPrefs();
  await refreshTabState();
  await refreshBooks();

  pollTimer = setInterval(async () => {
    if (!currentTab) return;
    const pong = await pingTab(currentTab.id);
    if (pong?.state) {
      if (pong.state.running) {
        els.liveBox.classList.remove('hidden');
        const cText = pong.state.counter?.raw ? ` · ${pong.state.counter.raw}` : '';
        els.liveText.textContent = t('popup.captured', { count: pong.state.capturedCount, counter: cText });
        updateRunButton(true);
      } else if (isRunning) {
        updateRunButton(false);
        els.liveText.textContent = t('popup.finished', {
          count: pong.state.capturedCount,
          status: t(`status.${pong.state.lastStatus}`)
        });
        await refreshBooks();
      }
    }
  }, 1200);
}

window.addEventListener('unload', () => {
  if (pollTimer) clearInterval(pollTimer);
});

init();
