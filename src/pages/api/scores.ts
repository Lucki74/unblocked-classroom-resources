export const prerender = false;

import type { APIRoute } from 'astro';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';
import { getGame } from '../../lib/catalog';
import { validNickname } from '../../lib/nickname';

// Works with the Vercel Marketplace (KV_REST_API_*) or plain Upstash (UPSTASH_REDIS_REST_*) variables.
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const limiter = redis
  ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(10, '1 m'), prefix: 'rl:scores' })
  : null;

const key = (id: string) => `lb:${id}`;
const DEVICE = /^[a-z0-9-]{8,64}$/i;
const json = (body: unknown, status = 200, headers: HeadersInit = {}) => Response.json(body, { status, headers });

async function top(id: string, rev: boolean) {
  const rows = await redis!.zrange<string[]>(key(id), 0, 49, { rev, withScores: true });
  const out: { nickname: string; score: number }[] = [];
  for (let i = 0; i < rows.length; i += 2) out.push({ nickname: String(rows[i]).split('#')[0], score: Number(rows[i + 1]) });
  return out;
}

export const GET: APIRoute = async ({ request: req }) => {
  const q = new URL(req.url).searchParams;
  const game = getGame(q.get('game') ?? '');
  if (!game?.score) return json({ error: 'unknown game' }, 404);
  if (!redis) return json({ enabled: false, top: [], rank: null });

  const rev = game.score.higherIsBetter;
  const nickname = q.get('nickname') ?? '';
  const deviceId = q.get('deviceId') ?? '';
  let rank: number | null = null;
  if (validNickname(nickname) && DEVICE.test(deviceId)) {
    const member = `${nickname}#${deviceId}`;
    const r = rev ? await redis.zrevrank(key(game.id), member) : await redis.zrank(key(game.id), member);
    rank = r == null ? null : r + 1;
  }
  return json({ enabled: true, top: await top(game.id, rev), rank }, 200, { 'Cache-Control': 'private, max-age=30' });
};

export const POST: APIRoute = async ({ request: req }) => {
  if (!redis || !limiter) return json({ error: 'leaderboard disabled' }, 503);
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  const { success } = await limiter.limit(ip);
  if (!success) return json({ error: 'too many scores, wait a minute' }, 429);

  let body: { game?: unknown; score?: unknown; nickname?: unknown; deviceId?: unknown; runMs?: unknown };
  try {
    body = await req.json();
  } catch {
    return json({ error: 'bad json' }, 400);
  }
  const game = typeof body.game === 'string' ? getGame(body.game) : undefined;
  if (!game?.score) return json({ error: 'unknown game' }, 400);
  const { score, nickname, deviceId, runMs } = body;
  if (!Number.isSafeInteger(score) || (score as number) < 0 || (score as number) > game.score.max) {
    return json({ error: 'bad score' }, 400);
  }
  if (typeof runMs !== 'number' || runMs < game.score.minRunMs) return json({ error: 'run too short' }, 400);
  if (typeof nickname !== 'string' || !validNickname(nickname)) return json({ error: 'bad nickname' }, 400);
  if (typeof deviceId !== 'string' || !DEVICE.test(deviceId)) return json({ error: 'bad device id' }, 400);

  const member = `${nickname}#${deviceId}`;
  const rev = game.score.higherIsBetter;
  await redis.zadd(key(game.id), rev ? { gt: true } : { lt: true }, { score: score as number, member });
  const r = rev ? await redis.zrevrank(key(game.id), member) : await redis.zrank(key(game.id), member);
  return json({ rank: r == null ? null : r + 1 });
};
