# Chrome Web Store submission

This guide covers the technical and listing preparation. It does not replace Google's current requirements or legal review.

## Package

Run:

```bash
npm ci
npm test
npm run pack:cws
```

The output is `dist/cws/pagemuncher-cws-v<version>.zip`. The script validates that the built extension exists and puts `manifest.json` at the ZIP root. Do not upload `dist/pagemuncher-*.zip` (sideloading package) or the source tarball to the Chrome Web Store.

The generated package includes `LICENSE.txt`, `THIRD_PARTY_NOTICES.txt` and the bundled Liberation Font license. A separate store-listing icon is written to `dist/cws/store/icon-128.png` with a transparent 16-pixel padding around 96x96 artwork. The manifest short description is checked against the 132-character limit by `test/legal.test.mjs`. Run `npm run verify:cws` to check the generated archive structure and required license files.

## Before submitting

- Publish `https://pagemuncher.org/privacy/` and `https://pagemuncher.org/terms/`, and make sure both load without login.
- Verify that all public GitHub links resolve to `https://github.com/vinogradovnet/PageMuncher`.
- Provide a real support contact in the Dashboard and replace the temporary contact wording on the legal pages if a dedicated address is preferred.
- Prepare at least one 1280x800 or 640x400 screenshot from the real interface.
- Register a Developer account with 2-Step Verification and pay the one-time registration fee.

## Privacy declarations

- Single purpose: local OCR and text export from pages and documents the user chooses to process.
- Remote code: No. OCR workers, libraries and fonts are bundled. Language models are data, not executable JavaScript.
- Data usage: follow the actual declarations. Documents remain in browser storage unless the user explicitly enables Vision AI. Optional endpoint requests and language-model downloads must be disclosed accurately.
- User Data Policy: the published privacy page includes the Chrome Web Store User Data Policy and Limited Use statement.
- Do not claim that no network requests occur: optional language downloads and Vision AI can make requests.

## Permissions justification

Explain each requested permission by its user-facing feature. Keep declarations aligned with the manifest and code. Host access to Amazon reader domains and to the two Cambridge GO hosts (`www.cambridge.org` and `elevate-s3.cambridge.org`, where the reader frame lives) is for the optional capture feature; do not describe the extension as downloading protected book files or bypassing DRM.

## Review notes

Give the reviewer a self-contained test that does not require an Amazon login: open the web OCR Studio, upload a PNG containing printed text, run OCR, and export TXT or PDF. Explain that Kindle capture is an optional, user-initiated feature on pages the user is authorized to access.

## Listing copy direction

Approved name direction: `PageMuncher — OCR & Text Extractor for Kindle & Web Readers`.

Use compatibility wording such as “capture pages in Kindle for Web” and include the notice that the project is not affiliated with Amazon. Do not use a competitor's brand in metadata or keyword fields. Keep claims accurate: OCR is local by default, but language-model downloads and optional Vision AI involve third-party endpoints.
