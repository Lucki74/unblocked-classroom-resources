// plaincheck.mjs <url> <label> [maxSeconds=60] [canvasSel]
import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
import { writeFileSync, mkdirSync } from 'node:fs';

const [url, label = 'x', max = '60', canvasSel = 'canvas'] = process.argv.slice(2);
const maxSec = Number(max) || 60;
mkdirSync('public/_diag', { recursive: true });
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
const p = await b.newPage({ viewport: { width: 1280, height: 720 } });
const errs = [], resp = [], pending = new Map(), bad = [];
const T0 = Date.now();
const el = () => Math.round((Date.now() - T0) / 1000) + 's';
p.on('console', (m) => { if (m.type() === 'error' && errs.length < 20) errs.push('[' + el() + '] ' + m.text().slice(0, 140)); });
p.on('pageerror', (e) => { if (errs.length < 20) errs.push('[' + el() + '] pageerror: ' + String(e).slice(0, 140)); });
p.on('request', (r) => pending.set(r, Date.now()));
p.on('requestfinished', (r) => { pending.delete(r); resp.push(r.url()); });
p.on('requestfailed', (r) => { pending.delete(r); bad.push('FAILED ' + r.url()); });
p.on('response', (r) => { if (r.status() >= 400) bad.push(r.status() + ' ' + r.url()); });

const state = (sel) => p.evaluate((sel) => {
  const cs = [...document.querySelectorAll(sel)];
  const ui = [...document.querySelectorAll('[id],[class]')].filter((e) => /start|menu|title/i.test(e.id + ' ' + (typeof e.className === 'string' ? e.className : ''))).slice(0, 5).map((e) => e.tagName + '#' + e.id + '.' + (typeof e.className === 'string' ? e.className : '') + ':' + (e.offsetParent !== null ? 'vis' : 'hid'));
  return { rs: document.readyState, canvases: cs.map((c) => c.width + 'x' + c.height), ui };
}, sel);

let result = 'NOT-BOOTED', last = {};
try {
  await p.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
  console.log('domcontentloaded at', el());
} catch (e) {
  console.log('GOTO-TIMEOUT', String(e).slice(0, 80));
  console.log('pending:', [...pending.keys()].slice(0, 10).map((r) => r.url() + ' (' + Math.round((Date.now() - pending.get(r)) / 1000) + 's)').join('\n  '));
  result = 'GOTO-TIMEOUT';
}
const t0 = Date.now();
while ((Date.now() - t0) / 1000 < maxSec) {
  await new Promise((r) => setTimeout(r, 5000));
  try { last = await Promise.race([state(canvasSel), new Promise((_, rj) => setTimeout(() => rj(new Error('eval timeout')), 8000))]); } catch (e) { last = { neutral: String(e).slice(0, 60) }; }
  console.log(Math.round((Date.now() - t0) / 1000) + 's', JSON.stringify(last), 'resp=' + resp.length, 'pending=' + pending.size);
  if (last.rs === 'complete' && last.canvases && last.canvases.length && result !== 'GOTO-TIMEOUT') { result = 'BOOTED'; break; }
}
console.log('last5:', resp.slice(-5).join('\n  '));
console.log('pendingNow:', [...pending.keys()].slice(0, 5).map((r) => r.url()).join('\n  '));
console.log('bad:', bad.slice(0, 10).join('\n  '));
console.log('errors:', errs.join('\n  '));
console.log(result, label);
try {
  const c = await p.context().newCDPSession(p);
  const shot = await Promise.race([c.send('Page.captureScreenshot', { format: 'png' }), new Promise((_, rj) => setTimeout(() => rj(new Error('shot timeout')), 20000))]);
  writeFileSync(`public/_diag/pc-${label}.png`, Buffer.from(shot.data, 'base64'));
} catch (e) { console.log('shot fail', String(e).slice(0, 60)); }
await b.close().catch(() => {});
process.exit(0);
