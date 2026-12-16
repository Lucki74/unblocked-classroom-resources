# Classroom Resources

A games site built with Astro and deployed on Vercel. Game files and art live in three GitHub Pages repos (`Lucki74/ucr-assets-1` to `3`), so the Vercel deploy stays small. Pages are static except for two small API routes.

## Run it

```
npm install
npm run dev      # http://localhost:4321
npm run build    # writes .vercel/output
npm run check    # astro check
```

Vercel proxies `/games/*`, `/art/*` and `/thumbs/*` to the asset repos, so a game still loads from the site's own origin and the bridge, saves and service worker keep working. `scripts/assets.mjs` says which repo holds which game. `scripts/vercel-headers.mjs` writes the proxy routes after the build, and `astro.config.mjs` does the same job for `npm run dev`.

## Where things live

- `src/lib/catalog.ts` lists every game: id, title, category, controls, license, source and a `color` used to paint its page.
- `games/<id>/` in an asset repo holds the game files. The play page loads `/games/<id>/index.html` in an iframe.
- `art/<id>.webp` in `ucr-assets-3` is the card and hero image, and `art/gen/` next to it holds the sizes the site uses. Use official art when the game has it, otherwise a real gameplay screenshot. See `docs/art-sources.md`.
- `src/pages/game/[id].astro` is the detail page and `src/pages/play/[id].astro` is the player. Detail pages sit at `/game/<id>` because the Vercel adapter writes `/games/<id>/index.html`, which would overwrite the game itself.
- `public/bridge/core.js` is the postMessage bridge between the player and a game (key, mute, pause, resume, restart in; ready and score out).
- `src/pages/api/scores.ts` and `src/pages/api/profile.ts` run on demand. They need `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or the `KV_REST_API_*` pair). Without them the leaderboard and recovery codes switch off and everything else still works.
- `public/sw.js` is the service worker. Bump `VERSION` when the precache list changes.

Player progress is kept in `localStorage` under `ucr:v1`. A recovery code copies it to Redis so it can be loaded on another device.

## Adding a game

Nothing goes under `public/games`, `public/art` or `public/thumbs` in this repo; `.gitignore` blocks them.

1. Clone `ucr-assets-3` and put the files in `games/<id>/` with an `index.html` entry. A Pages site tops out near 1 GB, so when that repo passes about 900 MB, start a new asset repo and list it in `scripts/assets.mjs`.
2. Add `art/<id>.webp` to the same repo, run `node scripts/art.mjs <path-to-ucr-assets-3>` from this repo, and push the asset repo. Note where the art came from in `docs/art-sources.md`.
3. Add an entry to `src/lib/catalog.ts`.
4. Run `npm run dev`, then `node design/tools/play-check.mjs <id>` against it to open the game through the player.

## Checks

- `node design/tools/shoot.mjs <paths> [base]` screenshots pages in Chromium and WebKit at iPad sizes and reports overflow and page errors.
- `node design/tools/play-check.mjs <ids> [base] [chromium|webkit]` opens games through the player and tests keys, mute, fill-the-tab and Back.
