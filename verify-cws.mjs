import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';

const manifest = JSON.parse(fs.readFileSync('manifest.json', 'utf8'));
const file = path.join('dist', 'cws', `pagemuncher-cws-v${manifest.version}.zip`);
const zip = await JSZip.loadAsync(fs.readFileSync(file));
const names = Object.keys(zip.files);
if (!names.includes('manifest.json')) throw new Error('manifest.json is not at ZIP root');
if (names.some(name => name.startsWith('pagemuncher/'))) throw new Error('store package has a nested pagemuncher/ directory');
if (!names.includes('_locales/en/messages.json')) throw new Error('store localization files are missing');
const compressed = names.filter(name => /\.(?:zip|7z|rar|tar|gz|tgz|bz2|xz)$/i.test(name));
if (compressed.length) throw new Error(`Edge rejects nested compressed files: ${compressed.join(', ')}`);
for (const required of ['LICENSE.txt', 'THIRD_PARTY_NOTICES.txt', 'vendor/fonts/LIBERATION_FONT_LICENSE.txt']) {
  if (!names.includes(required)) throw new Error(`Missing ${required}`);
}
// Chrome Web Store (Blue Argon) rejects packages that reference remotely hosted
// code. The only allowed CDN reference is language data (.traineddata) on jsDelivr.
const ALLOWED_CDN = ['https://cdn.jsdelivr.net/npm/@tesseract.js-data/'];
const CDN_HOST = /https?:\/\/(?:cdn\.jsdelivr\.net|unpkg\.com|cdnjs\.cloudflare\.com|ajax\.googleapis\.com|esm\.sh|cdn\.skypack\.dev)[^\s"'`)]*/g;
const REMOTE_CODE = /https?:\/\/[^\s"'`)]+\.(?:m?js|wasm)(?:[?#][^\s"'`)]*)?(?=["'`\s)])/g;
const problems = [];
for (const name of names.filter(n => /\.(?:m?js|html|json)$/i.test(n))) {
  const text = await zip.files[name].async('string');
  for (const m of text.matchAll(CDN_HOST)) {
    if (!ALLOWED_CDN.some(a => m[0].startsWith(a))) problems.push(`${name}: ${m[0]}`);
  }
  for (const m of text.matchAll(REMOTE_CODE)) problems.push(`${name}: ${m[0]}`);
}
if (problems.length) throw new Error(`Remotely hosted code references in the store package:\n${problems.join('\n')}`);
console.log(`Verified ${file}: ${names.length} entries, manifest at root, license files present, no remote code URLs`);
