export const prerender = false;

import type { APIRoute } from 'astro';
import { Redis } from '@upstash/redis';
import { Ratelimit } from '@upstash/ratelimit';

// A profile is the device's progress, stored under a hash of its recovery code. Whoever holds the
// code can restore it on another device; there are no accounts and no other personal data.
const url = process.env.UPSTASH_REDIS_REST_URL ?? process.env.KV_REST_API_URL;
const token = process.env.UPSTASH_REDIS_REST_TOKEN ?? process.env.KV_REST_API_TOKEN;
const redis = url && token ? new Redis({ url, token }) : null;
const limiter = redis ? new Ratelimit({ redis, limiter: Ratelimit.slidingWindow(20, '10 m'), prefix: 'rl:profile' }) : null;

const CODE = /^[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}-[A-HJ-NP-Z2-9]{4}$/;
const MAX = 32 * 1024;
const TTL = 60 * 60 * 24 * 400;
const json = (body: unknown, status = 200) => Response.json(body, { status, headers: { 'Cache-Control': 'no-store' } });

async function key(code: string) {
  const buf = await crypto.subtle.digest('SHA-256', new TextEncoder().encode('ucr-profile:' + code));
  return 'profile:' + [...new Uint8Array(buf)].map((b) => b.toString(16).padStart(2, '0')).join('');
}

async function allowed(req: Request) {
  const ip = req.headers.get('x-forwarded-for')?.split(',')[0].trim() || 'unknown';
  return (await limiter!.limit(ip)).success;
}

export const GET: APIRoute = async ({ request }) => {
  if (!redis) return json({ enabled: false }, 503);
  if (!(await allowed(request))) return json({ error: 'too many tries, wait a few minutes' }, 429);
  const code = (new URL(request.url).searchParams.get('code') ?? '').toUpperCase();
  if (!CODE.test(code)) return json({ error: 'bad code' }, 400);
  const data = await redis.get(await key(code));
  return data ? json({ data }) : json({ error: 'no profile for that code' }, 404);
};

export const POST: APIRoute = async ({ request }) => {
  if (!redis) return json({ enabled: false }, 503);
  if (!(await allowed(request))) return json({ error: 'too many syncs, wait a few minutes' }, 429);
  const text = await request.text();
  if (text.length > MAX) return json({ error: 'too big' }, 413);
  let body: { code?: unknown; data?: unknown };
  try { body = JSON.parse(text); } catch { return json({ error: 'bad json' }, 400); }
  const code = typeof body.code === 'string' ? body.code.toUpperCase() : '';
  if (!CODE.test(code) || typeof body.data !== 'object' || body.data === null) return json({ error: 'bad request' }, 400);
  await redis.set(await key(code), body.data, { ex: TTL });
  return json({ ok: true, at: Date.now() });
};
