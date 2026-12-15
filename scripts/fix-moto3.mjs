const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const b = await chromium.launch({ args: ['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await b.newPage({ viewport: { width: 1000, height: 600 } });

p.on('pageerror', e=>console.log('perr', String(e).slice(0,200)));
await p.goto('http://127.0.0.1:3111/play/moto-x3m', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(14000);
const F = () => p.frames().find(f=>f.url().includes('/games/moto-x3m/'));
const st = () => F().evaluate(() => Phaser.GAMES[0].state.current);
const box = await p.locator('iframe').boundingBox();
console.log(JSON.stringify(box));
await p.mouse.click(box.x+box.width*0.84, box.y+box.height*0.41); await p.waitForTimeout(5000); console.log(await st());
await p.mouse.click(box.x+157*box.width/800*0.0+178-40, 497); await p.waitForTimeout(9000); console.log(await st());
await p.waitForTimeout(8000); console.log(await st());
await p.screenshot({path:'public/_diag/moto-g1.png'});
await p.keyboard.down('ArrowUp'); await p.keyboard.down('ArrowRight'); await p.waitForTimeout(3000);
await p.screenshot({path:'public/_diag/moto-g2.png'});
await b.close();
