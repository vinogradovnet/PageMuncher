// Build script: bundles extension scripts with esbuild, copies offline OCR WASM + language models + Unicode PDF font, and generates PNG icons.

import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'dist', 'extension');
const OUT_DIR = path.join(ROOT, 'dist', 'cws');

function ensureDir(dir) {
  fs.mkdirSync(dir, { recursive: true });
}

function copyFile(src, dest) {
  ensureDir(path.dirname(dest));
  fs.cpSync(src, dest, { recursive: true });
}

// Minimal CRC32 + PNG encoder so icons are crisp, valid RGBA PNGs with zero extra deps.
function crc32(buf) {
  let c = 0xffffffff;
  for (let i = 0; i < buf.length; i++) {
    c ^= buf[i];
    for (let k = 0; k < 8; k++) {
      c = (c >>> 1) ^ (0xedb88320 & -(c & 1));
    }
  }
  return (c ^ 0xffffffff) >>> 0;
}

function pngChunk(type, data) {
  const typeBuf = Buffer.from(type, 'ascii');
  const lenBuf = Buffer.alloc(4);
  lenBuf.writeUInt32BE(data.length, 0);
  const crcBuf = Buffer.alloc(4);
  crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
  return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
}

function renderIconPng(size, inset = 0) {
  const artSize = size - inset * 2;
  const stride = size * 4 + 1;
  const raw = Buffer.alloc(stride * size);

  const radius = artSize * 0.22;
  const inRoundedRect = (x, y, x0, y0, w, h, r) => {
    const cx = Math.max(x0 + r, Math.min(x, x0 + w - r));
    const cy = Math.max(y0 + r, Math.min(y, y0 + h - r));
    const dx = x - cx;
    const dy = y - cy;
    return dx * dx + dy * dy <= r * r;
  };

  for (let y = 0; y < size; y++) {
    raw[y * stride] = 0; // filter None
    for (let x = 0; x < size; x++) {
      const idx = y * stride + 1 + x * 4;
      const nx = (x - inset + 0.5) / artSize;
      const ny = (y - inset + 0.5) / artSize;

      if (x < inset || x >= size - inset || y < inset || y >= size - inset || !inRoundedRect(x + 0.5, y + 0.5, inset, inset, artSize, artSize, radius)) {
        raw[idx] = 0; raw[idx + 1] = 0; raw[idx + 2] = 0; raw[idx + 3] = 0;
        continue;
      }

      // Indigo-to-blue gradient background
      let r = Math.round(29 + (37 - 29) * nx);
      let g = Math.round(78 + (99 - 78) * ny);
      let b = Math.round(216 + (235 - 216) * (1 - ny * 0.3));

      // Crisp white page silhouette with folded corner & green OCR scan bar
      const inPage = nx >= 0.24 && nx <= 0.76 && ny >= 0.17 && ny <= 0.83;
      const inFoldCut = nx > 0.60 && ny < 0.33 && (nx - 0.60) + (0.33 - ny) > 0.16;
      const inFoldTri = nx >= 0.60 && nx <= 0.76 && ny >= 0.17 && ny <= 0.33 && !inFoldCut;

      if (inPage && !inFoldCut) {
        if (inFoldTri) {
          r = 191; g = 219; b = 254;
        } else {
          r = 248; g = 250; b = 252;
          // Three text lines
          const inTextX = nx >= 0.32 && nx <= 0.68;
          const line1 = inTextX && ny >= 0.39 && ny <= 0.44;
          const line2 = inTextX && ny >= 0.50 && ny <= 0.55;
          const line3 = nx >= 0.32 && nx <= 0.58 && ny >= 0.61 && ny <= 0.66;
          if (line1 || line2 || line3) {
            r = 51; g = 65; b = 85;
          }
        }
      }

      // Bright green OCR scan line across the page
      if (nx >= 0.17 && nx <= 0.83 && ny >= 0.46 && ny <= 0.50) {
        r = 34; g = 197; b = 94;
      }

      raw[idx] = r;
      raw[idx + 1] = g;
      raw[idx + 2] = b;
      raw[idx + 3] = 255;
    }
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8; // bit depth
  ihdr[9] = 6; // RGBA
  ihdr[10] = 0; ihdr[11] = 0; ihdr[12] = 0;

  const idat = zlib.deflateSync(raw, { level: 9 });
  return Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    pngChunk('IHDR', ihdr),
    pngChunk('IDAT', idat),
    pngChunk('IEND', Buffer.alloc(0))
  ]);
}

// Chrome Web Store (Blue Argon) rejects packages that contain URLs of remotely
// hosted code, even dead defaults. tesseract.js ships a jsDelivr workerPath
// default; replace that module with a local one. studio.js always passes
// workerPath/corePath from vendor/tesseract.
const TESSERACT_DEFAULTS_SHIM = `'use strict';
const defaultOptions = require('../../constants/defaultOptions');
module.exports = { ...defaultOptions, workerPath: '' };
`;
const noRemoteTesseractDefaults = {
  name: 'no-remote-tesseract-defaults',
  setup(b) {
    b.onLoad({ filter: /tesseract\.js[\\/]src[\\/]worker[\\/]browser[\\/]defaultOptions\.js$/ }, (args) => {
      const original = fs.readFileSync(args.path, 'utf8');
      if (!original.includes('cdn.jsdelivr.net')) {
        throw new Error(`tesseract.js defaultOptions changed, review the shim: ${args.path}`);
      }
      return { contents: TESSERACT_DEFAULTS_SHIM, loader: 'js', resolveDir: path.dirname(args.path) };
    });
  }
};

// The content script runs in web pages, which cannot fetch chrome-extension://
// files that are not web-accessible. Compile the strings it uses (hud, status)
// of every UI locale into content.js instead of fetching locales/*.json.
const CONTENT_LOCALE_SECTIONS = ['hud', 'status'];
const contentLocales = {
  name: 'content-locales',
  setup(b) {
    b.onResolve({ filter: /^pagemuncher:content-locales$/ }, (args) => ({ path: args.path, namespace: 'pagemuncher' }));
    b.onLoad({ filter: /.*/, namespace: 'pagemuncher' }, () => {
      const dir = path.join(ROOT, 'src/shared/locales');
      const table = {};
      for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json')).sort()) {
        const base = path.basename(file, '.json');
        const code = base === 'rus' ? 'ru' : base;
        const data = JSON.parse(fs.readFileSync(path.join(dir, file), 'utf8'));
        table[code] = {};
        for (const section of CONTENT_LOCALE_SECTIONS) {
          if (!data[section]) throw new Error(`locales/${file}: missing section "${section}" used by content.js`);
          table[code][section] = data[section];
        }
      }
      return { contents: `export default ${JSON.stringify(table)};`, loader: 'js' };
    });
  }
};

// Remove the remote-code default (tesseract.js-core on jsDelivr) from the prebuilt
// Tesseract worker; studio.js always passes corePath from vendor/tesseract.
// The language-data default (@tesseract.js-data, .traineddata files) stays: it is
// data, not code, and is used for languages that are not bundled.
// Fails the build if the expected strings change after a tesseract.js update.
const WORKER_REMOTE_CODE_DEFAULT = '"https://cdn.jsdelivr.net/npm/tesseract.js-core@v"';
const WORKER_LANG_DATA_DEFAULT = '"https://cdn.jsdelivr.net/npm/@tesseract.js-data/"';
function stripWorkerCdnDefaults(source) {
  const count = source.split(WORKER_REMOTE_CODE_DEFAULT).length - 1;
  if (count !== 1) throw new Error(`Expected 1 occurrence of ${WORKER_REMOTE_CODE_DEFAULT} in tesseract worker, found ${count}`);
  const out = source.replace(WORKER_REMOTE_CODE_DEFAULT, '""');
  const leftovers = out.split('cdn.jsdelivr.net').length - 1;
  const dataRefs = out.split(WORKER_LANG_DATA_DEFAULT).length - 1;
  if (leftovers !== dataRefs || dataRefs !== 1) {
    throw new Error(`tesseract worker: unexpected cdn.jsdelivr.net references (${leftovers}, language data ${dataRefs})`);
  }
  return out;
}

async function run() {
  fs.rmSync(OUT, { recursive: true, force: true });
  ensureDir(OUT);

  const appVersion = JSON.stringify(JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8')).version);
  const versionDefine = { '__PAGEMUNCHER_VERSION__': appVersion };

  // 1. Bundle scripts
  await build({
    define: versionDefine,
    entryPoints: [path.join(ROOT, 'src/content/index.js')],
    bundle: true,
    format: 'iife',
    target: 'chrome120',
    outfile: path.join(OUT, 'content.js'),
    minify: false,
    plugins: [contentLocales]
  });

  await build({
    define: versionDefine,
    entryPoints: [
      path.join(ROOT, 'src/background/service-worker.js'),
      path.join(ROOT, 'src/popup/popup.js'),
      path.join(ROOT, 'src/studio/studio.js')
    ],
    bundle: true,
    format: 'esm',
    target: 'chrome120',
    outdir: OUT,
    entryNames: '[name]',
    minify: false,
    plugins: [noRemoteTesseractDefaults]
  });

  // Rename service-worker.js -> background.js to match manifest.json
  fs.renameSync(path.join(OUT, 'service-worker.js'), path.join(OUT, 'background.js'));

  // 2. Copy static extension files
  copyFile(path.join(ROOT, 'manifest.json'), path.join(OUT, 'manifest.json'));
  copyFile(path.join(ROOT, 'LICENSE'), path.join(OUT, 'LICENSE.txt'));
  copyFile(path.join(ROOT, 'THIRD_PARTY_NOTICES.md'), path.join(OUT, 'THIRD_PARTY_NOTICES.txt'));
  copyFile(path.join(ROOT, 'src/popup/popup.html'), path.join(OUT, 'popup.html'));
  copyFile(path.join(ROOT, 'src/popup/popup.css'), path.join(OUT, 'popup.css'));
  copyFile(path.join(ROOT, 'src/studio/studio.html'), path.join(OUT, 'studio.html'));
  copyFile(path.join(ROOT, 'src/studio/studio.css'), path.join(OUT, 'studio.css'));

  // 2b. Bundle all interface translations (flat JSON files, loaded locally at runtime)
  copyFile(path.join(ROOT, 'src/shared/locales'), path.join(OUT, 'locales'));
  // 2c. Store-localized manifest fields (`__MSG_*__`) for Chrome and Edge.
  copyFile(path.join(ROOT, '_locales'), path.join(OUT, '_locales'));

  // 3. Generate icons (into both src/icons and dist/extension/icons)
  for (const size of [16, 32, 48, 128]) {
    const png = renderIconPng(size);
    ensureDir(path.join(OUT, 'icons'));
    ensureDir(path.join(ROOT, 'icons'));
    fs.writeFileSync(path.join(OUT, 'icons', `icon${size}.png`), png);
    fs.writeFileSync(path.join(ROOT, 'icons', `icon${size}.png`), png);
  }

  // 4. Copy offline Tesseract.js worker + LSTM WASM cores + eng/rus traineddata
  const tessOut = path.join(OUT, 'vendor/tesseract');
  ensureDir(tessOut);
  fs.writeFileSync(
    path.join(tessOut, 'worker.min.js'),
    stripWorkerCdnDefaults(fs.readFileSync(path.join(ROOT, 'node_modules/tesseract.js/dist/worker.min.js'), 'utf8'))
  );

  // Note: .wasm.js files inline the WASM binary as base64, so standalone .wasm files are not needed.
  for (const coreFile of [
    'tesseract-core-lstm.wasm.js',
    'tesseract-core-simd-lstm.wasm.js'
  ]) {
    copyFile(
      path.join(ROOT, 'node_modules/tesseract.js-core', coreFile),
      path.join(tessOut, coreFile)
    );
  }

  // Edge rejects nested compressed files, so store uncompressed traineddata.
  for (const lang of ['eng', 'rus']) {
    fs.mkdirSync(path.join(tessOut, 'lang'), { recursive: true });
    const compressed = fs.readFileSync(
      path.join(ROOT, `node_modules/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`)
    );
    fs.writeFileSync(path.join(tessOut, 'lang', `${lang}.traineddata`), zlib.gunzipSync(compressed));
  }

  // 5. Copy Unicode TTF font for Searchable PDF (Latin + Cyrillic + Baltic diacritics)
  const fontCandidates = [
    path.join(ROOT, 'assets/fonts/LiberationSans-Regular.ttf'),
    '/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf'
  ];
  const fontSrc = fontCandidates.find((p) => fs.existsSync(p));
  if (fontSrc) {
    copyFile(fontSrc, path.join(OUT, 'vendor/fonts/LiberationSans-Regular.ttf'));
    const licenseSrc = path.join(ROOT, 'assets/fonts/LIBERATION_FONT_LICENSE.txt');
    if (fs.existsSync(licenseSrc)) {
      copyFile(licenseSrc, path.join(OUT, 'vendor/fonts/LIBERATION_FONT_LICENSE.txt'));
    }
  } else {
    throw new Error(`Missing LiberationSans-Regular.ttf in ${fontCandidates.join(' or ')}`);
  }

  // Chrome Web Store listing icon: 96x96 artwork inside a 128x128 transparent canvas.
  fs.mkdirSync(path.join(OUT_DIR, 'store'), { recursive: true });
  fs.writeFileSync(path.join(OUT_DIR, 'store', 'icon-128.png'), renderIconPng(128, 16));
  console.log(`Built PageMuncher extension -> ${OUT}`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
