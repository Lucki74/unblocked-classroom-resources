'use client';
import { useSyncExternalStore } from 'react';
import { validNickname } from './nickname';

export type Store = {
  best: Record<string, number>;
  favorites: string[];
  recents: { id: string; at: number }[];
  settings: { touch: 'auto' | 'on' | 'off'; muted: boolean };
  cloak: { enabled: boolean; panicKey: string; tabCloak: boolean; fakeScreen: 'notes' | 'help' };
  nickname?: string;
  pendingScores: { id: string; score: number; runMs: number; at: number }[];
  ranks: Record<string, number>;
};

const KEY = 'ucr:v1';
const empty: Store = {
  best: {},
  favorites: [],
  recents: [],
  settings: { touch: 'auto', muted: false },
  cloak: { enabled: true, panicKey: '`', tabCloak: true, fakeScreen: 'notes' },
  pendingScores: [],
  ranks: {},
};

let cache: Store | null = null;
const listeners = new Set<() => void>();

function read(): Store {
  if (cache) return cache;
  try {
    const raw = localStorage.getItem(KEY);
    cache = raw ? { ...empty, ...JSON.parse(raw) } : empty;
  } catch {
    cache = empty;
  }
  return cache!;
}

export function update(fn: (s: Store) => Store) {
  cache = fn(read());
  try {
    localStorage.setItem(KEY, JSON.stringify(cache));
  } catch {
    /* quota full: keep in memory */
  }
  listeners.forEach((l) => l());
}

function subscribe(l: () => void) {
  listeners.add(l);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      l();
    }
  };
  window.addEventListener('storage', onStorage);
  return () => {
    listeners.delete(l);
    window.removeEventListener('storage', onStorage);
  };
}

export const useStore = () => useSyncExternalStore(subscribe, read, () => empty);

export const toggleFavorite = (id: string) =>
  update((s) => ({
    ...s,
    favorites: s.favorites.includes(id) ? s.favorites.filter((x) => x !== id) : [id, ...s.favorites],
  }));

export const pushRecent = (id: string) =>
  update((s) => ({
    ...s,
    recents: [{ id, at: Date.now() }, ...s.recents.filter((r) => r.id !== id)].slice(0, 8),
  }));

export const recordBest = (id: string, score: number, higherIsBetter: boolean) =>
  update((s) => {
    const prev = s.best[id];
    const better = prev == null || (higherIsBetter ? score > prev : score < prev);
    return better ? { ...s, best: { ...s.best, [id]: score } } : s;
  });

export const setSettings = (patch: Partial<Store['settings']>) =>
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));

export const setCloak = (patch: Partial<Store['cloak']>) =>
  update((s) => ({ ...s, cloak: { ...s.cloak, ...patch } }));

/** Sets the leaderboard name; returns false (and changes nothing) when it is not allowed. */
export function setNickname(nickname: string) {
  const n = nickname.trim();
  if (n && !validNickname(n)) return false;
  update((s) => ({ ...s, nickname: n || undefined, ranks: n === s.nickname ? s.ranks : {} }));
  return true;
}

/** Clears what the games saved for themselves in localStorage. Keeps `ucr:` keys and offline copies. */
export function clearGameData() {
  for (const k of Object.keys(localStorage)) if (!k.startsWith('ucr:')) localStorage.removeItem(k);
}
