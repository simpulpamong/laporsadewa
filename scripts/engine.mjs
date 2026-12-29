/**
 * `src/engine` harus identik di SADEWA dan SADEWA Admin, sebab keduanya menulis
 * laporan yang sama.
 *   npm run engine:check   gagal bila ada perbedaan
 *   npm run engine:push    salin engine proyek ini ke proyek sebelah
 */
import fs from 'node:fs';
import path from 'node:path';

const here = process.cwd();
const sibling = path.resolve(here, '..', path.basename(here) === 'laporsadewa' ? 'sadewaadmin' : 'laporsadewa');
const [source, target] = [here, sibling].map(root => path.join(root, 'src/engine'));

if (!fs.existsSync(target)) {
  console.log(`Proyek pasangan tidak ada di ${sibling}; pemeriksaan dilewati.`);
  process.exit(0);
}
const list = root => fs.readdirSync(root, { recursive: true, withFileTypes: true })
  .filter(entry => entry.isFile()).map(entry => path.relative(root, path.join(entry.parentPath, entry.name))).sort();
const read = (root, file) => { try { return fs.readFileSync(path.join(root, file), 'utf8'); } catch { return null; } };
const different = [...new Set([...list(source), ...list(target)])].filter(file => read(source, file) !== read(target, file));

if (process.argv[2] === 'push') {
  for (const file of different) {
    const content = read(source, file);
    if (content === null) { fs.rmSync(path.join(target, file)); continue; }
    fs.mkdirSync(path.dirname(path.join(target, file)), { recursive: true });
    fs.writeFileSync(path.join(target, file), content);
  }
  console.log(`${different.length} berkas engine disalin ke ${target}.`);
} else if (different.length) {
  console.error(`Engine berbeda pada ${different.length} berkas:\n  ${different.join('\n  ')}\nJalankan "npm run engine:push" dari proyek yang benar.`);
  process.exit(1);
} else console.log('Engine kedua proyek identik.');
