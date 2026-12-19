// IndexedDB storage layer for books, captured page images, OCR results, and settings.
// Everything stays strictly local in the user's browser.

const DB_NAME = 'pagemuncher_db';
const DB_VERSION = 1;

let dbPromise = null;

export function openDb() {
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve, reject) => {
    const req = indexedDB.open(DB_NAME, DB_VERSION);
    req.onupgradeneeded = () => {
      const db = req.result;
      if (!db.objectStoreNames.contains('books')) {
        const books = db.createObjectStore('books', { keyPath: 'id' });
        books.createIndex('updatedAt', 'updatedAt', { unique: false });
      }
      if (!db.objectStoreNames.contains('pages')) {
        const pages = db.createObjectStore('pages', { keyPath: 'key' });
        pages.createIndex('bookId', 'bookId', { unique: false });
        pages.createIndex('bookSignature', ['bookId', 'signature'], { unique: false });
      }
      if (!db.objectStoreNames.contains('settings')) {
        db.createObjectStore('settings', { keyPath: 'key' });
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
  return dbPromise;
}

function txDone(tx) {
  return new Promise((resolve, reject) => {
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
    tx.onabort = () => reject(tx.error || new Error('Transaction aborted'));
  });
}

function reqPromise(req) {
  return new Promise((resolve, reject) => {
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

export async function dataUrlToBlob(dataUrl) {
  const res = await fetch(dataUrl);
  return res.blob();
}

export function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

export async function upsertBook(book) {
  const db = await openDb();
  const tx = db.transaction('books', 'readwrite');
  const store = tx.objectStore('books');
  const existing = await reqPromise(store.get(book.id));
  const now = Date.now();
  const merged = {
    id: book.id,
    title: book.title || existing?.title || book.id,
    source: book.source || existing?.source || 'kindle',
    totalEstimate: book.totalEstimate ?? existing?.totalEstimate ?? null,
    turnStrategy: book.turnStrategy ?? existing?.turnStrategy ?? null,
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };
  store.put(merged);
  await txDone(tx);
  return merged;
}

export async function getBook(bookId) {
  const db = await openDb();
  const tx = db.transaction('books', 'readonly');
  return reqPromise(tx.objectStore('books').get(bookId));
}

export async function listBooks() {
  const db = await openDb();
  const tx = db.transaction(['books', 'pages'], 'readonly');
  const books = await reqPromise(tx.objectStore('books').getAll());
  const pagesStore = tx.objectStore('pages');
  const pageIndex = pagesStore.index('bookId');

  const enriched = await Promise.all(books.map(async (book) => {
    const pages = await reqPromise(pageIndex.getAll(IDBKeyRange.only(book.id)));
    const ocrDone = pages.filter((p) => typeof p.ocrText === 'string' && p.ocrText.length > 0).length;
    const flagged = pages.filter((p) => p.damage?.flagged).length;
    return {
      ...book,
      pageCount: pages.length,
      ocrDone,
      flagged
    };
  }));

  enriched.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  return enriched;
}

export async function hasSignature(bookId, signature) {
  if (!signature) return false;
  const db = await openDb();
  const tx = db.transaction('pages', 'readonly');
  const idx = tx.objectStore('pages').index('bookSignature');
  const found = await reqPromise(idx.getKey(IDBKeyRange.only([bookId, signature])));
  return Boolean(found);
}

export async function addPage(bookId, pageData) {
  const db = await openDb();
  const blob = pageData.blob || (pageData.dataUrl ? await dataUrlToBlob(pageData.dataUrl) : null);
  // Figures copied from the reader's <img> elements (section readers). Convert
  // before the transaction opens: awaiting non-IDB work would commit it.
  const figures = [];
  for (const fig of Array.isArray(pageData.figures) ? pageData.figures : []) {
    const figBlob = fig.blob || (fig.dataUrl ? await dataUrlToBlob(fig.dataUrl) : null);
    if (!figBlob || !fig.name) continue;
    figures.push({ name: String(fig.name), alt: fig.alt || '', width: fig.width || 0, height: fig.height || 0, blob: figBlob });
  }

  const tx = db.transaction(['books', 'pages'], 'readwrite');
  const pagesStore = tx.objectStore('pages');
  const bookIndex = pagesStore.index('bookId');

  // Check duplicate signature inside the transaction
  if (pageData.signature) {
    const sigIdx = pagesStore.index('bookSignature');
    const dup = await reqPromise(sigIdx.getKey(IDBKeyRange.only([bookId, pageData.signature])));
    if (dup) {
      await txDone(tx);
      return { duplicate: true, key: dup };
    }
  }

  const existingPages = await reqPromise(bookIndex.getAll(IDBKeyRange.only(bookId)));
  const maxIndex = existingPages.reduce((acc, p) => Math.max(acc, p.index || 0), 0);
  const nextIndex = typeof pageData.index === 'number' ? pageData.index : maxIndex + 1;
  const key = `${bookId}#${String(nextIndex).padStart(6, '0')}#${Date.now().toString(36)}#${Math.random().toString(36).slice(2, 6)}`;

  const record = {
    key,
    bookId,
    index: nextIndex,
    signature: pageData.signature || null,
    width: pageData.width || 0,
    height: pageData.height || 0,
    mime: blob?.type || pageData.mime || 'image/jpeg',
    blob,
    filename: pageData.filename || `page_${String(nextIndex).padStart(4, '0')}.jpg`,
    counterText: pageData.counterText || null,
    textLayer: pageData.textLayer || null,
    markdown: pageData.markdown || null,
    figures: figures.length ? figures : null,
    ocrText: pageData.ocrText ?? (pageData.textLayer || null),
    ocrWords: pageData.ocrWords || null,
    ocrConfidence: pageData.ocrConfidence ?? (pageData.textLayer ? 100 : null),
    ocrEngine: pageData.ocrEngine || (pageData.textLayer ? 'text-layer' : null),
    ocrLang: pageData.ocrLang || null,
    damage: pageData.damage || null,
    createdAt: Date.now()
  };

  pagesStore.put(record);

  const booksStore = tx.objectStore('books');
  const book = await reqPromise(booksStore.get(bookId));
  if (book) {
    book.updatedAt = Date.now();
    if (pageData.totalEstimate) book.totalEstimate = pageData.totalEstimate;
    booksStore.put(book);
  }

  await txDone(tx);
  return { duplicate: false, record, count: existingPages.length + 1 };
}

export async function getPages(bookId) {
  const db = await openDb();
  const tx = db.transaction('pages', 'readonly');
  const pages = await reqPromise(tx.objectStore('pages').index('bookId').getAll(IDBKeyRange.only(bookId)));
  pages.sort((a, b) => (a.index - b.index) || (a.createdAt - b.createdAt));
  return pages;
}

export async function updatePageOcr(pageKey, patch) {
  const db = await openDb();
  const tx = db.transaction('pages', 'readwrite');
  const store = tx.objectStore('pages');
  const page = await reqPromise(store.get(pageKey));
  if (!page) {
    await txDone(tx);
    return null;
  }
  const updated = { ...page, ...patch, ocrUpdatedAt: Date.now() };
  store.put(updated);
  await txDone(tx);
  return updated;
}

export async function deletePage(pageKey) {
  const db = await openDb();
  const tx = db.transaction('pages', 'readwrite');
  tx.objectStore('pages').delete(pageKey);
  await txDone(tx);
}

export async function deleteBook(bookId) {
  const db = await openDb();
  const tx = db.transaction(['books', 'pages'], 'readwrite');
  tx.objectStore('books').delete(bookId);
  const idx = tx.objectStore('pages').index('bookId');
  const keys = await reqPromise(idx.getAllKeys(IDBKeyRange.only(bookId)));
  for (const key of keys) {
    tx.objectStore('pages').delete(key);
  }
  await txDone(tx);
}

export async function deleteAllBooks() {
  const db = await openDb();
  const tx = db.transaction(['books', 'pages'], 'readwrite');
  tx.objectStore('books').clear();
  tx.objectStore('pages').clear();
  await txDone(tx);
}

export async function getSetting(key, fallback = null) {
  const db = await openDb();
  const tx = db.transaction('settings', 'readonly');
  const res = await reqPromise(tx.objectStore('settings').get(key));
  return res ? res.value : fallback;
}

export async function setSetting(key, value) {
  const db = await openDb();
  const tx = db.transaction('settings', 'readwrite');
  tx.objectStore('settings').put({ key, value });
  await txDone(tx);
}
