import { chromium } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const b = await chromium.launch();
const p = await b.newPage();
await p.goto(process.argv[2], { waitUntil: 'domcontentloaded', timeout: 60000 });
await p.waitForTimeout(2000);
await p.mouse.click(400, 300);
for (let i = 0; i < 12; i++) {
  await p.waitForTimeout(3000);
  const v = await p.evaluate(() => { const e = document.getElementById('title-screen'); return e && getComputedStyle(e).display + ' ' + (e.offsetParent !== null); });
  console.log(i * 3 + 's', v);
  if (/^(block|list-item|flex).*true/.test(v)) break;
}
await b.close(); process.exit(0);
