// fnafcheck.mjs <url> <label> [maxSec=360]
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [url, label = 'fnaf', max = '360'] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
let n = 0, bad = [], errs = [];
p.on('response', (r) => { n++; if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });
p.on('console', (m) => { if (m.type() === 'error' && errs.length < 10) errs.push(m.text().slice(0, 120)); });
p.on('pageerror', (e) => { if (errs.length < 10) errs.push('pageerror ' + String(e).slice(0, 120)); });
const T0 = Date.now();
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
let prev = -1, stable = 0, result = 'STUCK';
while ((Date.now() - T0) / 1000 < Number(max)) {
  await new Promise((r) => setTimeout(r, 10000));
  let s;
  try {
    s = await Promise.race([p.evaluate(() => {
      const c = document.getElementById('MMFCanvas'); const r = { w: c.width, h: c.height, vis: c.offsetParent !== null };
      try { const d = c.getContext('2d').getImageData(0, 0, c.width, c.height).data; const set = new Set(); let nz = 0; for (let i = 0; i < d.length; i += 4 * 97) { set.add(d[i] + ',' + d[i + 1] + ',' + d[i + 2]); if (d[i + 3]) nz++; } r.colors = set.size; r.nz = nz; } catch (e) { r.px = String(e).slice(0, 50); }
      return r;
    }), new Promise((_, rj) => setTimeout(() => rj(new Error('eval timeout')), 8000))]);
  } catch (e) { s = { neutral: String(e).slice(0, 40) }; }
  console.log(Math.round((Date.now() - T0) / 1000) + 's resp=' + n, JSON.stringify(s));
  stable = n === prev ? stable + 1 : 0; prev = n;
  if (stable >= 3 && s.colors > 5) { result = 'BOOTED'; break; }
}
console.log(result, 'resp=' + n, '404s=' + bad.length, bad.slice(0, 5).join(' | '), 'errs=' + errs.join(' | '));
try { const c = await p.context().newCDPSession(p); const sh = await Promise.race([c.send('Page.captureScreenshot', { format: 'png' }), new Promise((_, rj) => setTimeout(() => rj(new Error('t')), 20000))]); writeFileSync(`public/_diag/pc-${label}.png`, Buffer.from(sh.data, 'base64')); } catch (e) { console.log('shot fail'); }
await b.close().catch(() => {}); process.exit(0);
