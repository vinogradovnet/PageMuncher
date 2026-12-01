// Packs dist/extension into a clean distributable ZIP archive ready for Chrome "Load unpacked".

import fs from 'node:fs';
import path from 'node:path';
import JSZip from 'jszip';

const ROOT = process.cwd();
const EXT_DIR = path.join(ROOT, 'dist', 'extension');
const MANIFEST = JSON.parse(fs.readFileSync(path.join(ROOT, 'manifest.json'), 'utf8'));
const ZIP_PATH = path.join(ROOT, 'dist', `pagemuncher-v${MANIFEST.version}.zip`);

function addDirToZip(zip, dir, prefix = '') {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    const relPath = prefix ? `${prefix}/${entry.name}` : entry.name;
    if (entry.isDirectory()) {
      addDirToZip(zip, fullPath, relPath);
    } else {
      zip.file(relPath, fs.readFileSync(fullPath));
    }
  }
}

async function run() {
  if (!fs.existsSync(EXT_DIR)) {
    throw new Error('dist/extension not found — run `npm run build` first');
  }
  const zip = new JSZip();
  addDirToZip(zip, EXT_DIR, 'pagemuncher');
  const buf = await zip.generateAsync({
    type: 'nodebuffer',
    compression: 'DEFLATE',
    compressionOptions: { level: 6 }
  });
  fs.writeFileSync(ZIP_PATH, buf);
  const mb = (buf.length / (1024 * 1024)).toFixed(2);
  console.log(`Packed ${ZIP_PATH} (${mb} MB)`);
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
