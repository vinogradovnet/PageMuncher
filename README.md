# PageMuncher

**Free, unlimited, local-first Chrome extension (Manifest V3) alternative to [TextMuncher](https://textmuncher.com/).**

**Languages:** **English** · [Русский](docs/README.ru.md) · [Latviešu](docs/README.lv.md) · [Deutsch](docs/README.de.md) · [Français](docs/README.fr.md) · [Español](docs/README.es.md) · [Italiano](docs/README.it.md) · [Português](docs/README.pt.md) · [Nederlands](docs/README.nl.md) · [Polski](docs/README.pl.md) · [Čeština](docs/README.cs.md) · [Українська](docs/README.uk.md) · [Svenska](docs/README.sv.md) · [Dansk](docs/README.da.md) · [Norsk](docs/README.no.md) · [Suomi](docs/README.fi.md) · [Türkçe](docs/README.tr.md) · [日本語](docs/README.ja.md)

[![Available in the Chrome Web Store](site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd) [![Get it from Microsoft Edge](site/assets/edge-badge/en.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

[Changelog](CHANGELOG.md) · [Contributing](CONTRIBUTING.md) · [Third-Party Notices](THIRD_PARTY_NOTICES.md) · [License (MIT)](LICENSE)

PageMuncher automates page capture in Kindle Cloud Reader and other web readers, runs parallel in-browser OCR with Tesseract.js v6 (WASM), extracts EPUB files directly, and exports clean **TXT**, **Markdown**, **Searchable PDF**, or **ZIP** archives — with **no page limits, no subscriptions, no accounts, and zero telemetry**.

> **Legal & Fair Use Notice**
> Use PageMuncher only for personal study, note-taking, accessibility, and books you legally own or have permission to copy. PageMuncher does **not** strip DRM or download protected book files; it automates screen capture of pages already rendered in your browser and runs local OCR on your machine.

## Legal notices and terms

PageMuncher is provided under the [MIT License](LICENSE). That license applies to the PageMuncher source code, not to documents processed by the software. Bundled third-party components remain under their respective licenses; see [Third-Party Notices](THIRD_PARTY_NOTICES.md).

You are responsible for having the necessary rights to access, capture, reproduce, convert and export any document you process. Ownership of a copy or a reading subscription does not by itself grant reproduction or redistribution rights. Do not use PageMuncher to infringe copyright, violate applicable law or a service's terms, bypass DRM or other access controls, evade paywalls or login restrictions, or redistribute protected content without authorization. PageMuncher does not grant rights in the material you process.

Full policies are published on the project website:

- [Privacy Policy](https://pagemuncher.org/privacy/)
- [Terms of Use](https://pagemuncher.org/terms/)

PageMuncher is independent and is not affiliated with, endorsed by or authorized by Amazon, Google, OverDrive or other website or service operators. Product names are used only to describe compatibility. OCR results may contain errors; verify important text and retain your originals. Browser storage is not a backup.

**THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. TO THE MAXIMUM EXTENT PERMITTED BY LAW, THE AUTHORS AND COPYRIGHT HOLDERS ARE NOT LIABLE FOR ANY CLAIM, DAMAGES, DATA LOSS OR OTHER LIABILITY ARISING FROM THE SOFTWARE OR ITS USE.**

## PageMuncher vs TextMuncher

| Feature | TextMuncher | PageMuncher |
| --- | --- | --- |
| Page limit | 30 pages free; Pro $9.99/mo or $48/yr | **Unlimited (free forever)** |
| Account / login required | Yes (for full workflow & Pro) | **No** |
| Local OCR engine | Tesseract.js (4 workers, 17 languages) | **Tesseract.js v6 (4–6 workers, 18 languages)** |
| Works completely offline | Requires web app (`textmuncher.com/extract`) | **Yes** (`eng` + `rus` bundled offline; 16 more cached in IndexedDB) |
| Kindle Cloud Reader auto-capture | Yes | **Yes** (20 Amazon domains, 6 page-turn strategies, spread split, LTR/RTL, resume) |
| Generic web readers | No | **Yes** (keyboard or CSS selector: Libby, Google Play Books, web PDFs) |
| Direct EPUB extraction | Yes (Structured / Raw) | **Yes** (Structured Markdown / Raw Plain Text) |
| Damaged-page re-read (Quality Mode) | Paid cloud (Claude Vision) | **Optional BYOK** (off by default: local Ollama, Gemini, OpenRouter, OpenAI, custom endpoint) |
| Export formats | Copy, `.TXT`, Searchable `.PDF` | **Copy (+ token count), `.TXT`, `.MD`, Searchable `.PDF` (Unicode), `.ZIP`** |
| Interface languages | English | **18 UI languages** (auto-detected + manual switch) |
| License | Proprietary | **MIT** |

## Features

- **Unlimited Kindle Cloud Reader Auto-Capture (`read.amazon.*`)**
  - Supports all 20 regional Amazon Kindle Cloud Reader domains.
  - Multi-strategy page-turn probing (keyboard events, pointer clicks, edge clicks) that selects the first strategy producing a pixel-signature change.
  - Waits for `<img>` decoding, deduplicates pages by FNV-1a pixel fingerprint, supports resume via IndexedDB, auto-splits 2-page spreads at the center gutter, supports LTR and RTL (manga/Japanese), and captures native screen-reader text layers when present.
- **Cambridge GO Reader Auto-Capture (`www.cambridge.org/go/ereader`)**
  - Scrolls each section with `PageDown` and opens the next one with `ArrowRight` (Next button as fallback); every screen is cut at a text-line or image boundary, so no line is split or repeated.
  - Pages are screenshots, so the book keeps its layout, figures and tables; text is recognised by OCR in the Studio.
- **Universal Web Reader Mode**
  - Capture any web reader using keyboard keys (`ArrowRight`, `ArrowLeft`, `PageDown`, `Space`) or a custom CSS selector for the "Next" button.
- **Built-in Local OCR Studio**
  - 4 parallel Tesseract.js v6 WASM workers by default (configurable up to 6).
  - **English (`eng`)** and **Russian (`rus`)** language models are bundled inside the extension for 100% offline OCR.
  - **16 additional languages** (`lav`, `deu`, `fra`, `spa`, `ita`, `por`, `nld`, `pol`, `ces`, `ukr`, `swe`, `dan`, `nor`, `fin`, `tur`, `jpn`) download on demand and cache locally in IndexedDB.
  - **Direct EPUB extraction** (no OCR needed) via JSZip: `Structured (Markdown)` and `Raw Plain Text`.
  - **Manual import** of screenshots (`PNG`, `JPG`, `WEBP`) and `ZIP` archives.
- **Damage Detector + Optional BYOK Vision Re-read**
  - Automatically flags low-confidence, garbled, or short OCR pages.
  - Optionally re-reads **only flagged pages** through your own Vision model (off by default): local **Ollama** (`qwen2.5vl:7b`), **Gemini**, **OpenRouter**, **OpenAI**, or any OpenAI-compatible gateway in Hybrid Mode (image + OCR draft).
- **One-Click Export**
  - Copy cleaned text to clipboard (ready for ChatGPT / Claude / NotebookLM) with word, character, and token estimates.
  - `.TXT` and `.MD` (Markdown) with dehyphenation and Kindle header/footer cleanup.
  - **Searchable `.PDF`** with invisible Unicode text layer (`Liberation Sans` TTF subsetted via `pdf-lib` + `@pdf-lib/fontkit`, supporting Latin, Cyrillic, and Baltic diacritics) in Original, A4, or US Letter page size.
  - `.ZIP` bundle containing all page images and OCR text files.
- **18 UI Languages (Offline)**
  - Popup, OCR Studio, and capture HUD are translated into 18 languages: English, Russian, Latvian, German, French, Spanish, Italian, Portuguese, Dutch, Polish, Czech, Ukrainian, Swedish, Danish, Norwegian, Finnish, Turkish, and Japanese.
  - Automatically matches `navigator.languages` on first run and provides a manual selector in both the popup and OCR Studio header (saved in `chrome.storage.local`).

## Privacy & Permissions

- **Zero telemetry, zero external servers by default.** Everything stays in your browser's IndexedDB.
- External network requests happen **only** when you explicitly:
  1. Select one of the 16 non-bundled OCR languages (downloads the Tesseract `.traineddata.gz` once and caches it locally).
  2. Enable the optional BYOK Vision AI re-read (sends only the flagged page image to the endpoint you configure — or stays 100% local with Ollama).
- `host_permissions` cover the 20 `read.amazon.*` domains for Kindle Cloud Reader capture and two Cambridge GO hosts (`www.cambridge.org`, `elevate-s3.cambridge.org`): the Cambridge reader shows the book in a frame from `elevate-s3.cambridge.org`, which the click-time `activeTab` grant does not cover.
- `optional_host_permissions` (`https://*/*`, `http://localhost/*`, `http://127.0.0.1/*`) are requested only if you use Universal Web Reader mode or a custom Vision API endpoint.

## Installation (Chrome / Edge / Brave / Arc)

### Install from the Chrome Web Store

[![Available in the Chrome Web Store](site/assets/cws-badge/chrome-web-store.png)](https://chromewebstore.google.com/detail/pagemuncher-%E2%80%94-ocr-text-ex/lmfhdhegccdaenkbejhcccnohbfemfcd)

For Chrome, Brave, Arc, Vivaldi and other Chromium browsers. Updates install automatically.

### Install from Microsoft Edge Add-ons

[![Get it from Microsoft Edge](site/assets/edge-badge/en.png)](https://microsoftedge.microsoft.com/addons/detail/pagemuncher-%E2%80%94-ocr-text-/bphlkpbicpldmeeekjdkignchhmhofll)

PageMuncher — OCR & Text Extractor for Kindle & Web Readers. Free, local OCR, 18 languages, no account.

### Option 1: Prebuilt ZIP (Manual Installation)

1. Download `pagemuncher-v<version>.zip` from [Releases](../../releases).
2. Extract it to a permanent folder (do not delete this folder — Chrome loads the extension from it).
3. Open `chrome://extensions/`.
4. Enable **Developer mode** (top right).
5. Click **Load unpacked** and select the extracted `pagemuncher/` folder (the one containing `manifest.json`).
6. Pin **PageMuncher** to your toolbar.

### Option 2: Build from Source

Requires **Node.js >= 20**.

```bash
git clone https://github.com/vinogradovnet/PageMuncher.git
cd PageMuncher
npm ci
npm test
npm run pack
```

Load `dist/extension/` in `chrome://extensions/` via **Load unpacked**, or distribute `dist/pagemuncher-v<version>.zip`.

## Quick Start

1. Open a book in [Kindle Cloud Reader](https://read.amazon.com/) (single-column layout is cleanest, though 2-page spreads are auto-split).
2. Click the **PageMuncher** icon → set max pages (`0` = full book) → click **Start / Resume Capture**.
3. When capture finishes, click **Open OCR Studio & Export**.
4. Choose OCR language(s) (e.g., `English`, `Русский`, or `English + Русский`) → click **Run OCR**.
5. Copy text or export `.TXT`, `.MD`, **Searchable `.PDF`**, or `.ZIP`.

## Project Structure

```text
pagemuncher/
├── assets/fonts/           # Bundled LiberationSans-Regular.ttf (SIL OFL 1.1) for Searchable PDF
├── docs/                   # Localized README translations (17 languages)
├── src/
│   ├── background/         # MV3 service worker (messaging, Studio tab, badge)
│   ├── content/            # Kindle DOM selectors (dom.js), turn probing, capture & HUD
│   ├── popup/              # Extension popup UI
│   ├── studio/             # Built-in local OCR Studio & export workbench
│   └── shared/             # IndexedDB, EPUB, text cleanup, Searchable PDF, Vision BYOK, i18n
│       └── locales/        # 18 bundled UI translation JSON files
├── test/                   # Node native test suite (`node --test`)
├── build.mjs               # esbuild bundler + icon/vendor/locale/font packager
├── pack.mjs                # Distributable ZIP generator
└── manifest.json           # Chrome Manifest V3
```

## License

MIT — see [LICENSE](LICENSE) and [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

## Chrome Web Store

See [docs/CHROME_WEB_STORE.md](docs/CHROME_WEB_STORE.md) for package and submission preparation.

The Chrome Web Store package is generated separately with `npm run pack:cws`. It writes `dist/cws/pagemuncher-cws-v<version>.zip` with `manifest.json` at the archive root, as required by the Chrome Web Store. Do not upload the sideloading ZIP or source archive.
