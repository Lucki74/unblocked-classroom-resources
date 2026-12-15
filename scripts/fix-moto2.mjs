const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const b = await chromium.launch({ args: ['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 600 } });
await p.goto('http://127.0.0.1:3111/play/moto-x3m', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(14000);
await p.mouse.click(830, 340); await p.waitForTimeout(5000);
const pts=[[178,488],[170,480],[185,500],[130,260],[130,400]];
let i=0;
for (const [x,y] of pts){ await p.mouse.move(x,y); await p.waitForTimeout(200); await p.mouse.down(); await p.waitForTimeout(100); await p.mouse.up(); await p.waitForTimeout(4000); await p.screenshot({path:`public/_diag/moto-p${i++}.png`}); }
await b.close();
