# Classroom Resources

A games site built with Astro and deployed on Vercel. Every game is self-hosted under `public/games/`, and pages are static except for two small API routes.

## Run it

```
npm install
npm run dev      # http://localhost:4321
npm run build    # writes .vercel/output
npm run check    # astro check
```

`npm run dev` and `npm run build` first run `scripts/art.mjs`, which turns each `public/art/<id>.webp` into AVIF and WebP at 480 and 1600 px in `public/art/gen/` (not committed).

## Where things live

- `src/lib/catalog.ts` lists every game: id, title, category, controls, license, source and a `color` used to paint its page.
- `public/games/<id>/` holds the game files. The play page loads `/games/<id>/index.html` in an iframe.
- `public/art/<id>.webp` is the card and hero image. Use official art when the game has it, otherwise a real gameplay screenshot. See `docs/art-sources.md`.
- `src/pages/game/[id].astro` is the detail page and `src/pages/play/[id].astro` is the player. Detail pages sit at `/game/<id>` because the Vercel adapter writes `/games/<id>/index.html`, which would overwrite the game itself.
- `public/bridge/core.js` is the postMessage bridge between the player and a game (key, mute, pause, resume, restart in; ready and score out).
- `src/pages/api/scores.ts` and `src/pages/api/profile.ts` run on demand. They need `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or the `KV_REST_API_*` pair). Without them the leaderboard and recovery codes switch off and everything else still works.
- `public/sw.js` is the service worker. Bump `VERSION` when the precache list changes.

Player progress is kept in `localStorage` under `ucr:v1`. A recovery code copies it to Redis so it can be loaded on another device.

## Adding a game

1. Put the files in `public/games/<id>/` with an `index.html` entry.
2. Add an entry to `src/lib/catalog.ts`.
3. Add `public/art/<id>.webp` and note where it came from in `docs/art-sources.md`.
4. Run `npm run build`, then `node design/tools/play-check.mjs <id>` against `npm run preview` or the dev server to open it through the player.

## Checks

- `node design/tools/shoot.mjs <paths> [base]` screenshots pages in Chromium and WebKit at iPad sizes and reports overflow and page errors.
- `node design/tools/play-check.mjs <ids> [base] [chromium|webkit]` opens games through the player and tests keys, mute, fill-the-tab and Back.
