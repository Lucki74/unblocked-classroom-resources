// shot-preserve.mjs <url> <out> [maxSec] — boot Unity, force preserveDrawingBuffer via prototype patch, canvas screenshot.
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [url, out, maxSec] = process.argv.slice(2);
const MAX = Number(maxSec || 200);
const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const BOOT = /Input Manager initialize|UnloadTime:|persistentDataPath/;
let booted = false;
p.on('console', (m) => { if (!booted && BOOT.test(m.text())) { booted = true; console.log('BOOT'); } });
const T0 = Date.now();
// Patch getContext BEFORE any script runs: every canvas context gets preserveDrawingBuffer.
await p.addInitScript(() => {
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) {
    if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') {
      attrs = Object.assign({}, attrs, { preserveDrawingBuffer: true });
    }
    return orig.call(this, type, attrs);
  };
});
p.on('response', (r) => { if (r.status() >= 400) console.log('4xx:', r.status(), r.url().slice(-60)); });
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
console.log('dom done');
const t0 = Date.now();
while ((Date.now() - t0) / 1000 < MAX && !booted) await p.waitForTimeout(5000);
console.log('booted:', booted, '- 25s for frames');
await p.waitForTimeout(25000);
const data = await Promise.race([
  p.evaluate(() => { const c = document.querySelector('canvas'); return c ? c.toDataURL('image/png') : null; }),
  new Promise((r) => setTimeout(() => r(null), 30000)),
]);
if (data) { writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); console.log('saved', out); }
else console.log('eval failed');
await b.close(); process.exit(0);
