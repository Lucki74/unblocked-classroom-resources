// thumbs.mjs [port] — load every game in public/games, screenshot it to public/thumbs/<id>.png,
// and report console/page errors per game. Doubles as the "does it work" sweep.
import { readdirSync, mkdirSync } from 'fs';

const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');

const port = process.argv[2] || 3100;
const ids = readdirSync('public/games', { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

mkdirSync('public/thumbs', { recursive: true });

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

for (const id of ids) {
  const errors = [];
  const onErr = (e) => errors.push(String(e.message || e).slice(0, 120));
  page.on('pageerror', onErr);
  const t0 = Date.now();
  try {
    await page.goto(`http://localhost:${port}/games/${id}/index.html`, {
      waitUntil: 'domcontentloaded',
      timeout: 30000,
    });
    await page.waitForTimeout(6000);
    await page.screenshot({ path: `public/thumbs/${id}.png` });
    console.log(
      `${id}: ok ${Date.now() - t0}ms${errors.length ? ' ERRORS: ' + errors.join(' | ') : ''}`
    );
  } catch (e) {
    console.log(`${id}: FAIL ${String(e.message || e).slice(0, 100)}`);
  }
  page.off('pageerror', onErr);
}

await browser.close();
console.log('done');