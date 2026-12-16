# Duck Hunt

- Source: https://github.com/MattSurabian/DuckHunt-JS
- Commit: 5a28db7442ebc7dc8060342413df24c0319f4190
- License: MIT (Matt Surabian), see `LICENSE`

## Changes

- The `dist/` folder in the repo is stale: it lacks the lazy-loaded chunks and the game fails to start.
  I ran `npm ci` and `webpack --mode production` at the pinned commit and copied the output (`duckhunt.js` plus chunks 132, 162, 369, 397, 505, 851, 859, 866).
  Source maps, `creator.html` and the upstream `index.html` are left out.
- Two patches to the built `duckhunt.js`: the game instance is exposed as `window.__duckGame`, and the level creator link and its `c` key are removed because the creator page is not shipped.
- `index.html` is new: black page, `/bridge/core.js` in head, `adapter.js` in body.
- `sprites.json`, `sprites.png` and `audio.*` are upstream, unmodified.
- No analytics, ads or network calls.

## Adapter hooks

- Score: `window.__duckGame.score`, sent when `gameStatus` becomes `You Win!` or `You Lose!`.
- Pause and resume: calls the game's own `pause()`.
- Restart: reloads the frame.
