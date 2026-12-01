// Build the public pagemuncher.org static site for Cloudflare Pages.
// Reuses the exact Studio source and local OCR assets from the extension.
import { build } from 'esbuild';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'dist', 'site');
const EXTRACT = path.join(OUT, 'extract');

function copy(src, dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(src, dest, { recursive: true });
}

fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(EXTRACT, { recursive: true });

await build({
  entryPoints: [path.join(ROOT, 'src/studio/studio.js')],
  bundle: true,
  format: 'esm',
  target: ['chrome110', 'firefox115', 'safari16'],
  outfile: path.join(EXTRACT, 'studio.js'),
  minify: true,
  legalComments: 'eof'
});

copy(path.join(ROOT, 'site/extract/index.html'), path.join(EXTRACT, 'index.html'));
copy(path.join(ROOT, 'site/extract/studio.css'), path.join(EXTRACT, 'studio.css'));
copy(path.join(ROOT, 'src/shared/locales'), path.join(EXTRACT, 'locales'));
copy(path.join(ROOT, 'site/extract/web.css'), path.join(EXTRACT, 'web.css'));
copy(path.join(ROOT, 'icons/icon48.png'), path.join(EXTRACT, 'icons/icon48.png'));
copy(path.join(ROOT, 'site'), OUT);

const vendor = path.join(EXTRACT, 'vendor');
copy(path.join(ROOT, 'node_modules/tesseract.js/dist/worker.min.js'), path.join(vendor, 'tesseract/worker.min.js'));
for (const core of ['tesseract-core-lstm.wasm.js', 'tesseract-core-simd-lstm.wasm.js']) {
  copy(path.join(ROOT, 'node_modules/tesseract.js-core', core), path.join(vendor, 'tesseract', core));
}
for (const lang of ['eng', 'rus']) {
  copy(
    path.join(ROOT, `node_modules/@tesseract.js-data/${lang}/4.0.0_best_int/${lang}.traineddata.gz`),
    path.join(vendor, 'tesseract/lang', `${lang}.traineddata.gz`)
  );
}
copy(path.join(ROOT, 'assets/fonts/LiberationSans-Regular.ttf'), path.join(vendor, 'fonts/LiberationSans-Regular.ttf'));
copy(path.join(ROOT, 'assets/fonts/LIBERATION_FONT_LICENSE.txt'), path.join(vendor, 'fonts/LIBERATION_FONT_LICENSE.txt'));
copy(path.join(ROOT, 'icons/icon128.png'), path.join(OUT, 'icon-128.png'));
copy(path.join(ROOT, 'LICENSE'), path.join(OUT, 'LICENSE.txt'));
copy(path.join(ROOT, 'THIRD_PARTY_NOTICES.md'), path.join(OUT, 'THIRD_PARTY_NOTICES.txt'));

console.log(`Built PageMuncher website -> ${OUT}`);
