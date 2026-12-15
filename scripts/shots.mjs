// shots.mjs <port> <id...> — screenshot games that defeat the stability check:
// CDP capture (no animation-stability wait) for canvas games, commit-style load
// for pages whose load event never fires (in-flight XHRs etc.).
import { writeFileSync } from 'fs';

const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');

const [port, ...ids] = process.argv.slice(2);
const browser = await chromium.launch();

for (const id of ids) {
  const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e.message || e).slice(0, 120)));
  const t0 = Date.now();
  try {
    // commit: resolve when the main frame commits, ignore pending subresources
    await page.goto(`http://localhost:${port}/games/${id}/index.html`, {
      waitUntil: 'commit',
      timeout: 30000,
    });
    await page.waitForTimeout(10000);
    const client = await page.context().newCDPSession(page);
    const { data } = await client.send('Page.captureScreenshot', { format: 'png' });
    writeFileSync(`public/thumbs/${id}.png`, Buffer.from(data, 'base64'));
    console.log(`${id}: ok ${Date.now() - t0}ms${errors.length ? ' ERRORS: ' + errors.join(' | ') : ''}`);
  } catch (e) {
    console.log(`${id}: FAIL ${String(e.message || e).slice(0, 140)}`);
  }
  await page.close();
}

await browser.close();