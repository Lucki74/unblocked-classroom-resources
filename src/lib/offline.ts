// public/sw.js caches game files at runtime (cache-first per game), which is what makes repeat
// plays fast on slow school networks. This file only registers the worker.
export async function registerSW() {
  if (!('serviceWorker' in navigator) || !import.meta.env.PROD) return;
  try {
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    /* caching just won't kick in */
  }
}
