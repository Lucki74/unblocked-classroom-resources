// Everything the site keeps on this device, in one localStorage key. Vanilla store with subscribe.
import { validNickname } from './nickname';

export type Store = {
  best: Record<string, number>;
  favorites: string[];
  recents: { id: string; at: number }[];
  settings: { touch: 'auto' | 'on' | 'off'; muted: boolean; theme: 'system' | 'light' | 'dark' };
  /** Milliseconds played per game, counted while the play tab is visible. */
  playtime: Record<string, number>;
  /** Local dates (YYYY-MM-DD) each game was played on, newest last, at most 60. */
  days: Record<string, string[]>;
  /** Cloud profile: the recovery code is the only key to it. */
  profile?: { code: string; syncedAt?: number };
  nickname?: string;
  pendingScores: { id: string; score: number; runMs: number; at: number }[];
  ranks: Record<string, number>;
};

const KEY = 'ucr:v1';
const empty: Store = {
  best: {},
  favorites: [],
  recents: [],
  settings: { touch: 'auto', muted: false, theme: 'system' },
  playtime: {},
  days: {},
  pendingScores: [],
  ranks: {},
};

let cache: Store | null = null;
const listeners = new Set<(s: Store) => void>();

export function read(): Store {
  if (cache) return cache;
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) || '{}');
    delete raw.cloak; // left over from the old site
    cache = { ...empty, ...raw, settings: { ...empty.settings, ...raw.settings } };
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
  listeners.forEach((l) => l(cache!));
}

/** Calls `fn` now and on every change, this tab or another. Returns an unsubscribe. */
export function subscribe(fn: (s: Store) => void) {
  listeners.add(fn);
  const onStorage = (e: StorageEvent) => {
    if (e.key === KEY) {
      cache = null;
      fn(read());
    }
  };
  window.addEventListener('storage', onStorage);
  fn(read());
  return () => {
    listeners.delete(fn);
    window.removeEventListener('storage', onStorage);
  };
}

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

const today = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

export const addPlaytime = (id: string, ms: number) =>
  update((s) => {
    const day = today(), had = s.days[id] ?? [];
    const days = had.at(-1) === day ? had : [...had, day].slice(-60);
    return { ...s, playtime: { ...s.playtime, [id]: (s.playtime[id] ?? 0) + ms }, days: { ...s.days, [id]: days } };
  });

export const setSettings = (patch: Partial<Store['settings']>) =>
  update((s) => ({ ...s, settings: { ...s.settings, ...patch } }));

/** Sets the leaderboard name; returns false (and changes nothing) when it is not allowed. */
export function setNickname(nickname: string) {
  const n = nickname.trim();
  if (n && !validNickname(n)) return false;
  update((s) => ({ ...s, nickname: n || undefined, ranks: n === s.nickname ? s.ranks : {} }));
  return true;
}

/** Clears what the games saved for themselves in localStorage. Keeps `ucr:` keys. */
export function clearGameData() {
  for (const k of Object.keys(localStorage)) if (!k.startsWith('ucr:')) localStorage.removeItem(k);
}

/** Applies the theme choice to <html>; "system" leaves it to light-dark(). */
export function applyTheme(theme: Store['settings']['theme']) {
  const el = document.documentElement;
  if (theme === 'system') delete el.dataset.theme;
  else el.dataset.theme = theme;
}
