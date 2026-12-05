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
console.log(`Verified ${file}: ${names.length} entries, manifest at root, license files present`);
