// thumb.mjs <url> <waitMs> <out.webp> [cropX] [cropY] [cropW=320] [cropH=200] — screenshot + crop + webp.
import { execFileSync } from 'node:child_process';
const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
const [url, waitMs, out, cx, cy, cw = '320', ch = '200'] = process.argv.slice(2);
const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await (await browser.newContext({ viewport: { width: 1280, height: 800 } })).newPage();
await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 180000 });
await page.waitForTimeout(Number(waitMs));
const shot = out.replace(/\.webp$/, '.png');
await page.screenshot({ path: shot });
await browser.close();
execFileSync('ffmpeg', ['-y', '-i', shot, '-vf', `crop=${cw}:${ch}:${cx ?? 480}:${cy ?? 300}`, '-quality', '82', out], { stdio: 'ignore' });
console.log(out, execFileSync('cmd', ['/c', 'dir', out.replace(/\//g, '\\')]).toString().match(/(\d[\d,\. ]*)\s{2}'?[\w.]+$/)?.[1] ?? '');