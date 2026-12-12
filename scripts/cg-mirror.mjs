// cg-mirror.mjs <slug> <id> — mirror a CrazyGames-hosted game into public/games/<id>/.
//
// Reads the gameframe options page (games.crazygames.com/en_US/<slug>/index.html), then:
//  - loader "unity":  downloads unityLoaderUrl + codeUrl/dataUrl/frameworkUrl (+ StreamingAssets
//                     via a capture session) and writes a Unity host index.html with local paths.
//  - loader "html5":  downloads the bucket's own index.html and every file it references, then
//                     runs a capture session for dynamically loaded files.
// Writes an adapter.js skeleton (CrazyGames SDK block + no-op proxy) and prints the next.config
// header hints + a catalog snippet. Re-run with --nocapture to skip the browser session.
import { mkdirSync, writeFileSync, existsSync, readFileSync, mkdirSync as mk } from 'node:fs';
import { join, dirname, relative } from 'node:path';

const slug = process.argv[2];
const id = process.argv[3];
const nocapture = process.argv.includes('--nocapture');
if (!slug || !id) { console.log('usage: node scripts/cg-mirror.mjs <slug> <id> [--nocapture]'); process.exit(1); }

const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
const OUT = `public/games/${id}`;
mk(OUT, { recursive: true });

async function get(url, referer) {
  // identity: node's fetch would otherwise transparently brotli-decode CDN responses and
  // save PLAIN bytes under a .br name (happened to snow-rider-3d; ragdoll got lucky).
  const r = await fetch(url, { headers: { 'User-Agent': UA, 'Accept-Encoding': 'identity', ...(referer ? { Referer: referer } : {}) } });
  if (!r.ok) throw new Error(`${r.status} ${url}`);
  return Buffer.from(await r.arrayBuffer());
}

// 1. options page
const pageUrl = `https://games.crazygames.com/en_US/${slug}/index.html?v=2.17`;
const page = (await get(pageUrl)).toString('utf8');
const i = page.indexOf('var options = ');
if (i < 0) throw new Error('no options object on the page');
// brace-match the JSON
let j = page.indexOf('{', i), depth = 0, end = j;
for (; end < page.length; end++) {
  if (page[end] === '{') depth++;
  else if (page[end] === '}') { depth--; if (!depth) break; }
}
const options = JSON.parse(page.slice(j, end + 1));
const lo = options.loaderOptions ?? {};
console.log('game:', options.gameName, '| loader:', options.loader, '| slug:', slug);

const referer = 'https://games.crazygames.com/';
const cdnHosts = new Set();

async function saveFile(url, dest) {
  const buf = await get(url, referer);
  mk(dirname(dest), { recursive: true });
  writeFileSync(dest, buf);
  try { cdnHosts.add(new URL(url).hostname); } catch {}
  console.log('  saved', dest.replace(OUT + '/', ''), `(${(buf.length / 1024).toFixed(0)} KB)`);
  return buf;
}

if (/^unity/.test(options.loader ?? '')) {
  // 2a. Unity: loader script + config files
  const loaderName = lo.unityLoaderUrl.split('/').pop();
  await saveFile(lo.unityLoaderUrl, join(OUT, 'Build', loaderName));
  const cfg = lo.unityConfigOptions ?? {};
  const names = {};
  for (const [k, field] of [['dataUrl', 'data'], ['frameworkUrl', 'framework'], ['codeUrl', 'code']]) {
    if (!cfg[k]) continue;
    const name = cfg[k].split('/').pop();
    names[field] = name;
    await saveFile(cfg[k], join(OUT, 'Build', name));
  }
  const streaming = (cfg.streamingAssetsUrl || '').replace(/\/$/, '');
  const hostPage = unityHostPage(loaderName, names, options.gameName ?? id);
  writeFileSync(join(OUT, 'index.html'), hostPage);
  writeFileSync(join(OUT, 'adapter.js'), adapterSkeleton());
  console.log('  wrote index.html (unity host) + adapter.js');
  if (streaming && !nocapture) await capture(streaming, id);
} else if (lo.url) {
  // 2b. html5 loader: the bucket serves its own index.html
  const base = lo.url.replace(/\/[^/]*$/, '/');
  const basePath = new URL(base).pathname;
  const html = (await saveFile(lo.url, join(OUT, 'index.html'))).toString('utf8');
  // crawl same-bucket references
  const refs = new Set([...html.matchAll(/(?:src|href)="([^"]+)"/g)].map((m) => m[1])
    .filter((u) => !/^(https?:)?\/\//.test(u) && !u.startsWith('data:') && !u.startsWith('#')));
  const seen = new Set([lo.url]);
  const queue = [...refs];
  while (queue.length) {
    const abs = new URL(queue.shift(), base).href;
    if (seen.has(abs)) continue;
    seen.add(abs);
    let buf;
    try {
      const relPath = new URL(abs).pathname.slice(basePath.length);
      if (!relPath || relPath.includes('..')) continue;
      buf = await saveFile(abs, join(OUT, relPath));
    } catch { continue; }
    // follow <script src> and css url() references in text files
    if (/\.(js|css|html)$/i.test(abs)) {
      const text = buf.toString('utf8');
      for (const m of text.matchAll(/(?:src|href)\s*[=:]\s*["']?([^"'\s>)]+)/g)) {
        const u = m[1];
        if (!/^(https?:)?\/\//.test(u) && !u.startsWith('data:')) queue.push(new URL(u, abs).href);
      }
      for (const m of text.matchAll(/url\(["']?([^"')]+)["']?\)/g)) {
        const u = m[1];
        if (!/^(https?:)?\/\//.test(u) && !u.startsWith('data:')) queue.push(new URL(u, abs).href);
      }
    }
  }
  // bridge tags into the bucket page
  let html2 = readFileSync(join(OUT, 'index.html'), 'utf8');
  if (!html2.includes('bridge/core.js')) {
    html2 = html2.replace(/<head[^>]*>/, (m) => m + '\n<script src="/bridge/core.js"></script>');
    const bi = html2.lastIndexOf('</body>');
    if (bi > 0) html2 = html2.slice(0, bi) + '<script src="adapter.js"></script>\n' + html2.slice(bi);
    writeFileSync(join(OUT, 'index.html'), html2);
  }
  writeFileSync(join(OUT, 'adapter.js'), adapterSkeleton());
  if (!nocapture) await capture(base, id);
} else {
  console.log('unknown loaderOptions:', JSON.stringify(lo).slice(0, 300));
}

function unityHostPage(loaderName, names, gameName) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0, user-scalable=no" />
<title>${gameName}</title>
<script src="/bridge/core.js"></script>
<style>
  html, body { margin: 0; padding: 0; height: 100%; background: #000; overflow: hidden; }
  #unity-container { position: absolute; inset: 0; }
  #unity-canvas { width: 100%; height: 100%; }
  #loading-cover { position: absolute; inset: 0; display: flex; flex-direction: column; align-items: center; justify-content: center; background: #10141c; color: #cfd8e3; font: 14px/1.5 system-ui, sans-serif; }
  #unity-progress-bar-empty { width: 220px; height: 6px; background: #2a3140; border-radius: 3px; margin-top: 14px; }
  #unity-progress-bar-full { width: 0%; height: 100%; background: #6ea8fe; border-radius: 3px; }
  .spinner { width: 42px; height: 42px; border: 4px solid #2a3140; border-top-color: #6ea8fe; border-radius: 50%; animation: spin 1s linear infinite; }
  @keyframes spin { to { transform: rotate(360deg); } }
</style>
</head>
<body>
<div id="unity-container" class="unity-desktop">
  <canvas id="unity-canvas" tabindex="-1"></canvas>
  <div id="loading-cover">
    <div class="spinner"></div>
    <div id="loading-text" style="margin-top:14px">Loading…</div>
    <div id="unity-progress-bar-empty"><div id="unity-progress-bar-full"></div></div>
  </div>
</div>
<script>
  /* Host page assembled from the CrazyGames gameframe config (slug ${slug}), local paths. */
  var buildUrl = 'Build';
  var loaderUrl = buildUrl + '/${loaderName}';
  var config = {
${names.data ? `\n    dataUrl: buildUrl + '/${names.data}',` : ''}
${names.framework ? `\n    frameworkUrl: buildUrl + '/${names.framework}',` : ''}
${names.code ? `\n    codeUrl: buildUrl + '/${names.code}',` : ''}
${names.data ? '' : `    streamingAssetsUrl: 'StreamingAssets',\n`}  };

  var container = document.querySelector('#unity-container');
  var canvas = document.querySelector('#unity-canvas');
  var loadingCover = document.querySelector('#loading-cover');
  var progressBarEmpty = document.querySelector('#unity-progress-bar-empty');
  var progressBarFull = document.querySelector('#unity-progress-bar-full');

  if (/iPhone|iPad|iPod|Android/i.test(navigator.userAgent)) container.className = 'unity-mobile';

  var unityLoader = document.createElement('script');
  unityLoader.src = loaderUrl;
  unityLoader.onload = function () {
    createUnityInstance(canvas, config, function (progress) {
      progressBarEmpty.style.display = '';
      progressBarFull.style.width = (100 * progress).toFixed(1) + '%';
    }).then(function (unityInstance) {
      window.unityInstance = unityInstance;
      loadingCover.style.display = 'none';
    }).catch(function (message) {
      document.getElementById('loading-text').textContent = String(message);
    });
  };
  document.body.appendChild(unityLoader);

  document.addEventListener('pointerdown', function () {
    container.focus();
    window.focus();
    canvas.focus();
  });
</script>
<script src="adapter.js"></script>
</body>
</html>
`;
}

function adapterSkeleton() {
  return `/* ${id} adapter — CrazyGames distributor build.
   Phone-home: the framework may inject sdk.crazygames.com; the src setter swaps it for an empty
   data: URI and a no-op Proxy stands in for window.CrazyGames (the game reads CrazyGames.SDK at
   boot and calls .then(x).catch(y) on SDK methods).
   TODO per game: score hook, key target, touch profile. */
(function () {
  var BLOCK = /sdk\\.crazygames\\.com/;
  var stub;
  stub = new Proxy(function () { return stub; }, {
    get: function (t, k) {
      if (k === 'then') return function (res) {
        if (typeof res === 'function') res({ v: stub });
        return Promise.resolve();
      };
      if (k === Symbol.toPrimitive) return function () { return ''; };
      if (k === Symbol.iterator) return undefined;
      return stub;
    },
    apply: function () { return stub; },
    construct: function () { return stub; },
  });
  window.CrazyGames = stub;
  var desc = Object.getOwnPropertyDescriptor(HTMLScriptElement.prototype, 'src');
  Object.defineProperty(HTMLScriptElement.prototype, 'src', {
    configurable: true,
    get: function () { return desc.get.call(this); },
    set: function (v) {
      if (typeof v === 'string' && BLOCK.test(v)) v = 'data:text/javascript,';
      desc.set.call(this, v);
    },
  });
})();
`;
}

// Capture session: load the mirrored game on localhost and save every CDN request it makes
// (StreamingAssets, lazy bundles, …) under public/games/<id>/.
async function capture(base, gameId) {
  const { chromium } = await import('file:///C:/Users/lrame/AppData/Roaming/npm/node_modules/playwright/index.mjs');
  const browser = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const p = await ctx.newPage();
  const urls = new Set();
  p.on('request', (r) => {
    const u = r.url();
    if (/crazygames\.com|game-files/.test(u) && !/cdn-cgi|games\.crazygames\.com\/en_US|www\.crazygames|builds\.crazygames|imgs\.crazygames|sdk\.crazygames/.test(u)) urls.add(u.split('#')[0]);
  });
  await p.goto(`http://localhost:3111/games/${gameId}/index.html`, { waitUntil: 'domcontentloaded', timeout: 120000 });
  await p.waitForTimeout(40000);
  for (let i = 0; i < 6; i++) {
    await p.mouse.click(640, 400);
    await p.waitForTimeout(400);
    await p.keyboard.down('ArrowUp'); await p.waitForTimeout(700); await p.keyboard.up('ArrowUp');
    await p.keyboard.down(i % 2 ? 'ArrowLeft' : 'ArrowRight'); await p.waitForTimeout(350); await p.keyboard.up(i % 2 ? 'ArrowLeft' : 'ArrowRight');
  }
  const unity = await p.evaluate('typeof window.unityInstance').catch(() => 'n/a');
  await p.screenshot({ path: `.work/${gameId}-capture.png` });
  await browser.close();
  console.log('  capture: unityInstance', unity, '|', urls.size, 'CDN urls');
  let saved = 0;
  for (const u of urls) {
    let host, path;
    try { const url = new URL(u); host = url.hostname; path = url.pathname; } catch { continue; }
    // strip the known base path so files land relative to the game folder
    let rel = path.replace(/^\/[^/]+\//, ''); // drop first segment (game slug dir)
    if (/^(files|[^/]*game-files)/.test(host)) rel = path.split('/').slice(2).join('/');
    const dest = join(OUT, rel);
    if (existsSync(dest)) continue;
    try { await saveFile(u, dest); saved++; } catch (e) { console.log('  capture miss:', u.slice(0, 100), String(e).slice(0, 60)); }
  }
  console.log('  capture saved', saved, 'extra files');
}