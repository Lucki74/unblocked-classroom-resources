# Clumsy Bird

- Source: https://github.com/ellisonleao/clumsy-bird, commit fae3d48 (cloned 2026-12-13).
- Author: Ellison Leão. License: GPL-3.0 (LICENSE, renamed from LICENSE.md). The catalog
  entry links the upstream repo, which holds the unminified source (`js/`) of
  `build/clumsy-min.js`.
- Route: A. A named author, a public repo and a blog post by the author about the code.
- Third-party in-repo: melonJS 4.0.0 (MIT, Olivier Biot and others), `js/melonJS-min.js`.
  The `data/css/gamefont.*` font and the audio carry no separate license notice.

## Changes

- Copied: `index.html`, `index.css`, `humans.txt`, `js/melonJS-min.js`,
  `build/clumsy-min.js`, `data/`. Dropped the unminified sources, Gruntfile, package and
  deploy files, README and CUSTOMIZING.
- `index.html`: added the bridge and adapter scripts, removed the
  `google-site-verification` meta tag. The remaining social meta tags load nothing.
- No external requests in the browser run.

## Adapter hooks

- Score: `game.data.steps` (pipes passed), sent once each time the `GAME_OVER` state is
  entered. `game.data.score` is never incremented upstream. The state is not active at boot.
- Pause/resume: `me.state.pause(true)` and `me.state.resume(true)`.
- Restart: the site's iframe reload.
- Keys: melonJS listens on `window`; bridge events dispatched on `document` bubble there.
- Touch: melonJS already maps a canvas tap to flap, start and continue. The adapter
  sends Space for taps on the letterbox around the canvas.

## Notes

- `ram: 'light'` (2D canvas, 900x600, scaled to fit). The high score is kept in
  localStorage.
