// play-check.mjs <ids> [base] — opens each game through /play/<id>, presses keys, tries fill-the-tab
process.on('uncaughtException', (e) => console.error('uncaught', e.message.split('\n')[0]));
// and Escape, then checks Back returns to the detail page. Shots land in design/shots/play-check/.
import { mkdirSync } from 'node:fs';
const { chromium, webkit } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const sharp = (await import('sharp')).default;
const [ids = 'hextris', base = 'http://localhost:4321/', engine = 'chromium'] = process.argv.slice(2);
const out = 'design/shots/play-check';
mkdirSync(out, { recursive: true });
const browser = await (engine === 'webkit' ? webkit : chromium).launch({ args: engine === 'webkit' ? [] : ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--autoplay-policy=no-user-gesture-required'] });
const diff = async (a, b) => {
  const [x, y] = await Promise.all([a, b].map((p) => sharp(p).resize(160, 100, { fit: 'fill' }).raw().toBuffer()));
  let d = 0; for (let i = 0; i < x.length; i++) d += Math.abs(x[i] - y[i]);
  return +(d / x.length).toFixed(1);
};
for (const id of ids.split(',')) {
  const ctx = await browser.newContext({ viewport: { width: 1366, height: 900 } });
  const page = await ctx.newPage();
  const r = { id };
  const errors = [];
  page.on('dialog', (d) => { r.dialog = d.message().slice(0, 60); d.dismiss().catch(() => {}); });
  page.on('pageerror', (e) => errors.push(e.message.slice(0, 120)));

  try {
    await page.goto(base + 'game/' + id, { waitUntil: 'load' });
    await page.click('a.play');
    await page.waitForURL('**/play/' + id + '**');
    const frame = page.locator('iframe.frame');
    await frame.waitFor();
    const heavy = /eagler|ragdoll|escape-road|snow-rider|sandboxels|fnaf|classicube|q1k3/.test(id);
    await page.waitForTimeout(heavy ? 25000 : 8000);
    r.src = await frame.getAttribute('src');
    const s1 = `${out}/${id}-1.png`, s2 = `${out}/${id}-2.png`;
    await frame.screenshot({ path: s1 });
    const box = await frame.boundingBox();
    await page.mouse.click(box.x + box.width / 2, box.y + box.height / 2);
    await page.waitForTimeout(1500);
    for (const k of ['Space', 'Enter', 'ArrowRight', 'ArrowUp', 'KeyW', 'KeyD']) {
      await page.keyboard.down(k); await page.waitForTimeout(500); await page.keyboard.up(k);
    }
    await page.waitForTimeout(1500);
    await frame.screenshot({ path: s2 });
    r.changed = await diff(s1, s2);
    await page.click('[data-mute]');
    r.muted = await page.getAttribute('[data-mute]', 'aria-pressed');
    await page.click('[data-mute]');
    await page.click('[data-theater]');
    r.fullOn = await page.locator('.wrap-play.full').count();
    r.exitPill = await page.locator('[data-exit]').isVisible();
    await page.mouse.click(box.x + 200, box.y + 300).catch(() => {});
    await page.keyboard.press('Escape');
    await page.waitForTimeout(400);
    r.fullAfterEsc = await page.locator('.wrap-play.full').count();
    if (r.fullAfterEsc) { await page.click('[data-exit]'); r.pillExit = await page.locator('.wrap-play.full').count() === 0; }
    await page.goBack();
    await page.waitForTimeout(800);
    r.backTo = new URL(page.url()).pathname;
  } catch (e) { r.fail = e.message.split('\n')[0]; }
  r.errors = errors.slice(0, 3);
  console.log(JSON.stringify(r));
  await ctx.close();
}
await browser.close();
