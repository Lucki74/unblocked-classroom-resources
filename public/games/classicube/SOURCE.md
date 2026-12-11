# ClassiCube (web client)

- Origin: https://www.classicube.net/server/play/ (the official play page) — the game part of it
  (`index.html` host page, extracted 2026-12-12) plus the client bundle
  `https://cdn.classicube.net/client/latest/ClassiCube.js` (fetched 2026-12-12, 3.9 MB, Emscripten)
  and the default texture pack `https://www.classicube.net/static/default.zip` (84 KB).
- Route: A (BSD-3) for the client; source https://github.com/ClassiCube/ClassiCube
  (UnknownShadow200 and contributors).
- `default.zip` is ClassiCube's own default pack (terrain/gui/etc. drawn for ClassiCube, not a
  Mojang rip — the client ships it as its standard pack). Kept as-is per the spec's "check
  default.zip" note; a smaller pack can be dropped in later for the iPad if needed.

## Changes

- `index.html`: the game part of the official play page with the site chrome removed — no jQuery,
  Foundation, player cards, Google Fonts, Cloudflare bits, and no `stats.andrewph.org` analytics
  script (the play page loads it; our host page does not). Kept: `#canvas`, `Module` definition
  (`arguments: ['Singleplayer']`), IndexedDB preload, resize handler, crash logger.
- Added `<script src="/bridge/core.js">` in `<head>` and `<script src="adapter.js">` **before**
  `ClassiCube.js` (the adapter must wrap XHR before the client boots).
- `default.zip` lives at `public/static/default.zip` because the client fetches the hardcoded
  absolute path `/static/default.zip` from the page origin.

## Phone-home found and killed

- `cdn.classicube.net/skin/Singleplayer.png` — default player skin fetched at boot. The CDN now
  returns 403 to everyone (even in-browser); the client plays fine without it. The adapter wraps
  `XMLHttpRequest.open`/`fetch` and rewrites it to `/games/classicube/skin/…`, which 404s locally.
  Verified with Playwright request logging: zero external requests after the rewrite.

## Adapter hooks

- Score: none — sandbox, no leaderboard.
- Pause/resume: synthetic `Escape` on the canvas (toggles the in-game menu), flagged so resume
  can't re-open a menu the user closed.
- Keys: `UCR.hook('keyTarget')` → the canvas element, so synthetic keys reach the client and
  bubble to document/window.
- Touch: the client has its own touch controls (`direct-touch`).
- Audio: WebAudio via the bridge wrap.

## Notes

- `ram: 'heavy'` (WebGL). On the iPad: 64 px texture pack + lower render distance in the
  in-game options.
- World saves and settings persist in IndexedDB (the client's own storage, not `ucr:`).