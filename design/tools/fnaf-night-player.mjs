// Full night 1 through /play/fnaf-tribute on the dev server. Doors, lights, cams, 6 AM.
import { mkdirSync } from 'node:fs';
const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const base = process.argv[2] || 'http://localhost:4321';
const out = 'design/shots/fnaf-nightp';
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const page = await (await browser.newContext({ viewport: { width: 1366, height: 900 } })).newPage();
const errors = [];
page.on('pageerror', (e) => errors.push(e.message.slice(0, 140)));
const shot = (n) => page.screenshot({ path: `${out}/${n}.png` });
await page.goto(base + '/play/fnaf-tribute', { waitUntil: 'load' });
const fr = page.frameLocator('iframe.frame');
await page.waitForFunction(() => [...document.querySelectorAll('iframe')].some((f) => { try { return f.contentDocument && f.contentDocument.getElementById('MMFCanvas'); } catch { return false; } }), { timeout: 60000 });
const f = page.frames().find((x) => x.url().includes('/games/fnaf-tribute/'));
await f.waitForFunction(() => getComputedStyle(document.getElementById('MMFCanvas')).display === 'block', { timeout: 240000 });
await page.waitForTimeout(8000);
const off = await page.locator('iframe.frame').boundingBox();
const rect = await f.evaluate(() => { const r = document.getElementById('MMFCanvas').getBoundingClientRect(); return { x: r.x, y: r.y, w: r.width, h: r.height }; });
// Clicks are fractions of the canvas element, measured from the rendered screenshots.
const click = async (fx, fy, wait = 1500) => { await page.mouse.click(off.x + rect.x + fx * rect.w, off.y + rect.y + fy * rect.h); await page.waitForTimeout(wait); };
console.log('canvas', JSON.stringify(rect));
await shot('00-player');
await click(0.211, 0.586, 4000);   // New Game -> night 1
await shot('01-night-start');
const t0 = Date.now();
const steps = [
  async () => { await click(0.041, 0.609, 1800); await shot('02-left-light'); },
  async () => { await click(0.041, 0.475, 1800); await shot('03-left-door'); },
  async () => { await click(0.959, 0.609, 1800); await shot('04-right-light'); },
  async () => { await click(0.959, 0.475, 1800); await shot('05-right-door'); },
  async () => { await click(0.498, 0.924, 2500); await shot('06-tablet-up'); await click(0.23, 0.84, 2200); await shot('07-cam'); },
  async () => { await click(0.498, 0.924, 2500); await shot('08-tablet-down'); },
  async () => { await click(0.041, 0.475, 900); await click(0.959, 0.475, 900); await click(0.041, 0.609, 700); await click(0.959, 0.609, 700); await shot('09-clear'); },
  async () => { await click(0.498, 0.924, 2500); await click(0.39, 0.84, 2200); await shot('10-cam2'); await click(0.498, 0.924, 1800); },
];
let i = 0;
for (let elapsed = 0; elapsed < 585; ) {
  await shot(`20-t${Math.round(elapsed)}`);
  if (i < steps.length) await steps[i++]();
  await page.waitForTimeout(68000);
  elapsed = (Date.now() - t0) / 1000;
}
await shot('30-end');
console.log('elapsed', Math.round((Date.now() - t0) / 1000) + 's');
console.log('errors:', errors.length ? errors.join('\n') : 'none');
await browser.close();
