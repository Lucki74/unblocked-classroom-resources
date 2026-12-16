// Hand-written service worker. Bump VERSION to drop every cache, game copies included.
// v3: navigations went stale-while-revalidate (instant paint, background refresh — school
// Wi-Fi is slow and flaky), and the version bump clears caches filled during the v2 era.
// v5: the site moved to Astro; hashed assets live under /_astro/ and art under /art/.
const VERSION = 'v5';
const SHELL = `shell-${VERSION}`;
const GAME = (id) => `game-${id}`;
const PRECACHE = ['/', '/offline', '/about', '/settings', '/bridge/core.js', '/manifest.webmanifest', '/icons/site.svg', '/favicon-32.png'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(SHELL).then((c) => c.addAll(PRECACHE)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    (async () => {
      const meta = await caches.open('meta');
      const prev = await meta.match('/__version').then((r) => r && r.text());
      for (const k of await caches.keys()) {
        if (k === 'meta' || k === SHELL) continue;
        if (k.startsWith('shell-') || prev !== VERSION) await caches.delete(k);
      }
      await meta.put('/__version', new Response(VERSION));
      await self.clients.claim();
    })(),
  );
});

// Lookups name their cache: a bare caches.match walks every cache, and a Unity or Flash game
// asks for hundreds of files during boot. Writes ride e.waitUntil so the worker is not killed
// mid-put, and 206 range replies are never stored (put() rejects them anyway).
async function cacheFirst(e, req, name) {
  const cache = await caches.open(name);
  const hit = await cache.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.status === 200 && res.type === 'basic') e.waitUntil(cache.put(req, res.clone()).catch(() => {}));
  return res;
}

// Stale-while-revalidate: serve the cached page right away, refresh the cache in the
// background; fall back to /offline only when nothing is cached and the network is down.
async function swr(e, req) {
  const cache = await caches.open(SHELL);
  const hit = await cache.match(req, { ignoreSearch: true });
  const net = fetch(req)
    .then(async (res) => {
      if (res.ok && res.type === 'basic') await cache.put(req, res.clone());
      return res;
    })
    .catch(() => null);
  if (!hit) return (await net) || (await cache.match('/offline')) || Response.error();
  e.waitUntil(net);
  return hit;
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  const game = url.pathname.match(/^\/games\/([^/]+)\//);
  if (game) return e.respondWith(cacheFirst(e, req, GAME(game[1])));
  if (/^\/(_astro|art|fonts|thumbs)\//.test(url.pathname) || url.pathname === '/search.json') {
    return e.respondWith(cacheFirst(e, req, SHELL));
  }
  if (req.mode === 'navigate' || url.pathname === '/bridge/core.js') {
    return e.respondWith(swr(e, req));
  }
});