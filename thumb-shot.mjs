import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const b = await chromium.launch();
for (const [id, w, h, wait] of [['2048', 900, 700, 1500], ['hextris', 900, 700, 3500]]) {
  const p = await b.newPage({ viewport: { width: w, height: h } });
  await p.goto(`http://localhost:3111/play/${id}`);
  await p.waitForSelector('iframe');
  await p.waitForTimeout(wait);
  const el = await p.$('iframe');
  await el.screenshot({ path: `thumb-${id}.png` });
  await p.close();
}
await b.close();
