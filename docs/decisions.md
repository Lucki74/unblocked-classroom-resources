# Implementation decisions

- Bridge code shared by every game lives in `public/bridge/core.js` (written by the site, not part
  of any game). Each game gets two added tags: `core.js` first in `<head>` (so the audio wrap is in
  place before the game makes an AudioContext), `adapter.js` before `</body>` (so the game's
  globals exist). That keeps each `adapter.js` short.
- Synthetic key events from the touch controls set `keyCode`/`which` via `defineProperty`, because
  older libraries (keypress.js, jQuery handlers) read those instead of `key`.
- Fonts: Anton and Work Sans from lucki74.com, self-hosted through `next/font/google` at build time.
- lucki74.com has no dark mode (`color-scheme: light`), so the site is light only.
- Fonts and colors now follow the Bright arcade template: Bricolage Grotesque for headings, Figtree
  for body text, tokens in `app/tokens.css`. Icons are inline SVG from `components/Icon.tsx`.
- The service worker in `public/sw.js` is written by hand. Serwist needs a webpack plugin and the
  build uses Turbopack. Site files go in `shell-<VERSION>`, and each saved game gets its own
  `game-<id>` cache. Bump `VERSION` whenever a game's files change, since activation then clears
  every cache except `meta`.
- `npm run build` runs `scripts/game-files.mjs` first. It writes `public/games/<id>/files.json`, the
  file list that the offline download caches.
- Leaderboards read `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN` (or the Vercel KV names
  `KV_REST_API_URL` and `KV_REST_API_TOKEN`). If neither pair is set, GET returns `enabled: false`
  and POST returns 503. The client keeps up to 20 unsent scores and retries them when it is back
  online.
- The cloak lives in `components/Cloak/` plus `lib/cloak.ts`. The setting (`ucr:v1` → `cloak`) says
  the feature is on; a separate runtime flag says the overlay is showing. `GameFrame` unmounts the
  iframe while cloaked (blanking `src` first, so memory goes with it) and reloads it on the way
  back. The panic key works inside a game because the parent attaches a keydown listener to the
  iframe's `contentDocument` when the frame registers itself (`registerFrame` on load); other keys
  are forwarded to the parent handler so `??` still opens `/settings` from a focused game. The tab
  cloak swaps `document.title` and the favicon to the study framing on `/play/*` routes only.
  Branding is split in `lib/branding.ts`: `name` (visible top bar) vs `siteTitle` (head, manifest,
  OG, JSON-LD).
