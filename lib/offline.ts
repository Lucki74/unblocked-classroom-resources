'use client';
// public/sw.js caches game files at runtime (cache-first per game) — that is what makes repeat
// plays fast on slow school networks. The explicit save/remove-for-offline UI is gone on purpose;
// this file only registers the worker.

export async function registerSW() {
  if (!('serviceWorker' in navigator) || process.env.NODE_ENV !== 'production') return;
  try {
    await navigator.serviceWorker.register('/sw.js', { scope: '/' });
  } catch {
    /* caching just won't kick in */
  }
}