const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const b = await chromium.launch({ args: ['--no-sandbox','--autoplay-policy=no-user-gesture-required'] });
const mode = process.argv[2] || 'key';
const ctx = await b.newContext(mode==='touch' ? { viewport:{width:900,height:500}, hasTouch:true, isMobile:true } : { viewport:{width:1000,height:600} });
const p = await ctx.newPage();
const t0=Date.now();
await p.goto('http://localhost:3111/play/underrun', { waitUntil: 'domcontentloaded' });
const F = () => p.frames().find(f=>f.url().includes('/games/underrun/'));
const probe = () => F().evaluate(() => ({ex: entity_player && Math.round(entity_player.x), ez: entity_player && Math.round(entity_player.z), lvl: current_level, oc: typeof document.onclick}));
await p.waitForTimeout(2500);
const box = await p.locator('iframe').boundingBox();
const cx = box.x+box.width/2, cy = box.y+box.height/2;
// early input BEFORE audio ready
console.log('pre', JSON.stringify(await probe()), Date.now()-t0);
if (mode==='touch') await p.touchscreen.tap(cx, cy); else { if (process.argv[3]==='focus') await p.evaluate(()=>document.querySelector('iframe').focus()); await p.keyboard.press('Space'); }
for (let i=0;i<40;i++){ await p.waitForTimeout(500); const s=await probe(); if(s.lvl>0){ console.log('started after', Date.now()-t0, JSON.stringify(s)); break;} if(i==39) console.log('NEVER started', JSON.stringify(s)); }
await p.waitForTimeout(1500);
if (mode==='key') {
  for (const k of ['ArrowDown','ArrowRight','KeyD','KeyS']) { const a=await probe(); await p.keyboard.down(k); await p.waitForTimeout(600); const c=await probe(); await p.keyboard.up(k); console.log('real', k, JSON.stringify(a), '->', JSON.stringify(c)); }
} else {
  const sx = box.x+box.width*0.2, sy = box.y+box.height*0.6;
  const cdp = await ctx.newCDPSession(p);
  const a=await probe();
  await cdp.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x:sx,y:sy,id:1}]});
  await cdp.send('Input.dispatchTouchEvent',{type:'touchMove',touchPoints:[{x:sx+60,y:sy,id:1}]});
  await p.waitForTimeout(2500);
  console.log('touch', JSON.stringify(a), '->', JSON.stringify(await probe()));
  await cdp.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]});
}
await p.screenshot({path:`public/_diag/under-${mode}-1.png`});
await b.close();
