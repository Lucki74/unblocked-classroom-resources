import { chromium, webkit } from 'file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs';
const BASE = process.argv[3] || 'http://localhost:4321/'; // pages are appended as paths
const OUT = process.argv[4] || 'design/shots/';
const pages = (process.argv[2] || 'index,games/hextris,play/hextris,settings,about').split(',');
const VP = { desk: [1366, 768], ipadL: [1080, 810], ipadP: [810, 1080] };
const engines = { chromium, webkit };
for (const [ename, eng] of Object.entries(engines)) {
  const b = await eng.launch();
  for (const scheme of ['dark', 'light']) {
    for (const [vn, [w, h]] of Object.entries(VP)) {
      if (ename === 'webkit' && vn === 'desk') continue;
      const ctx = await b.newContext({ viewport: { width: w, height: h }, colorScheme: scheme, deviceScaleFactor: 1, hasTouch: vn !== 'desk' });
      for (const p of pages) {
        const pg = await ctx.newPage();
        const errs = [];
        pg.on('console', (m) => { if (m.type() === 'error' || m.type() === 'warning') errs.push(m.type() + ': ' + m.text()); });
        pg.on('pageerror', (e) => errs.push('pageerror: ' + e.message));
        await pg.goto(BASE + (p === 'index' ? '' : p), { waitUntil: 'networkidle', timeout: 30000 }).catch((e) => errs.push('goto: ' + e.message));
        await pg.waitForTimeout(1200);
        const overflow = await pg.evaluate(() => document.documentElement.scrollWidth - innerWidth);
        if (ename === 'chromium') await pg.screenshot({ path: `${OUT}${p.replace(/\//g, '_')}-${vn}-${scheme}.png` });
        if (errs.length || overflow > 0) console.log(ename, p, vn, scheme, overflow > 0 ? 'OVERFLOW ' + overflow : '', errs.join(' | '));
        await pg.close();
      }
      await ctx.close();
    }
  }
  await b.close();
}
console.log('done');
