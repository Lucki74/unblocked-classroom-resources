// Cloud copy of this device's progress, keyed by a recovery code the player keeps.
import { read, update, type Store } from './storage';

const ALPHA = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
export function newCode() {
  const r = crypto.getRandomValues(new Uint8Array(12));
  const c = [...r].map((n) => ALPHA[n % ALPHA.length]).join('');
  return `${c.slice(0, 4)}-${c.slice(4, 8)}-${c.slice(8)}`;
}

type Synced = Pick<Store, 'best' | 'favorites' | 'playtime' | 'days' | 'nickname'>;
const pick = (s: Store): Synced => ({ best: s.best, favorites: s.favorites, playtime: s.playtime, days: s.days, nickname: s.nickname });

/** Pushes progress to the cloud. Quietly gives up offline or without a leaderboard store. */
export async function sync(force = false) {
  const s = read();
  if (!s.profile || !navigator.onLine) return false;
  if (!force && s.profile.syncedAt && Date.now() - s.profile.syncedAt < 10 * 60_000) return true;
  try {
    const res = await fetch('/api/profile', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ code: s.profile.code, data: pick(s) }) });
    if (!res.ok) return false;
    update((x) => ({ ...x, profile: { code: x.profile!.code, syncedAt: Date.now() } }));
    return true;
  } catch {
    return false;
  }
}

/** Fetches the profile for `code` and merges it into this device, keeping the better of each value. */
export async function restore(code: string, lowerIsBetter: string[] = []): Promise<string | null> {
  const res = await fetch(`/api/profile?code=${encodeURIComponent(code.trim().toUpperCase())}`).catch(() => null);
  if (!res) return 'You look offline. Try again when connected.';
  const body = await res.json().catch(() => ({}));
  if (!res.ok) return res.status === 503 ? 'Profiles are off on this copy of the site.' : body.error ?? 'That did not work.';
  const d = body.data as Partial<Synced>;
  update((s) => {
    const best = { ...s.best };
    for (const [k, v] of Object.entries(d.best ?? {})) best[k] = best[k] == null ? v : lowerIsBetter.includes(k) ? Math.min(best[k], v) : Math.max(best[k], v);
    const playtime = { ...s.playtime };
    for (const [k, v] of Object.entries(d.playtime ?? {})) playtime[k] = Math.max(playtime[k] ?? 0, v);
    const days = { ...s.days };
    for (const [k, v] of Object.entries(d.days ?? {})) days[k] = [...new Set([...(days[k] ?? []), ...v])].sort().slice(-60);
    return {
      ...s, best, playtime, days,
      favorites: [...new Set([...s.favorites, ...(d.favorites ?? [])])],
      nickname: s.nickname ?? d.nickname,
      profile: { code: code.trim().toUpperCase(), syncedAt: Date.now() },
    };
  });
  return null;
}
