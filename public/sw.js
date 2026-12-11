// Hand-written service worker. Bump VERSION to drop every cache, game copies included.
const VERSION = 'v2';
const SHELL = `shell-${VERSION}`;
const GAME = (id) => `game-${id}`;
const PRECACHE = ['/', '/offline', '/about', '/settings', '/bridge/core.js', '/manifest.webmanifest', '/favicon.ico', '/icons/cloak-favicon.svg'];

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

async function cacheFirst(req, name) {
  const hit = await caches.match(req, { ignoreSearch: true });
  if (hit) return hit;
  const res = await fetch(req);
  if (res.ok && res.type === 'basic') (await caches.open(name)).put(req, res.clone());
  return res;
}

async function networkFirst(req) {
  try {
    const res = await fetch(req);
    if (res.ok && res.type === 'basic') (await caches.open(SHELL)).put(req, res.clone());
    return res;
  } catch {
    return (await caches.match(req, { ignoreSearch: true })) || (await caches.match('/offline'));
  }
}

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin || url.pathname.startsWith('/api/')) return;

  const game = url.pathname.match(/^\/games\/([^/]+)\//);
  if (game) return e.respondWith(cacheFirst(req, GAME(game[1])));
  if (url.pathname.startsWith('/_next/static/') || url.pathname.startsWith('/thumbs/')) {
    return e.respondWith(cacheFirst(req, SHELL));
  }
  if (req.mode === 'navigate' || url.pathname === '/bridge/core.js') {
    return e.respondWith(networkFirst(req));
  }
});
