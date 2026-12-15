// shot-proof.mjs <url> <out> [maxSec] — boot a Unity page, wait, take CDP screenshot with long timeout.
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';
const [url, out, maxSec] = process.argv.slice(2);
const MAX = Number(maxSec || 240);
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const BOOT = /Input Manager initialize|UnloadTime:|persistentDataPath/;
let booted = false;
p.on('console', (m) => { if (!booted && BOOT.test(m.text())) { booted = true; console.log('BOOT line at', Date.now() - T0 + 'ms:', m.text().slice(0, 60)); } });
const T0 = Date.now();
await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
console.log('dom done');
// poll without touching the busy main thread: just wait, boot comes from console
const t0 = Date.now();
while ((Date.now() - t0) / 1000 < MAX && !booted) await p.waitForTimeout(5000);
console.log(booted ? 'booted' : 'no boot line', '- waiting 25s for first frame');
await p.waitForTimeout(25000);
mkdirSync('public/_diag', { recursive: true });
const c = await p.context().newCDPSession(p);
try {
  const shot = await Promise.race([c.send('Page.captureScreenshot', { format: 'png' }), new Promise((_, rj) => setTimeout(() => rj(new Error('shot timeout')), 120000))]);
  writeFileSync(out + '.png', Buffer.from(shot.data, 'base64'));
  console.log('cdp saved', out + '.png');
} catch (e) {
  console.log('cdp failed, trying playwright screenshot:', String(e).slice(0, 80));
  try { await p.screenshot({ path: out + '.png', timeout: 120000 }); console.log('pw saved', out + '.png'); }
  catch (e2) { console.log('pw failed too'); }
}
await b.close();
process.exit(0);