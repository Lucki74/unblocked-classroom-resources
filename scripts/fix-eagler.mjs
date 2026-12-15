const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const pw = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const b = process.env.WK ? await pw.webkit.launch() : await chromium.launch({ args: ['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader','--ignore-gpu-blocklist'] });
const T = (process.env.WK ? 'wk' : 'cr') + (process.env.TOUCH ? 't' : '');
const TOUCH=!!process.env.TOUCH;
const ctx = await b.newContext(TOUCH ? { viewport:{width:1180,height:820}, hasTouch:true, isMobile:true, userAgent:'Mozilla/5.0 (iPad; CPU OS 17_5 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.5 Mobile/15E148 Safari/604.1' } : { viewport:{width:1000,height:600} });
const p = await ctx.newPage();
p.on('pageerror',e=>console.log('PE',String(e).slice(0,300)));

await p.addInitScript(() => {
  const orig = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (t, fn, o) {
    if (/^key(down|up)$/.test(t)) {
      const tn = this === window ? 'window' : this === document ? 'document' : (this.tagName || this.constructor.name);
      console.log('KLOG register ' + t + ' on ' + tn);
      const w = fn;
      fn = function (e) { console.log('KLOG got ' + t + ' on ' + tn + ' code=' + e.code + ' key=' + e.key + ' kc=' + e.keyCode + ' trusted=' + e.isTrusted + ' dp=' + e.defaultPrevented); return typeof w === 'function' ? w.apply(this, arguments) : w.handleEvent(e); };
    }
    return orig.call(this, t, fn, o);
  };
});
await p.goto('http://localhost:3111/play/eaglercraft', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(25000);
const click=async(x,y)=>{ if(TOUCH) await p.touchscreen.tap(x,y); else await p.mouse.click(x,y); };
const shot=async n=>p.screenshot({path:`public/_diag/eagler-${T}-${n}.png`});
await click(TOUCH?590:500,TOUCH?421:326); await p.waitForTimeout(20000); await shot(1);
await click(TOUCH?683:578,TOUCH?691:549); await p.waitForTimeout(3000); await shot(2);
await click(TOUCH?590:500,TOUCH?374:317); await p.waitForTimeout(3000); await shot(3);
await click(TOUCH?495:420,TOUCH?724:573); await p.waitForTimeout(30000); await shot(4);
await click(TOUCH?590:500,TOUCH?500:380); await p.waitForTimeout(1500);
console.log('active', await p.evaluate(()=>[document.activeElement.tagName, document.querySelector('iframe').contentDocument.pointerLockElement && 'locked']));
await shot(5);
await p.keyboard.down('KeyW'); await p.waitForTimeout(1500); await p.keyboard.up('KeyW'); await shot(6);
const br=(code,key,kc,down)=>p.evaluate(([code,key,kc,down]) => document.querySelector('iframe').contentWindow.postMessage({ucr:1,type:'key',key,code,keyCode:kc,down}, location.origin),[code,key,kc,down]);
await br('KeyW','w',87,true); await p.waitForTimeout(1500); await br('KeyW','w',87,false); await shot(7);
await br('KeyE','e',69,true); await p.waitForTimeout(150); await br('KeyE','e',69,false); await p.waitForTimeout(800); await shot(8);
await b.close();
