// selftest2.mjs <url> [maxSec] — boot check via CDP Runtime.evaluate polling (never blocks).
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const [url, maxSec] = process.argv.slice(2);
const MAX = Number(maxSec || 150);
const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const BOOT = /Input Manager initialize|UnloadTime:|persistentDataPath/;
let booted = false;
p.on('console', (m) => { if (!booted && BOOT.test(m.text())) { booted = true; console.log('BOOT at', Math.round((Date.now()-T0)/1000)+'s'); } });
p.on('response', (r) => { if (r.status() >= 400) console.log('4xx:', r.status(), r.url().slice(-70)); });
const T0 = Date.now();
const c = await p.context().newCDPSession(p);
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
console.log('dom done');
const t0 = Date.now();
while ((Date.now() - t0) / 1000 < MAX) {
  await p.waitForTimeout(5000);
  try {
    const r = await Promise.race([
      c.send('Runtime.evaluate', { expression: "JSON.stringify({u: window.unityInstance !== undefined, cover: getComputedStyle(document.getElementById('loading-cover')).display, bar: document.getElementById('unity-progress-bar-full').style.width, canvas: document.querySelector('canvas').width + 'x' + document.querySelector('canvas').height})", returnByValue: true }),
      new Promise((_, rj) => setTimeout(() => rj(new Error('eval busy')), 8000)),
    ]);
    console.log(Math.round((Date.now()-t0)/1000)+'s', r.result.value);
    const v = JSON.parse(r.result.value);
    if (v.u && v.cover === 'none') { console.log('BOOTED: unity instance + cover hidden'); break; }
  } catch (e) { console.log(Math.round((Date.now()-t0)/1000)+'s', 'eval busy (main thread)'); }
}
await b.close(); process.exit(0);
