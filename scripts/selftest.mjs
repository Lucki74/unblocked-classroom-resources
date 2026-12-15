// selftest.mjs <url> [maxSec] — boot check via in-page setInterval + console lines.
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const [url, maxSec] = process.argv.slice(2);
const MAX = Number(maxSec || 150);
const b = await chromium.launch({ args: ['--use-angle=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
p.on('console', (m) => { const t = m.text(); if (/SELFTEST|Input Manager initialize|UnloadTime:|persistentDataPath|Game error/.test(t)) console.log(Math.round((Date.now()-T0)/1000)+'s', t.slice(0,100)); });
const T0 = Date.now();
p.on('response', (r) => { if (r.status() >= 400) console.log('4xx:', r.status(), r.url().slice(-70)); });
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
console.log('dom done');
const t0 = Date.now();
while ((Date.now() - t0) / 1000 < MAX) await p.waitForTimeout(5000);
await b.close(); process.exit(0);
