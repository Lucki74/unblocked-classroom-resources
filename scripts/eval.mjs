// eval.mjs <url> <waitMs> <jsExpr> — load page, wait, evaluate expression in main frame, print.
const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const [url, waitMs, expr] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 120000 });
await page.waitForTimeout(Number(waitMs));
try {
  const out = await page.evaluate(expr);
  console.log(typeof out === 'string' ? out : JSON.stringify(out, null, 1));
} catch (e) { console.log('ERR', String(e).slice(0, 300)); }
await browser.close();