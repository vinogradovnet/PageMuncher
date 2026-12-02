# Deploy PageMuncher website to Cloudflare Pages

The repository contains both the Chrome extension and the public website. Cloudflare Pages builds the website directly from GitHub; the domain `pagemuncher.org` is registered at Cloudflare Registrar.

## Repository

Canonical repository: `https://github.com/vinogradovnet/PageMuncher`. Make sure public links in `site/` point to it before deploying.

## Build settings

In Cloudflare Pages, create a project connected to the PageMuncher GitHub repository:

- **Framework preset:** None
- **Build command:** `npm ci && npm run build:site`
- **Build output directory:** `dist/site`
- **Production branch:** `main`
- **Node.js version:** 20 or newer

Cloudflare runs the build command, then publishes the contents of `dist/site`. Do not upload the repository root or `dist/extension`.

## Static localized pages (18 languages)

`build-site.mjs` generates 72 static HTML pages at build time — 4 routes (`/`, `/extract/`, `/privacy/`, `/terms/`) across all 18 supported languages:

- English is served at the root: `/`, `/extract/`, `/privacy/`, `/terms/`.
- The other 17 languages (`ru`, `lv`, `de`, `fr`, `es`, `it`, `pt`, `nl`, `pl`, `cs`, `uk`, `sv`, `da`, `no`, `fi`, `tr`, `ja`) are generated statically under `/<lang>/`, `/<lang>/extract/`, `/<lang>/privacy/`, and `/<lang>/terms/`.
- Each generated HTML page includes the exact `<html lang="...">`, self-referencing `<link rel="canonical">`, reciprocal `hreflang` alternates for all 18 languages plus `x-default`, pre-rendered indexable text, and localized internal links.
- Non-English `/<lang>/privacy/` and `/<lang>/terms/` pages include a governing-language notice linking to the legally controlling English version (`/privacy/` and `/terms/`).
- All `/<lang>/extract/` pages share a single copy of `/extract/studio.js`, CSS, Tesseract WASM/language assets, and locale JSONs via `data-asset-base="/extract/"`.
- No Cloudflare Pages Function is required: everything is served directly as static assets, and `site/_redirects` redirects `/en/...` requests with HTTP `301` to the canonical root English URLs.
- `dist/site/sitemap.xml` is generated automatically with all 72 URLs and `xhtml:link` `hreflang` alternates.

## Custom domain

1. Open the Pages project → **Custom domains**.
2. Add `pagemuncher.org` and `www.pagemuncher.org`.
3. Cloudflare creates the DNS records and TLS certificate because the zone is already active.
4. After deployment, verify `https://pagemuncher.org/`, `/extract/`, `/privacy/`, `/terms/`, and localized routes such as `/ru/`, `/ru/extract/`, `/ru/privacy/`, and `/ru/terms/`.

## Security headers

`site/_headers` is copied into the build output. It enables WASM execution, local workers, and connections to the Tesseract model CDN and user-configured HTTPS Vision endpoints. It does not allow remote scripts.

## Local preview

```bash
npm ci
npm run build:site
python3 -m http.server 8765 --directory dist/site
```

Open `http://127.0.0.1:8765/` or `http://127.0.0.1:8765/ru/`. This static preview does not apply `_headers` or `_redirects`; use `wrangler pages dev dist/site` for a full local Cloudflare preview.

## Deploy without GitHub

```bash
npx wrangler pages deploy dist/site --project-name=pagemuncher
```

This is useful for an initial preview. Connecting the GitHub repository afterwards makes future pushes deploy automatically.
