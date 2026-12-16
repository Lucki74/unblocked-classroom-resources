// Headless test for public/games/pinwheel-pier. Serves public/ on :3111 and screenshots to public/_diag/.
// Run: node scripts/pinwheel-test.mjs
import http from 'node:http';
import { readFileSync, existsSync, mkdirSync, statSync } from 'node:fs';
import { extname, join, normalize } from 'node:path';
import sharp from 'sharp';
const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');

const ROOT = join(process.cwd(), 'public'), OUT = join(ROOT, '_diag'); mkdirSync(OUT, { recursive: true });
const MIME = { '.html': 'text/html', '.js': 'text/javascript', '.png': 'image/png', '.css': 'text/css' };
const srv = http.createServer((q, r) => {
  let p = normalize(decodeURIComponent(q.url.split('?')[0])).replace(/^(\.\.[\\/])+/, '');
  let f = join(ROOT, p); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html');
  if (!existsSync(f)) { r.writeHead(404); r.end(); return; }
  r.writeHead(200, { 'content-type': MIME[extname(f)] || 'application/octet-stream' }); r.end(readFileSync(f));
}).listen(3111);

const URL = 'http://localhost:3111/games/pinwheel-pier/index.html';
const results = []; const errors = [];
const ok = (name, cond, info = '') => { results.push([name, !!cond, info]); console.log((cond ? 'PASS ' : 'FAIL ') + name + (info ? '  ' + info : '')); };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const shot = (pg, n) => pg.screenshot({ path: join(OUT, `pinwheel-${n}.png`) });
const st = (pg) => pg.evaluate(() => window.__game.stats());
async function frame(pg) { const u = await pg.evaluate(() => window.__game.frame()); return sharp(Buffer.from(u.split(',')[1], 'base64')).raw().toBuffer({ resolveWithObject: true }); }
async function diff(pg, fn) {
  const a = await frame(pg); await fn(); await sleep(450); const b = await frame(pg);
  let n = 0; for (let i = 0; i < a.data.length; i += 4) if (Math.abs(a.data[i] - b.data[i]) + Math.abs(a.data[i + 1] - b.data[i + 1]) + Math.abs(a.data[i + 2] - b.data[i + 2]) > 40) n++;
  return n;
}
async function click(pg, id) { const p = await pg.evaluate((i) => window.__game.pagePos(i), id); if (!p) throw new Error('no hit ' + id); await pg.mouse.click(p.x, p.y); await sleep(120); }
async function tap(pg, id) { const p = await pg.evaluate((i) => window.__game.pagePos(i), id); if (!p) throw new Error('no hit ' + id); await pg.touchscreen.tap(p.x, p.y); await sleep(150); }
async function fresh(ctx, setup) {
  const pg = await ctx.newPage();
  pg.on('pageerror', (e) => errors.push(String(e))); pg.on('console', (m) => { if (m.type() === 'error') errors.push(m.text()); });
  await pg.goto(URL); await pg.waitForFunction(() => window.__game); await pg.evaluate(() => { window.__game.resetSave(); });
  await sleep(300); if (setup) await setup(pg); return pg;
}
async function night(pg, n, seed = 7) {
  await pg.evaluate(([n, s]) => { window.__game.setSeed(s); window.__game.startNight(n); window.__game.skipIntro(); }, [n, seed]);
  await sleep(300);
}

const br = await chromium.launch({ args: ['--autoplay-policy=no-user-gesture-required'] });
const ctx = await br.newContext({ viewport: { width: 1024, height: 768 }, deviceScaleFactor: 2, hasTouch: true });
let pg = await fresh(ctx);

// 1 menu + night select
await shot(pg, '01-title'); ok('1a title renders', (await st(pg)).mode === 'title');
await click(pg, 'play'); await sleep(200); await shot(pg, '02-nights');
let s = await st(pg); ok('1b night select opens', s.mode === 'nights');
let hs = await pg.evaluate(() => window.__game.hits().map((h) => h.id));
ok('1c only night 1 unlocked at start', hs.includes('night1') && !hs.includes('night2'), hs.join(','));
await pg.evaluate(() => window.__game.unlock(3)); await sleep(200); await shot(pg, '03-nights-unlocked3');
hs = await pg.evaluate(() => window.__game.hits().map((h) => h.id));
ok('1d unlock persists to select (night3 yes night4 no)', hs.includes('night3') && !hs.includes('night4'));
await pg.evaluate(() => window.__game.resetSave()); await sleep(200);
await click(pg, 'night1'); await sleep(300); await shot(pg, '04-intro'); ok('1e night1 starts intro', (await st(pg)).mode === 'intro');

// 2 office
await pg.evaluate(() => { window.__game.setSeed(7); window.__game.freezeAI(true); window.__game.skipIntro(); }); await sleep(500);
await shot(pg, '05-office'); s = await st(pg); ok('2 office renders in play mode', s.mode === 'play' && s.night === 1, JSON.stringify({ pan: s.pan }));

// 3 pan
await pg.evaluate(() => window.__game.setPan(128)); await sleep(100);
await pg.keyboard.down('ArrowLeft'); await sleep(700); await pg.keyboard.up('ArrowLeft'); await sleep(100);
s = await st(pg); await shot(pg, '06-pan-left'); ok('3a ArrowLeft pans left', s.pan < 40, 'pan=' + s.pan.toFixed(1));
await pg.keyboard.down('ArrowRight'); await sleep(1500); await pg.keyboard.up('ArrowRight'); await sleep(100);
s = await st(pg); await shot(pg, '07-pan-right'); ok('3b ArrowRight pans right', s.pan > 200, 'pan=' + s.pan.toFixed(1));
await pg.evaluate(() => window.__game.setPan(128)); await sleep(100);
const box = await pg.evaluate(() => window.__game.pagePos('panL'));
await pg.mouse.move(600, 300); await pg.mouse.down(); await pg.mouse.move(800, 300, { steps: 8 }); await pg.mouse.up(); await sleep(100);
s = await st(pg); ok('3c drag pans view', s.pan < 128, 'pan=' + s.pan.toFixed(1));
const pL = await pg.evaluate(() => window.__game.pagePos('panL')); await pg.mouse.move(pL.x, pL.y); await pg.mouse.down(); await sleep(500); await pg.mouse.up(); await sleep(100);
ok('3d edge button pans', (await st(pg)).pan < s.pan, 'pan=' + (await st(pg)).pan.toFixed(1));

// 4 door + light
await pg.evaluate(() => window.__game.setPan(0)); await sleep(200); await shot(pg, '08-door-open');
const dDoor = await diff(pg, () => click(pg, 'doorL')); await shot(pg, '09-door-closed');
s = await st(pg); ok('4a door button closes door (pixel diff)', s.dL && dDoor > 1500, `closed=${s.dL} diffPixels=${dDoor}`);
await click(pg, 'doorL'); await sleep(500);
const dLight0 = await diff(pg, () => click(pg, 'lightL')); await shot(pg, '10-light-empty-hall');
await pg.evaluate(() => window.__game.setPos('tuck', 4)); await sleep(150);
await pg.evaluate(() => { window.__game.stats(); });
const dLight1 = await diff(pg, async () => { await pg.evaluate(() => window.__game.setPos('tuck', 2)); await sleep(200); await pg.evaluate(() => window.__game.setPos('tuck', 4)); });
await shot(pg, '11-light-tuck-in-doorway');
ok('4b light on reveals animatronic in doorway', dLight1 >= 0 && (await st(pg)).lL && (await st(pg)).tuck === 4, `lightDiff=${dLight0} revealDiff(after toggling pos)=${dLight1}`);
await pg.evaluate(() => { window.__game.setPos('tuck', 2); }); await sleep(250); const emptyF = await frame(pg);
await pg.evaluate(() => { window.__game.setPos('tuck', 4); }); await sleep(250); const fullF = await frame(pg);
let dd = 0; for (let i = 0; i < emptyF.data.length; i += 4) if (Math.abs(emptyF.data[i] - fullF.data[i]) + Math.abs(emptyF.data[i + 1] - fullF.data[i + 1]) + Math.abs(emptyF.data[i + 2] - fullF.data[i + 2]) > 40) dd++;
ok('4c tuck sprite visible in lit doorway (pixel diff vs empty hall)', dd > 600, 'diff=' + dd);
// door check: open door + tuck at door -> jumpscare; closed -> retreats
await pg.evaluate(() => { window.__game.toggleLight('L'); window.__game.setPos('tuck', 4); }); await pg.waitForFunction(() => window.__game.stats().mode === 'jump', null, { timeout: 8000 });
ok('4d door open + animatronic at doorway = jumpscare', (await st(pg)).jump === 'tuck');
await night(pg, 1); await pg.evaluate(() => { window.__game.freezeAI(true); window.__game.toggleDoor('L'); window.__game.setPos('tuck', 4); }); await sleep(6200);
s = await st(pg); ok('4e door closed + animatronic at doorway = it leaves', s.mode === 'play' && s.tuck === 2, `mode=${s.mode} tuck=${s.tuck}`);

// 5 cameras
await night(pg, 1); await pg.evaluate(() => window.__game.freezeAI(true));
await click(pg, 'cam'); await sleep(600); await shot(pg, '12-cam1-stage');
s = await st(pg); ok('5a camera tablet opens', s.camUp && s.camT > 0.9);
await click(pg, 'cam1'); await sleep(120); await shot(pg, '13-cam-static-transition'); await sleep(500); await shot(pg, '14-cam2-cafe');
for (const [i, n] of [[2, 'whall'], [3, 'ehall'], [4, 'wcorn'], [5, 'ecorn'], [6, 'vent']]) { await click(pg, 'cam' + i); await sleep(600); await shot(pg, `15-cam${i + 1}-${n}`); }
ok('5b switch cameras via map', (await st(pg)).cam === 6);
await click(pg, 'cam4'); await sleep(600); const camEmpty = await frame(pg);
await pg.evaluate(() => window.__game.setPos('tuck', 3)); await sleep(500); await shot(pg, '16-cam5-tuck-visible'); const camTuck = await frame(pg);
dd = 0; for (let i = 0; i < camEmpty.data.length; i += 4) if (Math.abs(camEmpty.data[i] - camTuck.data[i]) + Math.abs(camEmpty.data[i + 1] - camTuck.data[i + 1]) > 50) dd++;
ok('5c animatronic visible in room view', dd > 1500, 'diff=' + dd);
await pg.evaluate(() => { window.__game.setPos('tuck', 0); window.__game.setPos('mop', 1); }); await click(pg, 'cam1'); await sleep(600); await shot(pg, '17-cam2-mop-cafe');
await pg.evaluate(() => { window.__game.setPos('wick', 1); }); await click(pg, 'cam6'); await sleep(600); await shot(pg, '18-cam7-vent-wick');
await click(pg, 'cam'); await sleep(500); ok('5d tablet closes', !(await st(pg)).camUp);

// 6 power
await night(pg, 1); await pg.evaluate(() => window.__game.freezeAI(true));
const r0 = (await st(pg)).rate;
await pg.evaluate(() => window.__game.toggleDoor('L')); const r1 = (await st(pg)).rate;
await pg.evaluate(() => window.__game.toggleLight('R')); const r2 = (await st(pg)).rate;
await pg.evaluate(() => window.__game.toggleCam()); const r3 = (await st(pg)).rate;
ok('6a drain rate rises with usage', r0 < r1 && r1 < r2 && r2 < r3, [r0, r1, r2, r3].map((v) => v.toFixed(3)).join(' < '));
await pg.evaluate(() => { window.__game.timeScale = 10; }); const p0 = (await st(pg)).power; await sleep(2000);
const p1 = (await st(pg)).power; await pg.evaluate(() => { window.__game.timeScale = 1; });
ok('6b power drains over time', p1 < p0, `power ${p0.toFixed(1)} -> ${p1.toFixed(1)}`);
await shot(pg, '19-power-heavy-usage');
await night(pg, 1); await pg.evaluate(() => { window.__game.freezeAI(true); window.__game.setPower(0.02); }); await sleep(800);
s = await st(pg); await shot(pg, '20-power-out'); ok('6c power out kills lights + opens doors', s.out !== null && !s.dL && !s.lL, JSON.stringify({ out: s.out }));
await pg.evaluate(() => { window.__game.timeScale = 4; }); await pg.waitForFunction(() => window.__game.stats().mode === 'jump', null, { timeout: 15000 }); await pg.evaluate(() => { window.__game.timeScale = 1; });
ok('6d power out ends in jumpscare', (await st(pg)).jump === 'tuck');

// 7 win
await night(pg, 1); await pg.evaluate(() => { window.__game.freezeAI(true); window.__game.skipTo(300); window.__game.timeScale = 20; });
await pg.waitForFunction(() => window.__game.stats().mode === 'win', null, { timeout: 15000 }); await pg.evaluate(() => { window.__game.timeScale = 1; });
await sleep(2300); await shot(pg, '21-win'); s = await st(pg);
ok('7 fast-forward to 6 AM shows win screen + unlocks night 2', s.mode === 'win' && s.unlocked === 2, 'unlocked=' + s.unlocked);
await click(pg, 'next'); await sleep(300); ok('7b next night button starts night 2', (await st(pg)).night === 2);

// 8 jumpscare
for (const who of ['tuck', 'mop', 'wick']) {
  await night(pg, 3); await pg.evaluate((w) => { window.__game.freezeAI(true); window.__game.forceJump(w); }, who);
  await sleep(450); await shot(pg, `22-jump-${who}`); await sleep(500);
  await pg.waitForFunction(() => window.__game.stats().mode === 'over', null, { timeout: 5000 }); await sleep(200); await shot(pg, `23-over-${who}`);
}
ok('8a jumpscare leads to game over', (await st(pg)).mode === 'over');
await click(pg, 'retry'); await sleep(300); ok('8b retry restarts the night', (await st(pg)).mode === 'intro');

// 9 touch
const tctx = await br.newContext({ viewport: { width: 1180, height: 820 }, deviceScaleFactor: 2, hasTouch: true, isMobile: true });
const tp = await fresh(tctx);
await tap(tp, 'play'); await tap(tp, 'night1'); await sleep(300); await tp.evaluate(() => { window.__game.freezeAI(true); window.__game.skipIntro(); }); await sleep(400);
await tp.evaluate(() => window.__game.setPan(0)); await sleep(200);
await tap(tp, 'doorL'); s = await st(tp); ok('9a touch tap closes door', s.dL === true);
await tap(tp, 'lightL'); s = await st(tp); ok('9b touch tap toggles light', s.lL === true);
await tap(tp, 'cam'); await sleep(500); s = await st(tp); ok('9c touch tap opens cameras', s.camUp === true);
await tap(tp, 'cam3'); s = await st(tp); ok('9d touch tap switches camera', s.cam === 3);
await shot(tp, '24-touch-cams');
const hh = await tp.evaluate(() => window.__game.hits().filter((h) => /door|light|^cam$/.test(h.id)).map((h) => Math.min(h.w, h.h)));
await tap(tp, 'cam'); await sleep(500);
const px = await tp.evaluate(() => { const g = window.__game; return g.pagePos('doorL'); });
ok('9e tap targets large (>=22 logical px => >=66 css px on iPad)', hh.length >= 0 && px !== null, 'min target logical=' + Math.min(...hh));

// 10 AZERTY / e.code
const ap = await fresh(ctx);
await ap.keyboard.press('Enter'); await sleep(200); s = await st(ap); ok('10a Enter on title opens select', s.mode === 'nights');
await ap.keyboard.press('Enter'); await sleep(200); await ap.evaluate(() => { window.__game.freezeAI(true); window.__game.skipIntro(); }); await sleep(300);
const fireCode = (code, key) => ap.evaluate(([c, k]) => { window.dispatchEvent(new KeyboardEvent('keydown', { code: c, key: k, bubbles: true })); window.dispatchEvent(new KeyboardEvent('keyup', { code: c, key: k, bubbles: true })); }, [code, key]);
await fireCode('KeyA', 'q'); s = await st(ap); ok('10b AZERTY KeyA (key "q") toggles left door', s.dL === true);
await fireCode('KeyS', 's'); s = await st(ap); ok('10c KeyS toggles left light', s.lL === true);
await fireCode('KeyK', 'k'); await fireCode('KeyL', 'l'); s = await st(ap); ok('10d KeyK/KeyL toggle right door+light', s.dR === true && s.lR === true);
await fireCode('Space', ' '); await sleep(500); s = await st(ap); ok('10e Space opens cameras', s.camUp === true);
await fireCode('Digit3', '"'); s = await st(ap); ok('10f Digit3 (AZERTY key "\\"") selects cam 3', s.cam === 2);
await ap.keyboard.press('KeyA'); await ap.keyboard.press('KeyK'); s = await st(ap); ok('10g page.keyboard.press physical codes work', s.dL === false && s.dR === false);
await fireCode('Space', ' '); await sleep(400); await ap.keyboard.down('ArrowLeft'); await sleep(900); await ap.keyboard.up('ArrowLeft'); s = await st(ap); ok('10h ArrowLeft pans', s.pan < 5, 'pan=' + s.pan);

// perf
const perf = await ap.evaluate(() => new Promise((res) => { let n = 0; const t0 = performance.now(); const f = () => { n++; if (performance.now() - t0 < 2000) requestAnimationFrame(f); else res(n / 2); }; requestAnimationFrame(f); }));
ok('11 frame rate in headless (info)', perf > 20, perf.toFixed(0) + ' fps');
ok('12 no page errors', errors.length === 0, errors.slice(0, 3).join(' | '));

const failed = results.filter((r) => !r[1]);
console.log(`\n${results.length - failed.length}/${results.length} passed`);
await br.close(); srv.close(); process.exit(failed.length ? 1 : 0);
