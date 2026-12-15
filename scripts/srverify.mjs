// srverify.mjs <url> <label> [maxSeconds] — boot check for a Unity page.
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const [url, label = 'x', max = '150'] = process.argv.slice(2);
const maxSec = Number(max) || 150;
mkdirSync('public/_diag', { recursive: true });
const KEEP = /Input Manager|UnloadTime|persistentData|Loading|error|Error|Failed|404|F\d+/;
const logs = [];
const bad = [];
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist', '--enable-webgl'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const T0 = Date.now();
const BOOT = /Input Manager initialize|UnloadTime:|persistentDataPath/;
let bootLine = null;
const el = () => Math.round((Date.now() - T0) / 1000) + 's';
p.on('console', (m) => {
  const t = m.type() + ': ' + m.text().slice(0, 140);
  if (!bootLine && BOOT.test(t)) bootLine = el() + ' ' + t;
  if (KEEP.test(t) && logs.length < 40) logs.push('[' + el() + '] ' + t);
});
p.on('pageerror', (e) => { if (logs.length < 40) logs.push('[' + el() + '] pageerror: ' + String(e).slice(0, 140)); });
p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });

const state = () => p.evaluate(() => {
  const hidden = (el) => { const s = getComputedStyle(el); return s.display === 'none' || s.visibility === 'hidden' || el.offsetParent === null && s.position !== 'fixed'; };
  const els = [...document.querySelectorAll('#loading-cover,#unity-loading-bar,[id*="loading" i]')];
  const overlayHidden = els.every(hidden);
  const bar = document.querySelector('#unity-progress-bar-full');
  return {
    unity: window.unityInstance !== undefined,
    overlayHidden,
    overlays: els.map((e) => e.id + ':' + (hidden(e) ? 'hidden' : 'shown')).join(','),
    progress: bar && bar.offsetParent !== null ? bar.style.width : 'n/a',
  };
});

let result = 'STUCK', last = {};
try {
  console.log('goto', url);
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 90000 });
  const t0 = Date.now();
  while ((Date.now() - t0) / 1000 < maxSec) {
    await new Promise((r) => setTimeout(r, 5000));
    if (bootLine) { result = 'BOOTED'; break; }
    try { last = await Promise.race([state(), new Promise((_, rj) => setTimeout(() => rj(new Error('evaluate timeout (main thread busy)')), 8000))]); } catch (e) { last = { neutral: String(e).slice(0, 60) }; }
    console.log(Math.round((Date.now() - t0) / 1000) + 's', JSON.stringify(last));
    if (bootLine) { result = 'BOOTED'; break; }
    if (last.unity && last.overlayHidden) { result = 'BOOTED'; break; }
  }
} catch (e) { console.log('error:', String(e).slice(0, 200)); }

console.log(result, 'bootLine=' + bootLine, JSON.stringify(last));
try {
  const c = await p.context().newCDPSession(p);
  if (bootLine) await new Promise((r) => setTimeout(r, 15000));
  const shot = await Promise.race([c.send('Page.captureScreenshot', { format: 'png' }), new Promise((_, rj) => setTimeout(() => rj(new Error('shot timeout')), 60000))]);
  writeFileSync(`public/_diag/sr-${label}.png`, Buffer.from(shot.data, 'base64'));
  console.log('cdp shot saved');
} catch (e) { console.log('cdp shot fail', String(e).slice(0, 100)); }
try {
  throw 0;
} catch (e) { console.log('pw shot skipped'); }
console.log('--- console (filtered) ---\n' + logs.join('\n'));
console.log('--- responses >=400 ---\n' + (bad.join('\n') || 'none'));
await b.close();
process.exit(0);
