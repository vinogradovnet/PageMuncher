# Deploy PageMuncher website to Cloudflare Pages

The repository contains both the Chrome extension and the public website. Cloudflare Pages builds the website directly from GitHub; the domain `pagemuncher.org` is registered at Cloudflare Registrar.

## Before first deploy

Replace the placeholder `OWNER` in `site/index.html` GitHub links (`https://github.com/OWNER/pagemuncher`) with your GitHub username or organization after creating the repository.

## Build settings

In Cloudflare Pages, create a project connected to the PageMuncher GitHub repository:

- **Framework preset:** None
- **Build command:** `npm ci && npm run build:site`
- **Build output directory:** `dist/site`
- **Production branch:** `main`
- **Node.js version:** 20 or newer

Cloudflare runs the build command, then publishes the contents of `dist/site`. Do not upload the repository root or `dist/extension`.

## Custom domain

1. Open the Pages project → **Custom domains**.
2. Add `pagemuncher.org` and `www.pagemuncher.org`.
3. Cloudflare creates the DNS records and TLS certificate because the zone is already active.
4. After deployment, verify `https://pagemuncher.org/`, `/extract/`, and `/privacy/`.

## Pages Function

`site/functions/[[path]].js` serves the English landing page under locale prefixes (`/ru/`, `/lv/`, `/de/`, etc.) until localized website copy is published. It also preserves `/extract/` and `/privacy/` beneath those prefixes. The OCR Studio itself uses the bundled 18-language interface.

The Function is optional for the English site: without Pages Functions, `/`, `/extract/`, and `/privacy/` still work. Cloudflare includes `functions/` in the build output but does not publish it as static content.

## Security headers

`site/_headers` is copied into the build output. It enables WASM execution, local workers, and connections to the Tesseract model CDN and user-configured HTTPS Vision endpoints. It does not allow remote scripts.

## Local preview

```bash
npm ci
npm run build:site
python3 -m http.server 8765 --directory dist/site
```

Open `http://127.0.0.1:8765/`. This static preview does not execute Pages Functions or apply `_headers`; use `wrangler pages dev dist/site` for a full local Cloudflare preview.

## Deploy without GitHub

```bash
npx wrangler pages deploy dist/site --project-name=pagemuncher
```

This is useful for an initial preview. Connecting the GitHub repository afterwards makes future pushes deploy automatically.
