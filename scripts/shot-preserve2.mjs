// shot-preserve2.mjs <url> <out> — preserveDrawingBuffer patch + toDataURL + CDP shot fallbacks.
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
import { writeFileSync } from 'node:fs';
const [url, out] = process.argv.slice(2);
const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const BOOT = /Input Manager initialize|UnloadTime:|persistentDataPath/;
let booted = false;
p.on('console', (m) => { if (!booted && BOOT.test(m.text())) { booted = true; console.log('BOOT'); } });
p.on('response', (r) => { if (r.status() >= 400) console.log('4xx:', r.status(), r.url().slice(-60)); });
await p.addInitScript(() => {
  const orig = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (type, attrs) {
    if (type === 'webgl' || type === 'webgl2' || type === 'experimental-webgl') attrs = Object.assign({}, attrs, { preserveDrawingBuffer: true });
    return orig.call(this, type, attrs);
  };
});
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
console.log('dom done');
const t0 = Date.now();
while ((Date.now() - t0) / 1000 < 200 && !booted) await p.waitForTimeout(5000);
console.log('booted:', booted, '- 25s for frames');
await p.waitForTimeout(25000);
// Attempt 1: toDataURL
let saved = false;
const data = await Promise.race([
  p.evaluate(() => { try { const c = document.querySelector('canvas'); return c.toDataURL('image/png'); } catch (e) { return 'ERR:' + e.message; } }),
  new Promise((r) => setTimeout(() => r('TIMEOUT'), 40000)),
]);
if (data && data.startsWith('data:image/png;base64,')) { writeFileSync(out, Buffer.from(data.split(',')[1], 'base64')); saved = true; console.log('toDataURL saved'); }
else console.log('toDataURL:', String(data).slice(0, 60));
// Attempt 2: CDP screenshot
if (!saved) {
  const c = await p.context().newCDPSession(p);
  try {
    const shot = await Promise.race([c.send('Page.captureScreenshot', { format: 'png' }), new Promise((_, rj) => setTimeout(() => rj(new Error('t')), 60000))]);
    writeFileSync(out, Buffer.from(shot.data, 'base64')); console.log('CDP saved');
  } catch (e) { console.log('CDP failed'); }
}
await b.close(); process.exit(0);
