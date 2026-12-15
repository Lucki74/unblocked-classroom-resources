const pw = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const b = await pw.chromium.launch({ args: ['--no-sandbox','--use-gl=swiftshader','--enable-unsafe-swiftshader'] });
const p = await (await b.newContext({ viewport:{width:1000,height:600} })).newPage();
await p.goto('http://localhost:3111/play/eaglercraft', { waitUntil: 'domcontentloaded' });
await p.waitForTimeout(25000);
const F = () => p.frames().find(f=>f.url().includes('/games/eaglercraft/'));
await F().evaluate(() => { window.__kd=[]; window.addEventListener('keydown',e=>window.__kd.push(e.code+(e.isTrusted?'':'*')),true); });
// force the Safari symptom: iframe unfocused, focus on page body
await p.evaluate(() => { document.querySelector('iframe').blur(); window.focus(); document.body.focus(); });
console.log('active', await p.evaluate(()=>document.activeElement.tagName));
await p.keyboard.press('KeyW');
await p.waitForTimeout(300);
console.log('keys seen in game', JSON.stringify(await F().evaluate(()=>window.__kd)));
// a click then restores focus
await p.evaluate(() => { document.querySelector('iframe').blur(); document.body.focus(); });
await p.mouse.click(500, 250); await p.waitForTimeout(300);
await p.keyboard.press('KeyQ'); await p.waitForTimeout(300);
console.log('after click', JSON.stringify(await F().evaluate(()=>window.__kd)), await p.evaluate(()=>document.activeElement.tagName));
await b.close();
