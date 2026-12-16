// Writes card (480px) and hero (1600px) AVIF and WebP sizes of every original in <root>/art/.
// Run it in a clone of the ucr-assets-3 repo: node scripts/art.mjs <path-to-ucr-assets-3>.
// Skips files that are already up to date.
import { readdirSync, statSync, mkdirSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const ROOT = process.argv[2];
if (!ROOT) throw new Error('usage: node scripts/art.mjs <path-to-ucr-assets-3>');
const SRC = `${ROOT}/art/`;
const OUT = `${ROOT}/art/gen/`;
const SIZES = { 480: { avif: 55, webp: 78 }, 1600: { avif: 60, webp: 82 } };
mkdirSync(OUT, { recursive: true });

let made = 0;
for (const f of readdirSync(SRC)) {
  if (!/\.(png|jpe?g|webp|avif)$/i.test(f)) continue;
  const id = f.replace(/\.[^.]+$/, '');
  const mtime = statSync(SRC + f).mtimeMs;
  for (const [w, q] of Object.entries(SIZES)) {
    for (const [fmt, quality] of Object.entries(q)) {
      const out = `${OUT}${id}-${w}.${fmt}`;
      if (existsSync(out) && statSync(out).mtimeMs >= mtime) continue;
      await sharp(SRC + f).resize({ width: +w, withoutEnlargement: true })[fmt]({ quality }).toFile(out);
      made++;
    }
  }
}
console.log(`art: ${made} images written`);
