// Erzeugt WebP-Varianten (800 und 1600 px breit) für alle JPGs in public/img.
// Aufruf: node scripts/bilder.mjs  (nur nötig, wenn neue Bilder dazukommen; vorhandene werden übersprungen)
import sharp from 'sharp';
import { readdirSync, existsSync } from 'node:fs';
const dir = new URL('../public/img/', import.meta.url).pathname;
// rekursiv, auch Unterordner wie img/atmo/; Name im Bild-Component dann z. B. "atmo/see"
const jpgs = readdirSync(dir, { recursive: true }).map(String).filter((f) => f.endsWith('.jpg') && !f.endsWith('-800.jpg'));
for (const f of jpgs) {
  const base = f.replace(/\.jpg$/, '');
  for (const [w, suffix] of [[800, '-800'], [1600, '']]) {
    const out = `${dir}${base}${suffix}.webp`;
    if (existsSync(out)) continue;
    await sharp(dir + f).resize({ width: w, withoutEnlargement: true }).webp({ quality: 72 }).toFile(out);
  }
  if (!existsSync(`${dir}${base}-800.jpg`)) await sharp(dir + f).resize({ width: 800, withoutEnlargement: true }).jpeg({ quality: 78, mozjpeg: true }).toFile(`${dir}${base}-800.jpg`);
}
console.log(`${jpgs.length} Bilder geprüft`);

// Maße aller Bilder für width/height und srcset (verhindert Layout-Sprünge)
import { writeFileSync } from 'node:fs';
const masse = {};
for (const f of jpgs) {
  const m = await sharp(dir + f).metadata();
  masse[f.replace(/\.jpg$/, '')] = [m.width, m.height];
}
writeFileSync(new URL('../src/data/bildmasse.json', import.meta.url), JSON.stringify(masse, null, 0) + '\n');
