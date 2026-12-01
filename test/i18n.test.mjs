import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SUPPORTED_LOCALES,
  browserLocale,
  normalizeLocale
} from '../src/shared/i18n.js';

const LOCALES_DIR = path.join(process.cwd(), 'src/shared/locales');

function flattenKeys(obj, prefix = '') {
  const keys = [];
  for (const [key, value] of Object.entries(obj)) {
    const full = prefix ? `${prefix}.${key}` : key;
    if (value && typeof value === 'object' && !Array.isArray(value)) {
      keys.push(...flattenKeys(value, full));
    } else {
      keys.push(full);
    }
  }
  return keys.sort();
}

test('browserLocale maps browser language codes to supported Tesseract-style codes', () => {
  const originalLanguages = Object.getOwnPropertyDescriptor(navigator, 'languages');
  const originalLanguage = Object.getOwnPropertyDescriptor(navigator, 'language');
  const set = (languages, language) => {
    Object.defineProperty(navigator, 'languages', { configurable: true, value: languages });
    Object.defineProperty(navigator, 'language', { configurable: true, value: language });
  };
  try {
    set(['lv-LV'], 'lv-LV');
    assert.equal(browserLocale(), 'lav');
    set(['de-DE'], 'de-DE');
    assert.equal(browserLocale(), 'deu');
    set(['nb-NO'], 'nb-NO');
    assert.equal(browserLocale(), 'nor');
    set(['xx-YY'], 'xx-YY');
    assert.equal(browserLocale(), 'en');
    set(['en-US', 'ru-RU'], 'en-US');
    assert.equal(browserLocale(), 'en');
  } finally {
    if (originalLanguages) Object.defineProperty(navigator, 'languages', originalLanguages);
    if (originalLanguage) Object.defineProperty(navigator, 'language', originalLanguage);
  }
});

test('normalizeLocale handles auto, browser-like and direct Tesseract codes', () => {
  assert.equal(normalizeLocale('auto'), browserLocale());
  assert.equal(normalizeLocale('de-DE'), 'deu');
  assert.equal(normalizeLocale('fr'), 'fra');
  assert.equal(normalizeLocale('lav'), 'lav');
  assert.equal(normalizeLocale('ja'), 'jpn');
  assert.equal(normalizeLocale('unknown'), 'en');
});

test('every supported UI locale exists and has exactly the English key structure', () => {
  const en = JSON.parse(fs.readFileSync(path.join(LOCALES_DIR, 'en.json'), 'utf8'));
  const enKeys = flattenKeys(en);

  const missingFiles = [];
  const mismatched = [];
  const emptyValues = [];
  const codeAliases = { ru: 'rus' };

  for (const { code } of SUPPORTED_LOCALES) {
    const file = path.join(LOCALES_DIR, `${codeAliases[code] || code}.json`);
    if (!fs.existsSync(file)) {
      missingFiles.push(code);
      continue;
    }
    const locale = JSON.parse(fs.readFileSync(file, 'utf8'));
    const localeKeys = flattenKeys(locale);
    if (JSON.stringify(localeKeys) !== JSON.stringify(enKeys)) {
      const missing = enKeys.filter((k) => !localeKeys.includes(k));
      const extra = localeKeys.filter((k) => !enKeys.includes(k));
      mismatched.push({ code, missing, extra });
    }
    for (const key of enKeys) {
      const value = key.split('.').reduce((obj, part) => obj?.[part], locale);
      if (typeof value !== 'string' || !value.trim()) {
        emptyValues.push(`${code}:${key}`);
      }
    }
  }

  assert.deepEqual(missingFiles, []);
  assert.deepEqual(mismatched, []);
  assert.deepEqual(emptyValues, []);
});
