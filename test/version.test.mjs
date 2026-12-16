import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { build } from 'esbuild';
import { getAppVersion } from '../src/shared/version.js';

const ROOT = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));

test('version module reports dev without chrome and resolves the manifest in extension context', () => {
  assert.equal(getAppVersion(), 'dev');
  globalThis.chrome = { runtime: { getManifest: () => ({ version: manifest.version }) } };
  try {
    assert.equal(getAppVersion(), manifest.version);
  } finally {
    delete globalThis.chrome;
  }
});

test('esbuild define injects the manifest version into a standalone bundle', async () => {
  const result = await build({
    entryPoints: [path.join(ROOT, 'src/shared/version.js')],
    bundle: true,
    format: 'esm',
    write: false,
    define: { __PAGEMUNCHER_VERSION__: JSON.stringify(manifest.version) }
  });
  const code = result.outputFiles[0].text;
  assert.ok(code.includes(JSON.stringify(manifest.version)));
  assert.doesNotMatch(code, /__PAGEMUNCHER_VERSION__/);
});

test('installation instructions use a build-time version placeholder in every locale', () => {
  for (const file of fs.readdirSync(path.join(ROOT, 'site/i18n')).filter(f => f.endsWith('.json'))) {
    const strings = JSON.parse(fs.readFileSync(path.join(ROOT, 'site/i18n', file), 'utf8'));
    assert.match(strings.home.step1Body, /pagemuncher-v\{version\}\.zip/, file);
    assert.doesNotMatch(strings.home.step1Body, /pagemuncher-v\d+\.\d+\.\d+\.zip/, file);
  }
});

test('generated extension and website expose the manifest version when built', () => {
  const extensionJs = path.join(ROOT, 'dist/extension/studio.js');
  const siteJs = path.join(ROOT, 'dist/site/extract/studio.js');
  const indexHtml = path.join(ROOT, 'dist/site/index.html');
  const files = [extensionJs, siteJs, indexHtml];
  if (!files.every((f) => fs.existsSync(f))) return;
  for (const file of files) {
    const content = fs.readFileSync(file, 'utf8');
    assert.ok(content.includes(manifest.version), `${file} must contain ${manifest.version}`);
  }
});
