// Chrome Web Store and Microsoft Edge Add-ons package: manifest.json and extension files at ZIP root.
import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';

const ROOT = process.cwd();
const EXT_DIR = path.join(ROOT, 'dist', 'extension');
const OUT_DIR = path.join(ROOT, 'dist', 'cws');
const manifest = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
if (!fs.existsSync(path.join(EXT_DIR, 'manifest.json'))) {
  throw new Error('dist/extension not found — run `npm run build` first');
}

fs.mkdirSync(OUT_DIR, { recursive: true });
const zip = new JSZip();
function addDir(dir, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    const rel = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) addDir(full, rel);
    else zip.file(rel, fs.readFileSync(full));
  }
}
addDir(EXT_DIR);
const out = path.join(OUT_DIR, `pagemuncher-cws-v${manifest.version}.zip`);
fs.writeFileSync(out, await zip.generateAsync({
  type: 'nodebuffer', compression: 'DEFLATE', compressionOptions: { level: 9 }
}));
console.log(`Packed ${out}`);
