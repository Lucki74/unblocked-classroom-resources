// Renders the card art: office with Tuck lit in the left doorway, cropped 16:10, upscaled nearest.
// Run from repo root: node public/games/pinwheel-pier/tools/make-thumb.mjs
import http from 'node:http';
import { readFileSync, existsSync, statSync, mkdirSync, writeFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import sharp from 'sharp';
const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const ROOT = join(process.cwd(), 'public');
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png' };
const srv = http.createServer((q, r) => {
  let f = join(ROOT, decodeURIComponent(q.url.split('?')[0]));
  if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
}).listen(3112);
const br = await chromium.launch(); const pg = await br.newPage({ viewport: { width: 1024, height: 768 } });
await pg.goto('http://localhost:3112/games/pinwheel-pier/index.html');
await pg.waitForFunction(() => window.__game);
await pg.evaluate(() => { const g = window.__game; g.resetSave(); g.setSeed(7); g.startNight(1); g.skipIntro(); g.freezeAI(true); g.setPan(0); g.toggleLight('L'); g.setPos('tuck', 4); });
await new Promise((r) => setTimeout(r, 700));
const u = await pg.evaluate(() => window.__game.frame());
await br.close(); srv.close();
const png = Buffer.from(u.split(',')[1], 'base64');
const base = sharp(png).extract({ left: 14, top: 33, width: 224, height: 140 });
const out = join(ROOT, 'art', 'gen'); mkdirSync(out, { recursive: true });
const big = await base.resize(1600, 1000, { kernel: 'nearest', fit: 'cover' }).png().toBuffer();
writeFileSync(join(ROOT, 'games/pinwheel-pier/thumb.png'), big);
for (const [w, h] of [[1600, 1000], [480, 300]]) {
  const s = sharp(big).resize(w, h, { kernel: 'lanczos3' });
  await s.clone().webp({ quality: 82 }).toFile(join(out, `pinwheel-pier-${w === 1600 ? 1600 : 480}.webp`));
  await s.clone().avif({ quality: 55 }).toFile(join(out, `pinwheel-pier-${w === 1600 ? 1600 : 480}.avif`));
}
console.log('thumb done');
