# Changelog

All notable changes to PageMuncher are documented in this file.

## [Unreleased]

## [1.2.0] - 2026-12-19

### Added
- Capture for section-based web readers, starting with Cambridge GO (Readium). Each section is one long strip inside nested frames; PageMuncher presses PageDown in the section document to scroll it screen by screen and ArrowRight to open the next section (the reader's Next button is the fallback), and stops when the Next button disappears or a section repeats. Each screen is cut at a text-line or image boundary and the scroll position corrected, so no line is split or repeated. Pages are screenshots: the look of the book is kept and text is recognised by OCR in the Studio, as for Kindle.
- The content script is injected into all frames on section-reader hosts; only the reader frame answers the popup.
- Headless Chromium test with a fixture that reproduces the Cambridge GO frame structure and key handling, plus container-scroll and document-scroll layouts.

### Changed
- `host_permissions` include `https://www.cambridge.org/*` and `https://elevate-s3.cambridge.org/*`: the Cambridge reader shows the book in a frame from `elevate-s3.cambridge.org`, which `activeTab` does not cover. Existing installs are asked to accept the new permission on update.

## [1.1.9] - 2026-12-19

### Fixed
- Capture did not start on Kindle Cloud Reader: the content script fetched `chrome-extension://<id>/locales/*.json`, which a web page cannot load because the files are not web-accessible. Chrome returned `chrome-extension://invalid/` and the capture loop stopped with `TypeError: Failed to fetch`. The HUD and status strings of all 18 UI locales are now compiled into `content.js` at build time, so the content script fetches nothing from the extension and no new manifest entries are needed.
- Errors that stop a capture are shown in the on-page HUD instead of failing silently.

### Added
- Headless Chromium test that loads the built extension, starts a capture on a local page and fails on any `chrome-extension://` fetch from the page.

## [1.1.8] - 2026-12-16

### Fixed
- Chrome Web Store rejected v1.1.7 (violation Blue Argon: remotely hosted code in a Manifest V3 item). The bundle carried the tesseract.js default `workerPath` on jsDelivr, and the prebuilt worker carried the default `corePath` on jsDelivr. Neither was used at runtime, but both are removed at build time now: an esbuild plugin replaces the tesseract.js browser `defaultOptions` module, and the worker copy drops the `tesseract.js-core` URL. All scripts and WASM ship inside the package.
- Language models that are not bundled (all except `eng` and `rus`) are still downloaded on demand from jsDelivr as `.traineddata` data files, which the Manifest V3 remote-code rules allow.

### Added
- `verify-cws.mjs` fails if the store package references remotely hosted code (`.js`, `.mjs`, `.wasm` URLs or CDN hosts); the only allowed CDN reference is the language-data base `@tesseract.js-data`.
- New test `test/no-remote-code.test.mjs` checks the built extension the same way.

### Changed
- `docs/MICROSOFT_EDGE_ADDONS.md`: the permission justification no longer claims a `downloads` permission.
- New test: every permission in the manifest must be backed by an API call in `src/`, and `chrome.downloads` must stay out of both.

## [1.1.7] - 2026-12-14

### Fixed
- Removed the unused `downloads` permission from the manifest. Chrome Web Store rejected v1.1.6 (violation Purple Potassium: "Requesting but not using the following permission(s): downloads"); exports never used `chrome.downloads`, they use a download link on a blob URL. Permissions are now `storage`, `unlimitedStorage`, `activeTab`, `scripting`.

### Added
- Microsoft Edge Add-ons store link with the official badge and listing description on the website (all 18 locales, hero and installation sections) and in the README (18 languages).
- Test that every built home page and README links the store page and ships the badge image.
- Navigation link to the Installation section on all 18 home pages.
- Installation section reworked: the Microsoft Edge Add-ons store is now the first option, the manual ZIP steps follow under their own heading, and the build-from-source link points to the matching README section on GitHub.
- `llms.txt` for agents, `SoftwareApplication` JSON-LD and a Twitter card on every home page; meta descriptions now mention Microsoft Edge and Chromium and stay within 160 characters.
- Tests for the navigation link, section order, GitHub build link, JSON-LD and `llms.txt`.
- Hero primary action is now the official Microsoft Edge Add-ons badge (localized, loaded with high priority); the note under it now says Microsoft Edge installs in one click and sends Chrome, Brave, Arc and Vivaldi users to the Installation section instead of straight to the ZIP.
- Open Graph preview image (`og-image.png`, 1200×630) and `twitter:image` on every home page.
- Comparison caption now cites the current README version (rows re-checked against the README and TextMuncher pricing on 2026-12-14).
- SEO: page titles now say "Free OCR Extension for Edge & Chrome" in all 18 languages; the H1 opens with a descriptive line (local OCR browser extension, TXT/PDF/Markdown); How it works, Installation and FAQ headings use plain search terms.
- `FAQPage` JSON-LD, `og:site_name`, large Twitter card and `<lastmod>` in `sitemap.xml`.
- Bing Webmaster Tools ownership meta tag (`msvalidate.01`) in the `<head>` of every home page.
- Removed the unused legacy templates `site/index.html`, `site/privacy/index.html`, `site/terms/index.html`, `site/extract/index.html` and `site/sitemap.xml`; tests now check the rendered pages instead.

## [1.1.6] - 2026-12-05

### Security
- EPUB text extraction hardening from GitHub code scanning (CodeQL): HTML tags are stripped repeatedly until stable, `<script>`/`<style>`/`<head>` blocks with whitespace or attributes in the closing tag are removed, and `&amp;` is decoded last to avoid double unescaping.
- CI workflow now runs with a read-only `GITHUB_TOKEN` (`permissions: contents: read`).

### Fixed
- Regression from the code scanning patch: nested tags inside EPUB headings (`<h1><span>…</span></h1>`) and OPF metadata (`dc:title`, `dc:creator`, `dc:language`) leaked into the output as `span class="…"` text. They are now fully stripped.

### Added
- Regression test for nested tags in EPUB headings and metadata.

## [1.1.5] - 2026-12-05

### Added
- Visible build version (`v1.1.5`) in the extension popup, extension OCR Studio, and public web Studio.
- Build scripts inject `manifest.json` version into both bundles; website installation steps use a `{version}` placeholder in all 18 locales, so the release ZIP filename updates automatically.
- Tests for version injection, runtime manifest fallback, locale placeholders and built outputs.

## [1.1.4] - 2026-12-05

### Fixed
- On-demand OCR languages (Latvian, German, French and others) failed with a 404 because v1.1.3 disabled gzip for every language. jsDelivr hosts only `.traineddata.gz`, so gzip is now enabled for downloaded languages and disabled only for the bundled uncompressed `eng` and `rus` models.

### Added
- Regression test that keeps gzip enabled for jsDelivr language models.

## [1.1.3] - 2026-12-05

### Fixed
- Microsoft Edge Add-ons package: bundled English and Russian Tesseract models are now stored as uncompressed `.traineddata` files, and the Studio loads them with `gzip: false`. Partner Center rejects nested compressed files, including `.traineddata.gz`.
- The shared web Studio uses the same uncompressed local models, so extension and website behavior remain identical.

### Added
- Store package verification rejects nested archives and gzip-compressed OCR models before upload.


## [1.1.2] - 2026-12-02

### Changed
- Extension display name updated to `PageMuncher — OCR & Text Extractor for Kindle & Web Readers` (59 characters, within the 75-character Chrome Web Store limit, using Amazon's referential `for` phrasing and reflecting universal web-reader support).
- Rebuilt Chrome Web Store release package (`pagemuncher-cws-v1.1.2.zip`) to include the `src/shared/i18n.js`, `src/shared/runtime.js`, and `src/studio/studio.js` updates landed after `v1.1.1`.
- Added automated test coverage enforcing the 75-character Chrome Web Store `manifest.name` limit in `test/legal.test.mjs`.

### Fixed
- Replaced the unrendered `{hint}` placeholder in the popup "Max pages" label in all 18 UI locales with an explicit translated "0 = no limit" explanation.

## [1.1.1] - 2026-12-02

### Added
- Bundled `LiberationSans-Regular.ttf` (SIL OFL 1.1) in `assets/fonts/` so `npm run build` works identically on Linux, macOS, Windows, and GitHub Actions without system font dependencies.
- GitHub repository files: English `README.md` + 17 localized READMEs in `docs/README.<lang>.md` (all 18 UI languages with cross-links), `LICENSE` (MIT), `THIRD_PARTY_NOTICES.md`, `CONTRIBUTING.md`, `CHANGELOG.md`, `.gitignore`, and GitHub Actions workflows (`ci.yml`, `release.yml`).
- Public website (`site/`) and build script (`npm run build:site` → `dist/site/`) for Cloudflare Pages (`pagemuncher.org`): landing page with EN/RU copy and 18-language switcher, live local-first OCR Studio at `/extract/` sharing `src/studio/studio.js` via `src/shared/runtime.js`, `/privacy/`, `/terms/`, CSP `_headers`, `robots.txt`, `sitemap.xml`, Pages Function `site/functions/[[path]].js`, and `docs/DEPLOY.md`.
- Public Terms of Use at `/terms/`, updated privacy disclosures for local storage and optional Vision AI, Chrome Web Store User Data Policy / Limited Use statement, and legal notices in the web Studio, landing page and all 18 READMEs.
- `npm run pack:cws` and `npm run verify:cws` producing `dist/cws/pagemuncher-cws-v<version>.zip` with `manifest.json` at the archive root, bundled license files, and a separate `128x128` store icon with transparent padding; plus `docs/CHROME_WEB_STORE.md` and automated legal/CWS metadata tests.

### Fixed
- Restored missing `studio.textTab` localization key across all 18 UI locales and added an automated test verifying every `data-i18n*` attribute in HTML exists in `en.json`.

### Changed
- Extension display name updated to `PageMuncher — OCR & Text Extractor for Kindle`; manifest short description is 114 characters and avoids competing brand names.
- Default fallback UI locale for unrecognized browser languages changed from `ru` to `en` (all 18 supported languages continue to auto-detect from `navigator.languages`).
- Removed 5 unused duplicate locale alias JSON files (`eng.json`, `lv.json`, `pt.json`, `nb.json`, `nn.json`) already handled via `BROWSER_TO_TESSERACT` mapping in `src/shared/i18n.js`.

## [1.1.0] - 2026-12-01

### Added
- Full local-first i18n for popup, OCR Studio, and capture HUD across 18 languages (`ru`, `en`, `lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`).
- Automatic browser language detection via `navigator.languages` and manual language selector in popup and OCR Studio header, persisted in `chrome.storage.local`.
- Automated i18n unit tests verifying locale resolution, key parity with `en.json`, and non-empty strings.

## [1.0.0] - 2026-12-01

### Added
- Initial release of PageMuncher (Manifest V3 Chrome extension).
- Unlimited Kindle Cloud Reader auto-capture across 20 `read.amazon.*` domains with 6 page-turn strategies, spread splitting, LTR/RTL support, FNV-1a deduplication, and IndexedDB resume.
- Universal web-reader capture mode (keyboard or CSS selector).
- Built-in local OCR Studio powered by Tesseract.js v6 WASM (4–6 parallel workers) with offline `eng` + `rus` models and on-demand caching for 16 additional languages.
- Direct EPUB extraction (Structured Markdown & Raw Plain Text) plus screenshot/ZIP import.
- Damage detector and optional BYOK Vision AI re-read (off by default; Ollama, Gemini, OpenRouter, OpenAI, custom endpoints).
- Export to clipboard (with token estimate), `.TXT`, `.MD`, Searchable Unicode `.PDF`, and `.ZIP`.
