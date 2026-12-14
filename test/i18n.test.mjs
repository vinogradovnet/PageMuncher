import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import {
  SUPPORTED_LOCALES,
  browserLocale,
  normalizeLocale
} from '../src/shared/i18n.js';
import { SITE_LOCALES } from '../site/i18n/config.mjs';
import { renderExtractPage } from '../site/i18n/render.mjs';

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
  const originalNavigator = Object.getOwnPropertyDescriptor(globalThis, 'navigator');
  const set = (languages, language) => {
    Object.defineProperty(globalThis, 'navigator', {
      configurable: true,
      writable: true,
      value: { languages, language }
    });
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
    if (originalNavigator) Object.defineProperty(globalThis, 'navigator', originalNavigator);
    else delete globalThis.navigator;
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

test('every supported UI language has a localized README with valid links and table', () => {
  const readmeMap = {
    en: 'README.md',
    ru: 'docs/README.ru.md',
    lav: 'docs/README.lv.md',
    deu: 'docs/README.de.md',
    fra: 'docs/README.fr.md',
    spa: 'docs/README.es.md',
    ita: 'docs/README.it.md',
    por: 'docs/README.pt.md',
    nld: 'docs/README.nl.md',
    pol: 'docs/README.pl.md',
    ces: 'docs/README.cs.md',
    ukr: 'docs/README.uk.md',
    swe: 'docs/README.sv.md',
    dan: 'docs/README.da.md',
    nor: 'docs/README.no.md',
    fin: 'docs/README.fi.md',
    tur: 'docs/README.tr.md',
    jpn: 'docs/README.ja.md'
  };

  const broken = [];
  for (const { code } of SUPPORTED_LOCALES) {
    const rel = readmeMap[code];
    assert.ok(rel, `Missing README mapping for locale ${code}`);
    const fullPath = path.join(process.cwd(), rel);
    assert.ok(fs.existsSync(fullPath), `Missing README file ${rel}`);

    const content = fs.readFileSync(fullPath, 'utf8');
    const lines = content.split('\n');
    const tableRows = lines.filter((line) => line.startsWith('|'));
    assert.equal(tableRows.length, 13, `${rel}: expected 13 table rows`);
    assert.equal(
      tableRows.filter((line) => line.startsWith('||') || line.split('|').length !== 5).length,
      0,
      `${rel}: malformed markdown table`
    );

    for (const match of content.matchAll(/\[[^\]]+\]\(([^)]+)\)/g)) {
      const href = match[1];
      if (href.startsWith('http://') || href.startsWith('https://') || href.startsWith('#') || href.endsWith('/releases')) {
        continue;
      }
      const target = path.resolve(path.dirname(fullPath), href);
      if (!fs.existsSync(target)) {
        broken.push(`${rel} -> ${href}`);
      }
    }
  }

  assert.deepEqual(broken, []);
});

test('every data-i18n attribute in HTML exists in en.json', () => {
  const en = JSON.parse(fs.readFileSync(path.join(process.cwd(), 'src/shared/locales/en.json'), 'utf8'));
  const extractHtml = renderExtractPage({
    locale: SITE_LOCALES[0],
    strings: JSON.parse(fs.readFileSync(path.join(process.cwd(), 'site/i18n/en.json'), 'utf8')),
    uiMessages: en
  });
  const htmlFiles = [
    'src/popup/popup.html',
    'src/studio/studio.html'
  ];
  const missing = [];
  for (const html of [...htmlFiles.map((rel) => fs.readFileSync(path.join(process.cwd(), rel), 'utf8')), extractHtml]) {
    for (const match of html.matchAll(/data-i18n(?:-[a-z]+)?="([^"]+)"/g)) {
      const key = match[1];
      const value = key.split('.').reduce((acc, part) => (acc && acc[part] !== undefined ? acc[part] : undefined), en);
      if (typeof value !== 'string') {
        missing.push(`${rel}: ${key}`);
      }
    }
  }
  assert.deepEqual(missing, []);
});
