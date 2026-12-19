// Lightweight local-first i18n. Locale JSON files are bundled with the extension;
// no remote translation service is used. The saved manual choice overrides browser language.
import { assetUrl } from './runtime.js';

export const SUPPORTED_LOCALES = [
  { code: 'ru', label: 'Русский' },
  { code: 'en', label: 'English' },
  { code: 'lav', label: 'Latviešu' },
  { code: 'deu', label: 'Deutsch' },
  { code: 'fra', label: 'Français' },
  { code: 'spa', label: 'Español' },
  { code: 'ita', label: 'Italiano' },
  { code: 'por', label: 'Português' },
  { code: 'nld', label: 'Nederlands' },
  { code: 'pol', label: 'Polski' },
  { code: 'ces', label: 'Čeština' },
  { code: 'ukr', label: 'Українська' },
  { code: 'swe', label: 'Svenska' },
  { code: 'dan', label: 'Dansk' },
  { code: 'nor', label: 'Norsk' },
  { code: 'fin', label: 'Suomi' },
  { code: 'tur', label: 'Türkçe' },
  { code: 'jpn', label: '日本語' }
];

const BROWSER_TO_TESSERACT = {
  ru: 'ru', en: 'en', lv: 'lav', de: 'deu', fr: 'fra', es: 'spa', it: 'ita',
  pt: 'por', nl: 'nld', pl: 'pol', cs: 'ces', uk: 'ukr', sv: 'swe', da: 'dan',
  no: 'nor', nb: 'nor', nn: 'nor', fi: 'fin', tr: 'tur', ja: 'jpn'
};

const TESSERACT_TO_BCP47 = {
  en: 'en', ru: 'ru', lav: 'lv', deu: 'de', fra: 'fr', spa: 'es', ita: 'it',
  por: 'pt', nld: 'nl', pol: 'pl', ces: 'cs', ukr: 'uk', swe: 'sv', dan: 'da',
  nor: 'no', fin: 'fi', tur: 'tr', jpn: 'ja'
};

export function toBcp47(code) {
  return TESSERACT_TO_BCP47[normalizeLocale(code)] || 'en';
}

const cache = new Map();
// Locales compiled into a bundle (the content script): web pages cannot fetch
// chrome-extension:// files that are not web-accessible, so these never use fetch.
const bundled = new Map();

export function registerBundledLocales(table) {
  for (const [code, data] of Object.entries(table || {})) bundled.set(code, data);
}
let messages = {};
let locale = 'en';
let storageArea = null;

function getStorage() {
  if (storageArea) return storageArea;
  try {
    if (typeof globalThis.chrome?.storage?.local) {
      storageArea = {
        get: (key) => globalThis.chrome.storage.local.get(key),
        set: (value) => globalThis.chrome.storage.local.set(value)
      };
    } else {
      storageArea = globalThis.localStorage;
    }
  } catch {
    storageArea = globalThis.localStorage;
  }
  return storageArea;
}

export function browserLocale() {
  const nav = globalThis.navigator;
  const preferred = [...(nav?.languages || []), nav?.language || ''];
  for (const raw of preferred) {
    const base = String(raw).toLowerCase().split(/[-_]/)[0];
    if (BROWSER_TO_TESSERACT[base]) return BROWSER_TO_TESSERACT[base];
  }
  return 'en';
}

export function normalizeLocale(value) {
  if (!value || value === 'auto') return browserLocale();
  const direct = String(value).toLowerCase();
  if (SUPPORTED_LOCALES.some((l) => l.code === direct)) return direct;
  const base = direct.split(/[-_]/)[0];
  return BROWSER_TO_TESSERACT[base] || 'en';
}

export async function loadLocale(code) {
  if (bundled.has(code)) return bundled.get(code);
  if (cache.has(code)) return cache.get(code);
  const fileCode = code === 'ru' ? 'rus' : code;
  const localeUrl = assetUrl(`locales/${fileCode}.json`);
  const promise = fetch(localeUrl)
    .then((res) => {
      if (!res.ok) throw new Error(`Locale ${code}: HTTP ${res.status}`);
      return res.json();
    })
    .catch((err) => {
      cache.delete(code);
      throw err;
    });
  cache.set(code, promise);
  return promise;
}

export async function initI18n(requested = null) {
  const isExtension = Boolean(globalThis.chrome?.runtime?.id);
  const pageLocale = !isExtension
    ? globalThis.document?.documentElement?.dataset?.pageLocale || null
    : null;
  const storage = getStorage();
  let saved = null;
  if (!pageLocale) {
    try {
      if (storage?.get) {
        const result = await storage.get('pagemuncherLocale');
        saved = result?.pagemuncherLocale ?? null;
      } else {
        saved = storage?.getItem?.('pagemuncherLocale') || null;
      }
    } catch {
      saved = null;
    }
  }

  const wanted = normalizeLocale(pageLocale || saved || requested);
  try {
    messages = await loadLocale(wanted);
    locale = wanted;
  } catch {
    messages = await loadLocale('en');
    locale = 'en';
  }
  document.documentElement.lang = toBcp47(locale);
  applyTranslations(document);
  return locale;
}

export function getLocale() {
  return locale;
}

function lookup(path) {
  return path.split('.').reduce((obj, key) => obj?.[key], messages);
}

export function t(path, params = {}) {
  let value = lookup(path);
  if (typeof value !== 'string') value = path;
  return value.replace(/\{(\w+)\}/g, (_, key) => params[key] ?? `{${key}}`);
}

export async function setLocale(value) {
  const next = normalizeLocale(value);
  const storage = getStorage();
  try {
    if (storage?.set) await storage.set({ pagemuncherLocale: next });
    else storage?.setItem?.('pagemuncherLocale', next);
  } catch {
    // UI still changes for the current page when storage is unavailable.
  }
  messages = await loadLocale(next);
  locale = next;
  document.documentElement.lang = toBcp47(locale);
  applyTranslations(document);
  return next;
}

export function populateLocaleSelectors(selector = '[data-locale-select]') {
  for (const select of document.querySelectorAll(selector)) {
    if (!select.dataset.populated) {
      for (const item of SUPPORTED_LOCALES) {
        const option = document.createElement('option');
        option.value = item.code;
        option.textContent = item.label;
        select.appendChild(option);
      }
      select.dataset.populated = 'true';
    }
    select.value = locale;
  }
}

export function applyTranslations(root = document) {
  if (!root?.querySelectorAll) return;
  for (const el of root.querySelectorAll('[data-i18n]')) {
    el.textContent = t(el.dataset.i18n);
  }
  for (const el of root.querySelectorAll('[data-i18n-placeholder]')) {
    el.placeholder = t(el.dataset.i18nPlaceholder);
  }
  for (const el of root.querySelectorAll('[data-i18n-title]')) {
    el.title = t(el.dataset.i18nTitle);
  }
  populateLocaleSelectors();
}
