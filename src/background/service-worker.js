// Manifest V3 Service Worker: IndexedDB persistence, badge counter, universal tab capture, and Studio routing.

import {
  upsertBook,
  getBook,
  listBooks,
  addPage,
  hasSignature,
  deleteBook,
  deleteAllBooks
} from '../shared/db.js';

let activeCapture = null;

function setBadge(text, color = '#2563eb') {
  chrome.action.setBadgeText({ text: String(text || '') }).catch(() => {});
  chrome.action.setBadgeBackgroundColor({ color }).catch(() => {});
}

async function openOrFocusStudio(bookId = null) {
  const baseUrl = chrome.runtime.getURL('studio.html');
  const targetUrl = bookId ? `${baseUrl}#book=${encodeURIComponent(bookId)}` : baseUrl;

  const tabs = await chrome.tabs.query({ url: `${baseUrl}*` });
  if (tabs.length > 0) {
    const tab = tabs[0];
    await chrome.tabs.update(tab.id, { active: true, url: targetUrl });
    if (tab.windowId) {
      await chrome.windows.update(tab.windowId, { focused: true }).catch(() => {});
    }
    return tab;
  }
  return chrome.tabs.create({ url: targetUrl });
}

chrome.runtime.onMessage.addListener((msg, sender, sendResponse) => {
  (async () => {
    try {
      switch (msg.type) {
        case 'CAPTURE_START_BOOK': {
          const book = await upsertBook(msg.book);
          activeCapture = {
            tabId: sender.tab?.id || null,
            bookId: book.id,
            title: book.title,
            running: true,
            capturedCount: 0
          };
          setBadge('0', '#16a34a');
          sendResponse({ ok: true, book });
          break;
        }

        case 'SAVE_TURN_STRATEGY': {
          const existing = await getBook(msg.bookId);
          if (existing) {
            await upsertBook({ ...existing, turnStrategy: msg.turnStrategy });
          }
          sendResponse({ ok: true });
          break;
        }

        case 'CHECK_SIGNATURE': {
          const exists = await hasSignature(msg.bookId, msg.signature);
          sendResponse({ ok: true, exists });
          break;
        }

        case 'PAGE_CAPTURED': {
          const res = await addPage(msg.bookId, msg.page);
          if (!res.duplicate) {
            setBadge(String(res.count), '#16a34a');
          }
          sendResponse({ ok: true, duplicate: res.duplicate, count: res.count });
          break;
        }

        case 'CAPTURE_VISIBLE_TAB': {
          const windowId = sender.tab?.windowId ?? chrome.windows.WINDOW_ID_CURRENT;
          const dataUrl = await chrome.tabs.captureVisibleTab(windowId, { format: 'png' });
          sendResponse({ ok: true, dataUrl });
          break;
        }

        case 'CAPTURE_PROGRESS': {
          activeCapture = {
            ...(activeCapture || {}),
            tabId: sender.tab?.id || activeCapture?.tabId,
            ...msg.state
          };
          sendResponse({ ok: true });
          break;
        }

        case 'CAPTURE_FINISHED': {
          activeCapture = {
            ...(activeCapture || {}),
            ...msg.state,
            running: false
          };
          setBadge(msg.state?.capturedCount ? String(msg.state.capturedCount) : '', '#2563eb');
          sendResponse({ ok: true });
          break;
        }

        case 'GET_ACTIVE_CAPTURE': {
          sendResponse({ ok: true, activeCapture });
          break;
        }

        case 'INJECT_CONTENT_SCRIPT': {
          const tabId = msg.tabId;
          // Section readers keep the book in nested (cross-origin) frames;
          // frames without host access are skipped by Chrome.
          await chrome.scripting.executeScript({
            target: { tabId, allFrames: !!msg.allFrames },
            files: ['content.js']
          });
          sendResponse({ ok: true });
          break;
        }

        case 'OPEN_STUDIO': {
          await openOrFocusStudio(msg.bookId || null);
          sendResponse({ ok: true });
          break;
        }

        case 'LIST_BOOKS': {
          const books = await listBooks();
          sendResponse({ ok: true, books });
          break;
        }

        case 'DELETE_BOOK': {
          await deleteBook(msg.bookId);
          sendResponse({ ok: true });
          break;
        }

        case 'DELETE_ALL_BOOKS': {
          await deleteAllBooks();
          setBadge('');
          sendResponse({ ok: true });
          break;
        }

        default:
          sendResponse({ ok: false, error: `Unknown message type: ${msg.type}` });
      }
    } catch (err) {
      sendResponse({ ok: false, error: err?.message || String(err) });
    }
  })();
  return true;
});
