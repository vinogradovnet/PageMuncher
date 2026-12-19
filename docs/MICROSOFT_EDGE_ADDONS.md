# Microsoft Edge Add-ons submission

Use the same store package format as the Chrome Web Store. Microsoft Edge rejects packages that contain nested compressed files, including `.gz`, so the bundled `eng` and `rus` Tesseract models are shipped uncompressed and loaded with `gzip: false`; on-demand languages downloaded from jsDelivr at runtime are not part of the ZIP. Recheck the current [publishing requirements](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/publish-extension) and [developer registration rules](https://learn.microsoft.com/en-us/microsoft-edge/extensions/publish/create-dev-account) before submission.

## Package

```bash
npm ci
npm test
npm run pack:edge
npm run verify:edge
```

Output: `dist/cws/pagemuncher-cws-v<version>.zip`. `manifest.json` is at the archive root. `pack:edge` generates `_locales/*/messages.json` for all 18 interface languages, so Partner Center detects the same languages. The package contains no store screenshots, logos, or other non-runtime assets.

The manifest name is localized from `_locales/en/messages.json`:

> PageMuncher — OCR & Text Extractor for Kindle & Web Readers

Partner Center reads the name and short description from the manifest and makes those fields read-only. To change them, update the locale messages and upload a new package. Do not upload `dist/pagemuncher-v*.zip` (the sideloading archive) or the source tarball.

## Account

Register a Partner Center developer account whose Primary Owner is a personal Microsoft account (MSA). Work/school accounts cannot register. Registration is free.

Choose **Individual** for an unincorporated developer or **Company** for a registered organization. Country/region and account type cannot be changed after enrollment. Company verification requires documents and an approver and can take days to weeks. Publisher display name: maximum 50 characters.

## Availability and properties

- Visibility: **Public**, or **Hidden** for direct-link-only distribution.
- Markets: all markets unless there is a specific reason to restrict them.
- Category: **Productivity** (confirm in the current Partner Center category list).
- Website: `https://pagemuncher.org/`
- Support contact: use the owner's confirmed public support address, or `https://github.com/vinogradovnet/PageMuncher/issues` if email support is not offered.
- Mature content: leave unchecked.

## Single purpose

> PageMuncher helps users capture or upload pages and documents they are authorized to process, recognize text locally in the browser, edit the results, and export them as TXT, Markdown, searchable PDF, or ZIP. An optional user-configured Vision AI mode can re-read flagged pages.

## Permission justification

- **storage and unlimitedStorage:** Save the interface language, locally processed books, page images, OCR results, and optional Vision settings in browser storage. Images and OCR output can exceed the default storage quota.
- **activeTab:** Request temporary access to the active reader tab when the user opens the popup and starts capture, so PageMuncher can read the current page title and detect the reader.
- **scripting:** Inject the bundled capture script into the active tab after the user explicitly starts capture, including Universal mode on a reader the user has granted access to.
- **No `downloads` permission:** exports (TXT, Markdown, searchable PDF, ZIP) are saved through a download link on a blob URL, so the extension does not request `downloads`.
- **host_permissions for regional read.amazon.com domains:** Detect and capture pages in Kindle Cloud Reader only when the user starts the optional capture flow. PageMuncher does not bypass DRM, download protected book files, or access the user's Amazon account.
- **host_permissions for www.cambridge.org and elevate-s3.cambridge.org:** Capture the Cambridge GO web reader only when the user starts the optional capture flow. The reader page is on www.cambridge.org and shows the book in a frame from elevate-s3.cambridge.org; activeTab does not cover that frame. PageMuncher scrolls the reader and takes screenshots of what it shows; it does not download book files or access the user's account.
- **optional_host_permissions for https://*/*, localhost, and 127.0.0.1:** Enable Universal mode on another reader only after the user grants access. Localhost and loopback permissions support optional local Ollama or other user-controlled Vision endpoints; no background request is made to these hosts.

Request only permissions actually present in the uploaded manifest. Remove unused declarations before uploading a new package.

## Remote code

**No, I am not using remote code.** JavaScript, WebAssembly OCR workers, fonts, and bundled language models ship inside the package. Downloadable OCR language models are data, not executable JavaScript. Do not describe optional Vision API responses as remote code.

## Data usage

Disclose the following accurately in the Dashboard checkboxes and keep them aligned with `https://pagemuncher.org/privacy/`:

- Documents are processed and stored locally in the browser by default: page images, EPUB/ZIP input, recognized text, metadata, Vision settings, and interface language.
- English and Russian OCR models are bundled. Selecting another OCR language downloads its Tesseract language model from jsDelivr, which receives the user's IP address and browser user agent and may cache the model locally.
- Vision AI is disabled by default. When the user explicitly enables it, PageMuncher sends the selected page image and, in Hybrid mode, draft OCR text to the user-configured endpoint. An API key, if supplied, is stored locally in IndexedDB without encryption by PageMuncher.
- Optional endpoints can be remote providers such as Google, OpenRouter, or OpenAI, or a local Ollama server. The provider's own privacy terms apply to data sent there.
- No analytics, advertising cookies, telemetry, document sale, or use of document contents for advertising.
- The extension and website have separate browser storage. Uninstalling or clearing browser data can permanently delete local books.

Privacy Policy URL: `https://pagemuncher.org/privacy/`

## Store listing copy

For **each** of the 18 languages detected in the package, provide a description and logo. The description must be 250–10,000 characters. The following is English copy; translate it for every other detected locale or use Partner Center's duplication feature only where the language truly applies.

> Turn web-reader pages, screenshots, ZIP archives, and EPUB files into editable, searchable text. PageMuncher captures pages only when you start the process, recognizes text locally with Tesseract.js, and exports TXT, Markdown, searchable PDF, or ZIP.
>
> Local OCR works without an account and has no page counter. English and Russian models are included; additional OCR languages can be downloaded from jsDelivr. Optional Quality Mode can send selected page images and draft OCR text to a Vision AI endpoint that you configure. It is disabled by default and is not required for local OCR.
>
> Use only content you have the right to process. PageMuncher does not bypass DRM and is not affiliated with Amazon or other reader services. OCR can contain errors, so verify important text. Browser storage is not a backup: export anything you want to keep.

Search terms: `OCR, text recognition, searchable PDF, EPUB, Markdown, web reader, local OCR`

Do not add competitor brands to the name, description, or search terms.

## Assets

- Extension logo: square PNG, recommended **300 x 300**, minimum 128 x 128. Generate from the current icon; do not upload the 128-pixel padded Chrome icon as the only artwork.
- Optional promotional tiles: small 440 x 280; large 1400 x 560 PNG.
- Screenshots: up to 6, exactly **1280 x 800** or **640 x 480**. Use the real extension UI and real OCR output. Do not present the website's illustrated OCR animation as an actual recognition result. Avoid cropped controls and unreadable text.
- Optional YouTube video must follow the extension policies and have advertisements turned off.

The Edge submission set in `.raw/pagemuncher/edge-submission-2026-12-04/` contains three reviewed 1280 x 800 RGB screenshots captured from the real extension, plus a 300 x 300 store icon. The source captures and run evidence are in `.raw/pagemuncher/edge-assets-2026-12-04/raw/`. Do not use the older `store-screenshots-v1.1.2` compositions: they contain cropped controls and an illustrated OCR slide rather than an actual recognition result.

## Notes for certification

> PageMuncher is a Manifest V3 extension. No account is required for the core OCR test.
>
> 1. Open the extension's OCR Studio from the toolbar, or open `https://pagemuncher.org/extract/` for the equivalent web interface.
> 2. Choose **Choose files** and upload a PNG or JPG containing printed English text. A short self-authored sample is sufficient.
> 3. Select English (`eng`), choose one worker if needed, and click **Start OCR**.
> 4. Wait for completion. Review the recognized text in **Combined text**, open a page to compare it with the source image, and edit the text if desired.
> 5. Export TXT or searchable PDF and verify that the download succeeds.
>
> No Amazon login is needed for this test. Kindle Cloud Reader capture is an optional, user-initiated feature on pages the reviewer is authorized to access; it does not bypass DRM or retrieve protected book files. Vision AI is optional and disabled by default. Do not send test documents to a remote provider.

## Submission and updates

1. In Partner Center, choose the **Edge** workspace and **Create new extension**.
2. Upload the store ZIP and resolve any package validation errors.
3. Complete Availability, Properties, Privacy, and Store listings for every detected language.
4. Add Notes for certification and click **Publish**.
5. Certification can take up to seven business days. After approval, the status becomes **In the Store**.
6. For updates, increment the manifest version, rebuild, verify, and submit a new package with change notes.

Submission, publication, and updates are external side effects and require the owner's explicit approval. Do not upload or publish automatically.
