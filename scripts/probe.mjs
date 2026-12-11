// probe.mjs <url> [waitMs] [shotName] — logs external requests, console errors, screenshots.
const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');

const url = process.argv[2];
const waitMs = Number(process.argv[3] ?? 12000);
const shot = process.argv[4];
const browser = await chromium.launch({
  args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--allow-file-access-from-files'],
});
const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
const page = await ctx.newPage();
const external = new Set();
const errors = [];
page.on('request', (r) => {
  try { const h = new URL(r.url()).hostname; if (h !== 'localhost' && h !== '192.168.1.12') external.add(r.url().slice(0, 120)); } catch {}
});
page.on('console', (m) => { if (m.type() === 'error') errors.push(m.text().slice(0, 200)); });
page.on('pageerror', (e) => errors.push('PAGE: ' + String(e).slice(0, 200)));
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(waitMs);
if (shot) await page.screenshot({ path: shot });
console.log('TITLE:', await page.title());
console.log('EXTERNAL REQUESTS:'); external.forEach((u) => console.log('  ', u));
console.log('CONSOLE ERRORS (' + errors.length + '):'); errors.slice(0, 15).forEach((e) => console.log('  ', e));
await browser.close();