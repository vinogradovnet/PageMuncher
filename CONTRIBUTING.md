# Contributing to PageMuncher

Contributions are welcome — especially Kindle DOM selector fixes, new UI translations, and OCR/export improvements.

## Local Development

Requirements: **Node.js >= 20**.

```bash
npm ci
npm test        # runs Node native tests in test/*.test.mjs
npm run build   # builds unpacked extension into dist/extension/
npm run pack    # builds and creates dist/pagemuncher-v<version>.zip
```

Load `dist/extension/` in `chrome://extensions/` with **Developer mode** enabled.

## Updating Kindle Cloud Reader Selectors

All Amazon Kindle Cloud Reader DOM selectors are isolated in a single module:

- `src/content/dom.js`

When Amazon changes its reader markup, update selectors there and add/update a regression test in `test/`.

## Adding a UI Language

1. Copy `src/shared/locales/en.json` to `src/shared/locales/<code>.json` (using the 3-letter Tesseract code, e.g. `ell.json` for Greek).
2. Translate every string while preserving `{placeholders}` (e.g. `{count}`, `{done}`, `{total}`) and technical terms (`OCR`, `PDF`, `EPUB`, `ZIP`, `Kindle Cloud Reader`).
3. Register the locale in `SUPPORTED_LOCALES` and `BROWSER_TO_TESSERACT` inside `src/shared/i18n.js`.
4. Run `npm test` — `test/i18n.test.mjs` verifies exact key parity and non-empty values across all locales.

## Rules of Thumb

- **MV3 strictness**: never load remote JS or WASM from a CDN (`script-src 'self' 'wasm-unsafe-eval'`).
- **Privacy first**: no analytics, no default remote API calls. Any network feature must be explicit opt-in.
- **No double-trigger page turns**: never dispatch both synthetic `MouseEvent('click')` and `element.click()` on the same button.
