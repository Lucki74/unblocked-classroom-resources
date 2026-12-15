// shot-frame.mjs <url> <out> — boot Unity headless, capture the canvas via toDataURL from inside the page.
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [url, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist','--disable-gpu'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const BOOT = /Input Manager initialize|UnloadTime:|persistentDataPath/;
let booted = false;
p.on('console', (m) => { if (!booted && BOOT.test(m.text())) { booted = true; console.log('boot line'); } });
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
console.log('dom done');
const t0 = Date.now();
while ((Date.now() - t0) / 1000 < 240 && !booted) await p.waitForTimeout(5000);
console.log('booted:', booted, '- waiting 30s');
await p.waitForTimeout(30000);
const data = await Promise.race([
  p.evaluate(() => {
    const c = document.querySelector('canvas');
    if (!c) return 'nocanvas';
    try {
      const u = c.toDataURL('image/png');
      return u.slice(0, 20) + '|len=' + u.length;
    } catch (e) { return 'err:' + e.message; }
  }),
  new Promise((r) => setTimeout(() => r('eval-timeout'), 30000)),
]);
console.log('evaluate:', data);
if (data.startsWith('data:') || /^data\|/.test(data) || data.startsWith('data')) {
  const full = await Promise.race([
    p.evaluate(() => document.querySelector('canvas').toDataURL('image/png')),
    new Promise((r) => setTimeout(() => r(null), 30000)),
  ]);
  if (full) { writeFileSync(out, Buffer.from(full.split(',')[1], 'base64')); console.log('saved', out); }
  else console.log('full eval failed');
}
await b.close(); process.exit(0);
