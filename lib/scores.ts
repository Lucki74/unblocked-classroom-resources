'use client';
// Client for /api/scores. Scores wait in `pendingScores` until there is a nickname and a connection.
import { update } from './storage';

const STORE = 'ucr:v1';
const DEVICE = 'ucr:device';

function deviceId() {
  let id = localStorage.getItem(DEVICE);
  if (!id) localStorage.setItem(DEVICE, (id = crypto.randomUUID()));
  return id;
}

const snapshot = () => JSON.parse(localStorage.getItem(STORE) || '{}') as {
  nickname?: string;
  pendingScores?: { id: string; score: number; runMs: number; at: number }[];
};

export function submitScore(id: string, score: number, runMs: number) {
  update((s) => ({ ...s, pendingScores: [...s.pendingScores, { id, score, runMs, at: Date.now() }].slice(-20) }));
  return flush();
}

let flushing = false;
export async function flush() {
  if (flushing || !navigator.onLine) return;
  const { nickname, pendingScores = [] } = snapshot();
  if (!nickname || !pendingScores.length) return;
  flushing = true;
  try {
    for (const p of pendingScores) {
      let res: Response;
      try {
        res = await fetch('/api/scores', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ game: p.id, score: p.score, runMs: p.runMs, nickname, deviceId: deviceId() }),
        });
      } catch {
        return; // offline again: keep the rest for later
      }
      if (res.status === 429 || res.status >= 500) return; // try again later (503 = no leaderboard on this host)
      const body = res.ok ? await res.json().catch(() => ({})) : {};
      update((s) => ({
        ...s,
        pendingScores: s.pendingScores.filter((x) => x.at !== p.at),
        ranks: body.rank ? { ...s.ranks, [p.id]: body.rank } : s.ranks,
      }));
    }
  } finally {
    flushing = false;
  }
}

/** Fetches this device's current rank for a game; quietly does nothing without a leaderboard. */
export async function refreshRank(id: string) {
  const { nickname } = snapshot();
  if (!nickname || !navigator.onLine) return;
  try {
    const q = new URLSearchParams({ game: id, nickname, deviceId: deviceId() });
    const res = await fetch(`/api/scores?${q}`);
    if (!res.ok) return;
    const { rank } = await res.json();
    if (rank) update((s) => ({ ...s, ranks: { ...s.ranks, [id]: rank } }));
  } catch {
    /* offline or no leaderboard */
  }
}

if (typeof window !== 'undefined') window.addEventListener('online', () => void flush());
