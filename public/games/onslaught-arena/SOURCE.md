# Onslaught https://github.com/lostdecade/onslaught_arena, commit 72becec (cloned 2026-12-13).
- Authors: Geoff Blair (programming, design), Matt Hackett (art, design, programming),
  Joshua Morse (music, sound). Lost Decade Games, 2010.
- License: per the upstream README, GPL for the code; graphics and music may be
  redistributed for free but not resold without permission. The repo has no license file,
  so LICENSE here quotes the README.
- Route: A, on the non-resale condition above. Made for a Boing Boing competition and
  entered in the Freeplay Awards.
- Third-party in-repo: `font/MedievalSharp.ttf` and `font/cracked.ttf`, with no license
  files upstream.

## Changes

- Copied from `htdocs/`: `index.html`, `css/`, `js/`, `img/`, `font/`, `sound/`. Dropped
  `js/waves_demo.js`, `cache.manifest`, `robots.txt` and `embeddable.html` (it loads a
  `lib/sm2/` that is not in the repo).
- `index.html`: added the bridge and adapter, removed the social nav bar and the store
  advert, added CSS that scales the 640x480 canvas to the frame.
- `js/engine.js`: replaced the remote `clay.io/api/api-src.js` loader with a local no-op
  stub. The service is gone, and without the stub the game throws at wave 1. Removed the
  "High Scores", "Achievements" and "Login with Clay.io" menu items. Set `VERSION` to "1"
  so image URLs are cacheable.
- `js/run_game.js`: exposes the engine as `window.hordeEngine`.

## Adapter hooks

- Score: `getTotalScore()` (waves x 1000 + gold - damage taken x 10, floored at 0), sent
  once when the state becomes `game_over`. The state at boot is `intro`.
- Pause/resume: `engine.togglePause()`.
- Restart: the site's iframe reload.
- Keys: the game listens on `window`; bridge events bubble there from `document`.
- Touch: enables the game's unused `touchMove` mode (hold to walk toward the finger,
  attacks aim at the nearest enemy) and feeds pointer events into the game's mouse state,
  which also works the menus.
- `play()` rejections from `sound.js` are caught in the adapter.

## Notes

- `ram: 'medium'` (2D canvas, 3.5 MB of audio). The engine is custom code, not Phaser.
