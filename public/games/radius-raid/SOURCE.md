# Radius Raid

- Source: https://github.com/jackrugile/radius-raid-js13k, commit 361ab51 (dated 2024-04-23,
  cloned 2026-12-13).
- Author: Jack Rugile. License: MIT (`LICENSE`, copied from `LICENSE.md`).
- Route: A. A js13kGames entry (the menu screen reads "Created by Jack Rugile for js13kGames
  2013"; the licence is dated 2014). Human-made: named author, competition entry. The repo
  history is a single commit, so it shows nothing about how the game was written.
- Third-party in-repo: `js/jsfxr.js`, a port of sfxr by Markus Neubrand (credited on the
  game's own credits screen).

## Changes

- Copied `index.html`, `js/` (the dev sources that `index.html` loads) and the license.
  Dropped `min.html`, `min.zip` (packed competition build), `README.md` and `.gitignore`.
- `index.html`: added `/bridge/core.js` after `<head>`, `adapter.js` after `js/game.js`, and
  one CSS rule (no margin, no scrollbars, no touch gestures or text selection).
- No external requests. The only remote URL is the credits screen's JS13KGAMES button, which
  the adapter removes so the frame cannot navigate away.

## Adapter hooks

- Score: `$.score`, reported once each time `$.state` becomes `'gameover'`. The state is
  `'menu'` at boot, so nothing fires early.
- Pause/resume: `$.setState('pause')` and back to `'play'`. Resume only undoes a pause the
  site asked for.
- Mute: sets `muted` on the game's detached `Audio` pool, which the bridge cannot reach.
- Scaling: `#wrap` is a fixed 800x600 box. The adapter scales it to the frame and replaces
  `$.mousescreen` so mouse aim stays correct at any scale.
- Touch: left 45% of the screen is a movement stick (arrow keys). The right side is an aim
  stick that fires while held; before the finger drags, it aims from the screen centre toward
  the touch point. On menu, pause and game-over screens a tap clicks the button under it.
- Restart: the site's iframe reload is enough.

## Notes

- `ram: 'light'`, 2D canvas.
- The game keeps its own best score and stats in `localStorage` under `radiusraid`.
