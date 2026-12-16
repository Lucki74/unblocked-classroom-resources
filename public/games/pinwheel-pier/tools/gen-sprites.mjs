// Bakes the animatronic sprites to PNG so they can be eyeballed outside the game.
// Run: node tools/gen-sprites.mjs <out-dir>   (needs playwright, same install the tests use)
import { pathToFileURL } from 'node:url';
import { mkdirSync, writeFileSync } from 'node:fs';
const out = process.argv[2] || '.';
mkdirSync(out, { recursive: true });
const { chromium } = await import(pathToFileURL(process.env.PW || 'C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs').href);
const br = await chromium.launch(); const pg = await br.newPage();
await pg.goto(process.argv[3] || 'http://localhost:3111/games/pinwheel-pier/index.html');
await pg.waitForFunction(() => window.__game);
const urls = await pg.evaluate(() => window.__game.spriteDataUrls());
for (const [name, url] of Object.entries(urls)) writeFileSync(`${out}/${name}.png`, Buffer.from(url.split(',')[1], 'base64'));
await br.close();
