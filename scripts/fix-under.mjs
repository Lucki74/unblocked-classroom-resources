const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const b = await chromium.launch({ args: ['--no-sandbox','--autoplay-policy=no-user-gesture-required'] });
const mode = process.argv[2] || 'key';
const ctx = await b.newContext(mode==='touch' ? { viewport:{width:900,height:500}, hasTouch:true, isMobile:true } : { viewport:{width:1000,height:600} });
const p = await ctx.newPage();
p.on('pageerror', e=>console.log('perr', String(e).slice(0,200)));
await p.goto('http://localhost:3111/play/underrun', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(6000);
const F = () => p.frames().find(f=>f.url().includes('/games/underrun/'));
const probe = () => F().evaluate(() => ({ex: entity_player && Math.round(entity_player.x), ez: entity_player && Math.round(entity_player.z), keys: JSON.stringify(keys), lvl: current_level, oc: typeof document.onclick}));
console.log('pre', JSON.stringify(await probe().catch(e=>String(e))));
const box = await p.locator('iframe').boundingBox();
const cx = box.x+box.width/2, cy = box.y+box.height/2;
if (mode==='touch') { await p.touchscreen.tap(cx, cy); } else { await p.mouse.click(cx, cy); }
await p.waitForTimeout(6000);
console.log('started', JSON.stringify(await probe().catch(e=>String(e))));
await p.screenshot({path:`public/_diag/under-${mode}-0.png`});
if (mode==='key') {
  await p.keyboard.down('ArrowRight'); await p.waitForTimeout(800);
  console.log('realkey', JSON.stringify(await probe())); await p.keyboard.up('ArrowRight');
  // bridge path
  await p.evaluate(() => document.querySelector('iframe').contentWindow.postMessage({ucr:1,type:'key',key:'ArrowDown',code:'ArrowDown',keyCode:40,down:true}, location.origin));
  await p.waitForTimeout(800);
  console.log('bridge', JSON.stringify(await probe()));
} else {
  const sx = box.x+box.width*0.2, sy = box.y+box.height*0.6;
  const cdp = await ctx.newCDPSession(p);
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx+60,y:sy,id:1}]});
  await p.waitForTimeout(800);
  console.log('touch', JSON.stringify(await probe()));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
await p.screenshot({path:`public/_diag/under-${mode}-1.png`});
await b.close();
