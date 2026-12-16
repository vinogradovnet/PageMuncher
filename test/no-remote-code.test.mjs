// Chrome Web Store rejected v1.1.7 for remotely hosted code (violation Blue Argon):
// the bundle carried the tesseract.js default workerPath on jsDelivr, the worker
// carried the default corePath. All scripts and WASM must ship in the package; the
// only remote reference allowed is language data (.traineddata) on jsDelivr.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT = path.join(ROOT, 'dist', 'extension');

const ALLOWED_CDN = ['https://cdn.jsdelivr.net/npm/@tesseract.js-data/'];
const CDN_HOST = /https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|ajax\.googleapis\.com|esm\.sh|cdn\.skypack\.dev)[^\s"'`)]*/g;
const REMOTE_CODE = /https?:\/\/[^\s"'`)]+\.(?:m?js|wasm)(?:[?#][^\s"'`)]*)?(?=["'`\s)])/g;

function listFiles(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...listFiles(full));
    else if (/\.(?:m?js|html|json)$/i.test(entry.name)) files.push(full);
  }
  return files;
}

test('built extension contains no URLs of remotely hosted code', (t) => {
  if (!fs.existsSync(path.join(OUT, 'studio.js'))) {
    return t.skip('run npm run build to verify the built extension');
  }

  const problems = [];
  for (const file of listFiles(OUT)) {
    const text = fs.readFileSync(file, 'utf8');
    const rel = path.relative(OUT, file);
    for (const m of text.matchAll(CDN_HOST)) {
      if (!ALLOWED_CDN.some((a) => m[0].startsWith(a))) problems.push(`${rel}: ${m[0]}`);
    }
    for (const m of text.matchAll(REMOTE_CODE)) problems.push(`${rel}: ${m[0]}`);
  }
  assert.deepEqual(problems, []);
});

test('the scanner catches the URL from the v1.1.7 rejection', () => {
  const rejected = 'var p = { workerPath: `https://cdn.jsdelivr.net/npm/tesseract.js@v${version2}/dist/worker.min.js` };';
  const core = 'corePath: "https://cdn.jsdelivr.net/npm/tesseract.js-core@v"';
  assert.ok([...rejected.matchAll(CDN_HOST)].length > 0);
  assert.ok([...rejected.matchAll(REMOTE_CODE)].length > 0);
  assert.ok([...core.matchAll(CDN_HOST)].some((m) => !ALLOWED_CDN.some((a) => m[0].startsWith(a))));
});

test('Tesseract worker and core files ship inside the package', (t) => {
  const tess = path.join(OUT, 'vendor', 'tesseract');
  if (!fs.existsSync(tess)) {
    return t.skip('run npm run build to verify the built extension');
  }
  assert.ok(fs.existsSync(path.join(tess, 'worker.min.js')));
  assert.ok(fs.readdirSync(tess).some((f) => f.endsWith('.wasm.js') || f.endsWith('.wasm')));
  for (const lang of ['eng', 'rus']) {
    assert.ok(fs.existsSync(path.join(tess, 'lang', `${lang}.traineddata`)), `${lang} model must be bundled`);
  }
});
