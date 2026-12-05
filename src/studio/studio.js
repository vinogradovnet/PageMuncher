// PageMuncher Studio: local-first OCR workspace (parallel Tesseract.js workers, EPUB/ZIP/Image import,
// Damage Detector, optional BYOK Vision AI second-pass, and TXT/MD/Searchable PDF/ZIP export).

import { createWorker, createScheduler, OEM } from 'tesseract.js';
import { initI18n, setLocale, toBcp47, t } from '../shared/i18n.js';
import JSZip from 'jszip';
import {
  listBooks,
  getBook,
  upsertBook,
  getPages,
  addPage,
  updatePageOcr,
  deletePage,
  deleteBook,
  deleteAllBooks,
  blobToDataUrl,
  getSetting,
  setSetting
} from '../shared/db.js';
import { cleanOcrText, analyzePageDamage } from '../shared/text-clean.js';
import { assetUrl } from '../shared/runtime.js';
import { getAppVersion } from '../shared/version.js';
import { extractEpub } from '../shared/epub.js';
import { DEFAULT_VISION_CONFIG, VISION_PRESETS, visionReReadPage } from '../shared/vision-ocr.js';
import {
  buildPlainText,
  buildMarkdown,
  buildSearchablePdf,
  buildPagesZip,
  sanitizeFilename
} from '../shared/pdf-export.js';

const OFFLINE_LANGS = new Set(['eng', 'rus']);

const els = {
  uiLanguage: document.getElementById('uiLanguage'),
  dropZone: document.getElementById('dropZone'),
  fileInput: document.getElementById('fileInput'),
  btnPickFiles: document.getElementById('btnPickFiles'),
  epubMode: document.getElementById('epubMode'),
  uploadStatus: document.getElementById('uploadStatus'),
  bookList: document.getElementById('bookList'),
  btnRefreshBooks: document.getElementById('btnRefreshBooks'),
  btnDeleteAll: document.getElementById('btnDeleteAll'),
  emptyState: document.getElementById('emptyState'),
  workspace: document.getElementById('workspace'),
  bookTitleInput: document.getElementById('bookTitleInput'),
  bookMeta: document.getElementById('bookMeta'),
  btnDeleteBook: document.getElementById('btnDeleteBook'),
  ocrLang: document.getElementById('ocrLang'),
  workerCount: document.getElementById('workerCount'),
  optDehyphen: document.getElementById('optDehyphen'),
  optStripChrome: document.getElementById('optStripChrome'),
  optUnwrap: document.getElementById('optUnwrap'),
  btnRunOcr: document.getElementById('btnRunOcr'),
  btnReRunAll: document.getElementById('btnReRunAll'),
  btnStopOcr: document.getElementById('btnStopOcr'),
  ocrProgressWrap: document.getElementById('ocrProgressWrap'),
  ocrProgressFill: document.getElementById('ocrProgressFill'),
  ocrProgressText: document.getElementById('ocrProgressText'),
  visionPreset: document.getElementById('visionPreset'),
  visionEndpoint: document.getElementById('visionEndpoint'),
  visionModel: document.getElementById('visionModel'),
  visionApiKey: document.getElementById('visionApiKey'),
  visionThreshold: document.getElementById('visionThreshold'),
  visionHybrid: document.getElementById('visionHybrid'),
  btnSaveVision: document.getElementById('btnSaveVision'),
  btnVisionFlagged: document.getElementById('btnVisionFlagged'),
  flaggedCount: document.getElementById('flaggedCount'),
  btnCopyText: document.getElementById('btnCopyText'),
  btnExportTxt: document.getElementById('btnExportTxt'),
  btnExportMd: document.getElementById('btnExportMd'),
  pdfPageSize: document.getElementById('pdfPageSize'),
  btnExportPdf: document.getElementById('btnExportPdf'),
  btnExportZip: document.getElementById('btnExportZip'),
  textStats: document.getElementById('textStats'),
  tabPagesCount: document.getElementById('tabPagesCount'),
  filterFlaggedOnly: document.getElementById('filterFlaggedOnly'),
  viewPages: document.getElementById('viewPages'),
  viewText: document.getElementById('viewText'),
  optPageHeaders: document.getElementById('optPageHeaders'),
  copyToast: document.getElementById('copyToast'),
  combinedText: document.getElementById('combinedText'),
  pageModal: document.getElementById('pageModal'),
  modalTitle: document.getElementById('modalTitle'),
  modalImg: document.getElementById('modalImg'),
  modalMeta: document.getElementById('modalMeta'),
  modalTextarea: document.getElementById('modalTextarea'),
  btnModalOcr: document.getElementById('btnModalOcr'),
  btnModalVision: document.getElementById('btnModalVision'),
  btnModalSave: document.getElementById('btnModalSave'),
  btnModalClose: document.getElementById('btnModalClose')
};

let books = [];
let activeBookId = null;
let activeBook = null;
let activePages = [];
let activeTab = 'pages';
let activeModalPage = null;
let objectUrls = [];
let ocrAbort = false;
let ocrBusy = false;
let cachedFontBytes = null;

function revokeObjectUrls() {
  for (const url of objectUrls) URL.revokeObjectURL(url);
  objectUrls = [];
}

function showToast(msg) {
  els.copyToast.textContent = msg;
  setTimeout(() => {
    if (els.copyToast.textContent === msg) els.copyToast.textContent = '';
  }, 3000);
}

function triggerDownload(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 10000);
}

function getCleanOpts() {
  return {
    dehyphenate: els.optDehyphen.checked,
    stripChrome: els.optStripChrome.checked,
    unwrapLines: els.optUnwrap.checked
  };
}

function getVisionConfigFromUI() {
  return {
    enabled: Boolean(els.visionEndpoint.value.trim() && els.visionModel.value.trim()),
    endpoint: els.visionEndpoint.value.trim(),
    model: els.visionModel.value.trim(),
    apiKey: els.visionApiKey.value.trim(),
    hybridMode: els.visionHybrid.checked,
    confidenceThreshold: Number(els.visionThreshold.value) || 78
  };
}

function extractWordsFromTesseract(data) {
  const words = [];
  for (const block of data.blocks || []) {
    for (const para of block.paragraphs || []) {
      for (const line of para.lines || []) {
        for (const word of line.words || []) {
          if (word.text && word.bbox) {
            words.push({
              text: word.text,
              confidence: word.confidence,
              bbox: word.bbox
            });
          }
        }
      }
    }
  }
  return words;
}

function resolveLangPath(langStr) {
  const langs = langStr.split('+').map((s) => s.trim()).filter(Boolean);
  const allOffline = langs.every((l) => OFFLINE_LANGS.has(l));
  return allOffline
    ? assetUrl('vendor/tesseract/lang')
    : undefined;
}

async function createLocalWorker(langStr) {
  const langPath = resolveLangPath(langStr);
  const opts = {
    workerPath: assetUrl('vendor/tesseract/worker.min.js'),
    corePath: assetUrl('vendor/tesseract'),
    workerBlobURL: false,
    // Bundled eng/rus models ship uncompressed (Edge rejects nested .gz);
    // jsDelivr only hosts .traineddata.gz for on-demand languages.
    gzip: !langPath
  };
  if (langPath) opts.langPath = langPath;
  return createWorker(langStr, OEM.LSTM_ONLY, opts);
}

function setProgress(visible, done = 0, total = 1, text = '') {
  els.ocrProgressWrap.classList.toggle('hidden', !visible);
  const pct = total > 0 ? Math.min(100, Math.round((done / total) * 100)) : 0;
  els.ocrProgressFill.style.width = `${pct}%`;
  els.ocrProgressText.textContent = text;
}

function setOcrBusy(busy) {
  ocrBusy = busy;
  els.btnRunOcr.disabled = busy;
  els.btnReRunAll.disabled = busy;
  els.btnVisionFlagged.disabled = busy;
  els.btnStopOcr.classList.toggle('hidden', !busy);
}

async function loadBookList(selectId = null) {
  books = await listBooks();
  els.bookList.innerHTML = '';

  if (!books.length) {
    els.bookList.innerHTML = `<div style="color:#64748b;font-size:12px;padding:8px;">${t('studio.noBooks')}</div>`;
    activeBookId = null;
    activeBook = null;
    activePages = [];
    els.emptyState.classList.remove('hidden');
    els.workspace.classList.add('hidden');
    return;
  }

  const targetId = selectId || activeBookId || books[0].id;
  const exists = books.some((b) => b.id === targetId);
  activeBookId = exists ? targetId : books[0].id;

  for (const book of books) {
    const card = document.createElement('div');
    card.className = `book-card${book.id === activeBookId ? ' active' : ''}`;

    const title = document.createElement('div');
    title.className = 'book-card-title';
    title.textContent = book.title || book.id;

    const meta = document.createElement('div');
    meta.className = 'book-card-meta';
    meta.innerHTML = `<span>${t('studio.pagesCountShort')}: ${book.pageCount}</span><span>OCR: ${book.ocrDone}/${book.pageCount}</span>`;
    if (book.flagged > 0) {
      meta.innerHTML += `<span class="pill-warn">⚠ ${book.flagged}</span>`;
    }

    card.append(title, meta);
    card.addEventListener('click', () => selectBook(book.id));
    els.bookList.appendChild(card);
  }

  await selectBook(activeBookId);
}

async function selectBook(bookId) {
  activeBookId = bookId;
  activeBook = await getBook(bookId);
  activePages = await getPages(bookId);

  // Highlight active card in sidebar
  const cards = els.bookList.querySelectorAll('.book-card');
  books.forEach((b, idx) => {
    cards[idx]?.classList.toggle('active', b.id === bookId);
  });

  if (!activeBook) {
    els.emptyState.classList.remove('hidden');
    els.workspace.classList.add('hidden');
    return;
  }

  els.emptyState.classList.add('hidden');
  els.workspace.classList.remove('hidden');

  els.bookTitleInput.value = activeBook.title || activeBook.id;
  const ocrDone = activePages.filter((p) => typeof p.ocrText === 'string' && p.ocrText.length > 0).length;
  const flagged = activePages.filter((p) => p.damage?.flagged).length;

  els.bookMeta.textContent = `${t('studio.source', { source: activeBook.source })} · ${t('studio.pagesCountShort')}: ${activePages.length} · ${t('studio.ocrCount', { done: ocrDone, total: activePages.length })}${flagged ? ` · ${t('studio.problemCount', { count: flagged })}` : ''}`;
  els.flaggedCount.textContent = String(flagged);
  els.tabPagesCount.textContent = String(activePages.length);

  renderPagesGrid();
  renderCombinedText();
}

function renderPagesGrid() {
  revokeObjectUrls();
  els.viewPages.innerHTML = '';

  const flaggedOnly = els.filterFlaggedOnly.checked;
  const list = flaggedOnly ? activePages.filter((p) => p.damage?.flagged) : activePages;

  if (!list.length) {
    els.viewPages.innerHTML = `<div style="color:#64748b;padding:16px;">${t('studio.noPages')}</div>`;
    return;
  }

  list.forEach((page) => {
    const pageNum = activePages.indexOf(page) + 1;
    const card = document.createElement('div');
    card.className = `page-card${page.damage?.flagged ? ' flagged' : ''}`;

    const thumb = document.createElement('div');
    thumb.className = 'page-thumb';
    if (page.blob) {
      const url = URL.createObjectURL(page.blob);
      objectUrls.push(url);
      const img = document.createElement('img');
      img.src = url;
      img.loading = 'lazy';
      img.alt = t('studio.page', { count: pageNum });
      thumb.appendChild(img);
    } else {
      const pre = document.createElement('div');
      pre.className = 'page-epub-preview';
      pre.textContent = (page.ocrText || '').slice(0, 320);
      thumb.appendChild(pre);
    }
    thumb.addEventListener('click', () => openPageModal(page, pageNum));

    const foot = document.createElement('div');
    foot.className = 'page-foot';

    const top = document.createElement('div');
    top.className = 'page-foot-top';
    const numEl = document.createElement('strong');
    numEl.textContent = `#${pageNum}`;

    const badge = document.createElement('span');
    if (page.ocrEngine === 'epub') {
      badge.className = 'badge-conf badge-ok';
      badge.textContent = 'EPUB';
    } else if (page.ocrEngine === 'vision') {
      badge.className = 'badge-conf badge-ok';
      badge.textContent = t('studio.vision');
    } else if (page.ocrEngine === 'text-layer') {
      badge.className = 'badge-conf badge-ok';
      badge.textContent = t('studio.exact');
    } else if (typeof page.ocrConfidence === 'number') {
      badge.className = `badge-conf ${page.damage?.flagged ? 'badge-warn' : 'badge-ok'}`;
      badge.textContent = `${page.damage?.flagged ? '⚠ ' : ''}${Math.round(page.ocrConfidence)}%`;
    } else {
      badge.className = 'badge-conf badge-none';
      badge.textContent = t('studio.noOcr');
    }
    top.append(numEl, badge);

    const snippet = document.createElement('div');
    snippet.className = 'page-snippet';
    snippet.textContent = page.ocrText
      ? page.ocrText.slice(0, 110)
      : (page.damage?.reasons?.join(', ') || t('studio.awaitingOcr'));

    const actions = document.createElement('div');
    actions.className = 'page-actions';

    const editBtn = document.createElement('button');
    editBtn.className = 'mini-btn';
    editBtn.textContent = t('studio.open');
    editBtn.addEventListener('click', () => openPageModal(page, pageNum));

    const delBtn = document.createElement('button');
    delBtn.className = 'mini-btn del';
    delBtn.textContent = t('studio.delete');
    delBtn.addEventListener('click', async () => {
      await deletePage(page.key);
      await loadBookList(activeBookId);
    });

    actions.append(editBtn, delBtn);
    foot.append(top, snippet, actions);
    card.append(thumb, foot);
    els.viewPages.appendChild(card);
  });
}

function renderCombinedText() {
  const text = buildPlainText(activePages, { includePageHeaders: els.optPageHeaders.checked });
  els.combinedText.value = text;
  const words = text ? text.trim().split(/\s+/).length : 0;
  const chars = text.length;
  const approxTokens = Math.round(chars / 4);
  els.textStats.textContent = t('studio.tokens', { words: words.toLocaleString(), chars: chars.toLocaleString(), tokens: approxTokens.toLocaleString() });
}

// Parallel Tesseract.js OCR runner (4 workers by default, mirrors TextMuncher Speed mode, 100% free)
async function runParallelOcr(pagesToProcess) {
  if (!pagesToProcess.length) {
    showToast(t('studio.allRecognized'));
    return;
  }

  const lang = els.ocrLang.value;
  const workerCount = Math.min(pagesToProcess.length, Math.max(1, Number(els.workerCount.value) || 4));
  const cleanOpts = getCleanOpts();
  const minConf = Number(els.visionThreshold.value) || 78;

  ocrAbort = false;
  setOcrBusy(true);
  setProgress(true, 0, pagesToProcess.length, t('studio.initializing', { count: workerCount, lang }));

  const scheduler = createScheduler();
  const workers = [];

  try {
    for (let i = 0; i < workerCount; i++) {
      if (ocrAbort) break;
      const w = await createLocalWorker(lang);
      workers.push(w);
      scheduler.addWorker(w);
    }

    if (ocrAbort) return;

    const startedAt = Date.now();
    let done = 0;

    await Promise.all(pagesToProcess.map(async (page) => {
      if (ocrAbort || !page.blob) return;
      const res = await scheduler.addJob('recognize', page.blob, {}, { text: true, blocks: true });
      if (ocrAbort) return;

      const cleaned = cleanOcrText(res.data.text || '', cleanOpts);
      const words = extractWordsFromTesseract(res.data);
      const confidence = typeof res.data.confidence === 'number' ? res.data.confidence : null;
      const damage = analyzePageDamage(cleaned, confidence, { minConfidence: minConf });

      await updatePageOcr(page.key, {
        ocrText: cleaned,
        ocrWords: words,
        ocrConfidence: confidence,
        ocrEngine: 'tesseract',
        ocrLang: lang,
        damage
      });

      done += 1;
      const elapsedSec = Math.max(0.5, (Date.now() - startedAt) / 1000);
      const rate = (done / elapsedSec).toFixed(1);
      setProgress(true, done, pagesToProcess.length, t('studio.ocrProgress', { done, total: pagesToProcess.length, rate, lang }));
    }));

    await loadBookList(activeBookId);
    setProgress(true, done, pagesToProcess.length, ocrAbort ? t('studio.ocrStopped', { done, total: pagesToProcess.length }) : t('studio.ocrComplete', { done }));
  } catch (err) {
    setProgress(true, 0, 1, t('studio.ocrError', { error: err?.message || err }));
  } finally {
    await scheduler.terminate().catch(() => {});
    setOcrBusy(false);
  }
}

// Optional BYOK AI Vision second-pass on flagged pages
async function runVisionPass(pagesToProcess) {
  const cfg = getVisionConfigFromUI();
  if (!cfg.enabled) {
    alert(t('studio.visionRequired'));
    return;
  }
  if (!pagesToProcess.length) {
    showToast(t('studio.noVisionPages'));
    return;
  }

  ocrAbort = false;
  setOcrBusy(true);
  setProgress(true, 0, pagesToProcess.length, t('studio.visionProgress', { done: 0, total: pagesToProcess.length }));

  let done = 0;
  let errors = 0;

  try {
    for (const page of pagesToProcess) {
      if (ocrAbort) break;
      if (!page.blob) continue;
      try {
        const dataUrl = await blobToDataUrl(page.blob);
        const rawText = await visionReReadPage(dataUrl, page.ocrText || '', cfg);
        const cleaned = cleanOcrText(rawText, getCleanOpts());
        const damage = analyzePageDamage(cleaned, 99, { minConfidence: cfg.confidenceThreshold });

        await updatePageOcr(page.key, {
          ocrText: cleaned,
          ocrConfidence: 99,
          ocrEngine: 'vision',
          damage: { ...damage, flagged: false }
        });
      } catch (err) {
        errors += 1;
        console.error('Vision OCR error:', err);
      }
      done += 1;
      setProgress(true, done, pagesToProcess.length, t('studio.visionProgress', { done, total: pagesToProcess.length }) + (errors ? t('studio.visionErrors', { count: errors }) : ''));
    }
    await loadBookList(activeBookId);
  } finally {
    setOcrBusy(false);
  }
}

// Import Images / ZIP / EPUB directly in browser
async function handleFilesUpload(fileList) {
  const files = [...fileList];
  if (!files.length) return;

  els.uploadStatus.textContent = t('studio.processingFiles', { count: files.length });

  const epubFiles = files.filter((f) => /\.epub$/i.test(f.name));
  const zipFiles = files.filter((f) => /\.zip$/i.test(f.name));
  const imgFiles = files.filter((f) => /\.(png|jpe?g|webp)$/i.test(f.name));

  let lastBookId = null;

  // 1. Direct EPUB extraction (no OCR needed!)
  for (const epubFile of epubFiles) {
    try {
      const mode = els.epubMode.value || 'structured';
      const buf = await epubFile.arrayBuffer();
      const extracted = await extractEpub(buf, mode);
      const bookId = `epub-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`;
      await upsertBook({
        id: bookId,
        title: extracted.title || epubFile.name.replace(/\.epub$/i, ''),
        source: 'epub',
        totalEstimate: extracted.chapters.length
      });

      for (let i = 0; i < extracted.chapters.length; i++) {
        const ch = extracted.chapters[i];
        await addPage(bookId, {
          index: i + 1,
          blob: null,
          mime: 'text/plain',
          counterText: ch.title,
          ocrText: ch.text,
          ocrConfidence: 100,
          ocrEngine: 'epub',
          damage: { flagged: false, score: 100, reasons: [] }
        });
      }
      lastBookId = bookId;
      els.uploadStatus.textContent = t('studio.epubDone', { count: extracted.chapters.length });
    } catch (err) {
      els.uploadStatus.textContent = t('studio.epubError', { error: err.message });
    }
  }

  // 2. ZIP archives of screenshots
  for (const zipFile of zipFiles) {
    try {
      const zip = await JSZip.loadAsync(await zipFile.arrayBuffer());
      const entries = [];
      zip.forEach((relPath, entry) => {
        if (!entry.dir && /\.(png|jpe?g|webp)$/i.test(relPath) && !relPath.startsWith('__MACOSX/')) {
          entries.push({ relPath, entry });
        }
      });
      entries.sort((a, b) => a.relPath.localeCompare(b.relPath, undefined, { numeric: true }));

      if (!entries.length) {
        els.uploadStatus.textContent = t('studio.zipNoImages', { name: zipFile.name });
        continue;
      }

      const bookId = `zip-${Date.now().toString(36)}`;
      await upsertBook({
        id: bookId,
        title: zipFile.name.replace(/\.zip$/i, ''),
        source: 'upload',
        totalEstimate: entries.length
      });

      for (let i = 0; i < entries.length; i++) {
        const { relPath, entry } = entries[i];
        const rawBytes = await entry.async('uint8array');
        const mime = /\.png$/i.test(relPath) ? 'image/png' : (/\.webp$/i.test(relPath) ? 'image/webp' : 'image/jpeg');
        const blob = new Blob([rawBytes], { type: mime });
        await addPage(bookId, {
          index: i + 1,
          blob,
          mime,
          filename: relPath.split('/').pop()
        });
        if (i % 10 === 0) {
          els.uploadStatus.textContent = t('studio.unpacking', { done: i + 1, total: entries.length });
        }
      }
      lastBookId = bookId;
      els.uploadStatus.textContent = t('studio.zipDone', { count: entries.length });
    } catch (err) {
      els.uploadStatus.textContent = t('studio.zipError', { error: err.message });
    }
  }

  // 3. Loose screenshot files
  if (imgFiles.length) {
    imgFiles.sort((a, b) => a.name.localeCompare(b.name, undefined, { numeric: true }));
    const bookId = `img-${Date.now().toString(36)}`;
    const baseTitle = imgFiles.length === 1
      ? imgFiles[0].name.replace(/\.[^.]+$/, '')
      : `Screenshots (${imgFiles.length} pages)`;
    await upsertBook({
      id: bookId,
      title: baseTitle,
      source: 'upload',
      totalEstimate: imgFiles.length
    });
    for (let i = 0; i < imgFiles.length; i++) {
      const f = imgFiles[i];
      await addPage(bookId, {
        index: i + 1,
        blob: f,
        mime: f.type || 'image/png',
        filename: f.name
      });
    }
    lastBookId = bookId;
    els.uploadStatus.textContent = t('studio.imagesDone', { count: imgFiles.length });
  }

  await loadBookList(lastBookId || activeBookId);
}

// Page inspector modal
function openPageModal(page, pageNum) {
  activeModalPage = page;
  els.modalTitle.textContent = `${t('studio.page', { count: pageNum })}${page.counterText ? ` (${page.counterText})` : ''}`;
  els.modalTextarea.value = page.ocrText || '';
  const reasons = page.damage?.reasons?.length ? t('studio.damageFlags', { reasons: page.damage.reasons.join(', ') }) : '';
  const conf = typeof page.ocrConfidence === 'number' ? t('studio.confidence', { value: Math.round(page.ocrConfidence) }) : '';
  els.modalMeta.textContent = t('studio.pageModalMeta', { engine: page.ocrEngine || t('studio.noOcr'), confidence: conf, reasons });

  if (page.blob) {
    els.modalImg.src = URL.createObjectURL(page.blob);
    els.modalImg.classList.remove('hidden');
  } else {
    els.modalImg.src = '';
    els.modalImg.classList.add('hidden');
  }

  els.pageModal.classList.remove('hidden');
}

function closePageModal() {
  if (els.modalImg.src.startsWith('blob:')) URL.revokeObjectURL(els.modalImg.src);
  els.modalImg.src = '';
  activeModalPage = null;
  els.pageModal.classList.add('hidden');
}

// Event bindings
els.uiLanguage.addEventListener('change', async () => {
  const next = els.uiLanguage.value;
  if (!globalThis.chrome?.runtime?.id && document.documentElement.dataset.pageLocale && !ocrBusy) {
    const bcp = toBcp47(next);
    const targetPath = bcp === 'en' ? '/extract/' : `/${bcp}/extract/`;
    if (location.pathname !== targetPath) {
      await setLocale(next);
      location.assign(`${targetPath}${location.search}${location.hash}`);
      return;
    }
  }
  await setLocale(next);
  await loadBookList(activeBookId);
  if (activeModalPage) closePageModal();
});

els.btnPickFiles.addEventListener('click', () => els.fileInput.click());
els.fileInput.addEventListener('change', () => {
  handleFilesUpload(els.fileInput.files);
  els.fileInput.value = '';
});

els.dropZone.addEventListener('dragover', (e) => {
  e.preventDefault();
  els.dropZone.classList.add('dragover');
});
els.dropZone.addEventListener('dragleave', () => els.dropZone.classList.remove('dragover'));
els.dropZone.addEventListener('drop', (e) => {
  e.preventDefault();
  els.dropZone.classList.remove('dragover');
  handleFilesUpload(e.dataTransfer.files);
});

els.btnRefreshBooks.addEventListener('click', () => loadBookList(activeBookId));

els.bookTitleInput.addEventListener('change', async () => {
  if (!activeBook) return;
  const newTitle = els.bookTitleInput.value.trim() || activeBook.id;
  await upsertBook({ ...activeBook, title: newTitle });
  await loadBookList(activeBookId);
});

els.btnDeleteBook.addEventListener('click', async () => {
  if (!activeBook) return;
  if (!confirm(t('studio.deleteBookConfirm', { title: activeBook.title }))) return;
  await deleteBook(activeBook.id);
  await loadBookList();
});

els.btnDeleteAll.addEventListener('click', async () => {
  if (!confirm(t('studio.deleteAllConfirm'))) return;
  await deleteAllBooks();
  await loadBookList();
});

els.btnRunOcr.addEventListener('click', () => {
  const pending = activePages.filter((p) => p.blob && (!p.ocrText || !p.ocrText.trim()));
  runParallelOcr(pending);
});

els.btnReRunAll.addEventListener('click', () => {
  const allImg = activePages.filter((p) => p.blob);
  runParallelOcr(allImg);
});

els.btnStopOcr.addEventListener('click', () => {
  ocrAbort = true;
});

els.visionPreset.addEventListener('change', () => {
  const p = VISION_PRESETS[els.visionPreset.value];
  if (!p) return;
  els.visionEndpoint.value = p.endpoint;
  els.visionModel.value = p.model;
});

els.btnSaveVision.addEventListener('click', async () => {
  await setSetting('visionConfig', getVisionConfigFromUI());
  showToast(t('studio.configSaved'));
});

els.btnVisionFlagged.addEventListener('click', () => {
  const flagged = activePages.filter((p) => p.blob && p.damage?.flagged);
  runVisionPass(flagged);
});

els.btnCopyText.addEventListener('click', async () => {
  const text = buildPlainText(activePages, { includePageHeaders: els.optPageHeaders.checked });
  if (!text) return;
  await navigator.clipboard.writeText(text);
  showToast(t('studio.textCopied'));
  els.btnCopyText.textContent = t('studio.copied');
  setTimeout(() => { els.btnCopyText.textContent = t('studio.copyText'); }, 1800);
});

els.btnExportTxt.addEventListener('click', () => {
  const text = buildPlainText(activePages, { includePageHeaders: els.optPageHeaders.checked });
  const blob = new Blob([text], { type: 'text/plain;charset=utf-8' });
  triggerDownload(blob, `${sanitizeFilename(activeBook?.title)}.txt`);
});

els.btnExportMd.addEventListener('click', () => {
  const md = buildMarkdown(activeBook?.title, activePages, { includePageDividers: true });
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  triggerDownload(blob, `${sanitizeFilename(activeBook?.title)}.md`);
});

els.btnExportPdf.addEventListener('click', async () => {
  const imgPages = activePages.filter((p) => p.blob);
  if (!imgPages.length) {
    alert(t('studio.pdfNeedsImages'));
    return;
  }
  els.btnExportPdf.disabled = true;
  setProgress(true, 0, imgPages.length, t('studio.buildingPdf'));
  try {
    if (!cachedFontBytes) {
      const fontRes = await fetch(assetUrl('vendor/fonts/LiberationSans-Regular.ttf'));
      cachedFontBytes = new Uint8Array(await fontRes.arrayBuffer());
    }
    const pdfBytes = await buildSearchablePdf(imgPages, {
      pageSize: els.pdfPageSize.value,
      fontBytes: cachedFontBytes,
      title: activeBook?.title || 'PageMuncher Book',
      onProgress: (done, total) => setProgress(true, done, total, t('studio.pdfPageProgress', { done, total }))
    });
    triggerDownload(new Blob([pdfBytes], { type: 'application/pdf' }), `${sanitizeFilename(activeBook?.title)}.pdf`);
    setProgress(true, imgPages.length, imgPages.length, t('studio.pdfReady'));
  } catch (err) {
    setProgress(true, 0, 1, t('studio.pdfError', { error: err.message }));
  } finally {
    els.btnExportPdf.disabled = false;
  }
});

els.btnExportZip.addEventListener('click', async () => {
  els.btnExportZip.disabled = true;
  try {
    const zipBlob = await buildPagesZip(activeBook?.title || 'book', activePages, { includeText: true });
    triggerDownload(zipBlob, `${sanitizeFilename(activeBook?.title)}.zip`);
  } finally {
    els.btnExportZip.disabled = false;
  }
});

document.querySelectorAll('.tab').forEach((btn) => {
  btn.addEventListener('click', () => {
    activeTab = btn.dataset.tab;
    document.querySelectorAll('.tab').forEach((b) => b.classList.toggle('active', b === btn));
    els.viewPages.classList.toggle('hidden', activeTab !== 'pages');
    els.viewText.classList.toggle('hidden', activeTab !== 'text');
    if (activeTab === 'text') renderCombinedText();
  });
});

els.filterFlaggedOnly.addEventListener('change', renderPagesGrid);
els.optPageHeaders.addEventListener('change', renderCombinedText);

// Modal buttons
els.btnModalClose.addEventListener('click', closePageModal);
els.pageModal.addEventListener('click', (e) => {
  if (e.target === els.pageModal) closePageModal();
});

els.btnModalSave.addEventListener('click', async () => {
  if (!activeModalPage) return;
  const newText = els.modalTextarea.value;
  await updatePageOcr(activeModalPage.key, {
    ocrText: newText,
    damage: { flagged: false, score: 100, reasons: [] }
  });
  closePageModal();
  await loadBookList(activeBookId);
});

els.btnModalOcr.addEventListener('click', async () => {
  if (!activeModalPage?.blob) return;
  const page = activeModalPage;
  closePageModal();
  await runParallelOcr([page]);
});

els.btnModalVision.addEventListener('click', async () => {
  if (!activeModalPage?.blob) return;
  const page = activeModalPage;
  closePageModal();
  await runVisionPass([page]);
});

// Init
async function init() {
  await initI18n();
  const versionEl = document.getElementById('appVersion');
  if (versionEl) versionEl.textContent = `v${getAppVersion()}`;
  const savedVision = await getSetting('visionConfig', DEFAULT_VISION_CONFIG);
  els.visionEndpoint.value = savedVision.endpoint || DEFAULT_VISION_CONFIG.endpoint;
  els.visionModel.value = savedVision.model || DEFAULT_VISION_CONFIG.model;
  els.visionApiKey.value = savedVision.apiKey || '';
  els.visionThreshold.value = savedVision.confidenceThreshold ?? 78;
  els.visionHybrid.checked = savedVision.hybridMode !== false;

  const hashMatch = location.hash.match(/book=([^&]+)/);
  const initialBookId = hashMatch ? decodeURIComponent(hashMatch[1]) : null;
  await loadBookList(initialBookId);
}

init();
