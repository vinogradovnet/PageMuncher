// Chrome Web Store rejects extensions that request permissions they do not use
// (policy "Use of Permissions", violation Purple Potassium). v1.1.6 was rejected
// for declaring `downloads` without calling `chrome.downloads`. These tests keep
// the manifest and the code in sync.
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));

function collectSource(dir) {
  const files = [];
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) files.push(...collectSource(full));
    else if (/\.(js|mjs|html)$/.test(entry.name)) files.push(full);
  }
  return files;
}

const source = collectSource(path.join(ROOT, 'src'))
  .map((file) => fs.readFileSync(file, 'utf8'))
  .join('\n');

// Evidence that a permission is used. Add a rule here before adding a permission.
const EVIDENCE = {
  storage: /chrome\.storage\./,
  unlimitedStorage: /indexedDB\.open\(/,
  activeTab: /chrome\.tabs\.captureVisibleTab\(/,
  scripting: /chrome\.scripting\.executeScript\(/
};

test('every manifest permission is backed by code that uses it', () => {
  assert.ok(Array.isArray(manifest.permissions) && manifest.permissions.length > 0);
  for (const permission of manifest.permissions) {
    const evidence = EVIDENCE[permission];
    assert.ok(evidence, `manifest requests "${permission}" but the test has no evidence rule for it`);
    assert.match(source, evidence, `manifest requests "${permission}" but no code in src/ uses it`);
  }
});

test('no evidence rule is left behind for a permission the manifest dropped', () => {
  for (const permission of Object.keys(EVIDENCE)) {
    assert.ok(
      manifest.permissions.includes(permission),
      `test has an evidence rule for "${permission}" but the manifest no longer requests it`
    );
  }
});

test('the unused downloads permission stays out of the manifest and the code', () => {
  assert.ok(!manifest.permissions.includes('downloads'), 'manifest must not request downloads');
  assert.doesNotMatch(source, /chrome\.downloads\b/, 'src must not call chrome.downloads');
});
