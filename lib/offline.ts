'use client';
// Offline copies of games live in Cache Storage as `game-<id>`; public/sw.js serves them cache-first.

export const cacheName = (id: string) => `game-${id}`;

export async function registerSW() {
  if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
  try {
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    /* offline play just won't be available */
  }
}

type Files = { files: string[]; bytes: number };

async function list(id: string): Promise<Files> {
  const res = await fetch(`/games/${id}/files.json`, { cache: 'no-store' });
  if (!res.ok) throw new Error(`No file list for ${id}`);
  return res.json();
}

/** 'saved' when every file is cached, 'partial' when some were evicted, 'none' otherwise. */
export async function offlineStatus(id: string): Promise<'saved' | 'partial' | 'none'> {
  if (!('caches' in window) || !(await caches.has(cacheName(id)))) return 'none';
  try {
    const { files } = await list(id);
    const c = await caches.open(cacheName(id));
    const hits = await Promise.all(files.map((f) => c.match(f, { ignoreSearch: true })));
    const n = hits.filter(Boolean).length;
    return n === files.length ? 'saved' : n ? 'partial' : 'none';
  } catch {
    return 'partial';
  }
}

/** Downloads every file of a game into its cache, replacing whatever was there. */
export async function saveOffline(id: string) {
  const { files } = await list(id);
  await caches.delete(cacheName(id));
  const c = await caches.open(cacheName(id));
  await c.addAll(files);
  await navigator.storage?.persist?.().catch(() => false);
}

export const removeOffline = (id: string) => caches.delete(cacheName(id));
