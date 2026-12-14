# Micro Racer

- Source: https://github.com/killedbyapixel/LittleJSArcade, commit d9d874adc8e898d31b7d6689c9c25974e191d983 (cloned 2026-12-14). Game file: `games/microRacer.html`.
- Author: Frank Force. License: MIT (`LICENSE`, copyright 2026 Frank Force). Route: A. Open-source arcade collection published by its author.
- Engine: LittleJS (MIT), shipped in `lib/littlejs.min.js`.

## Changes

- `index.html` is the upstream game file. Its template paths point at `lib/` instead of `../templates/` and `../dist/`, and the cache-busting query strings are removed.
- `lib/` holds `littlejs.min.js` and the four template scripts the game loads, copied unchanged except `engineLoader.js`, which loads `littlejs.min.js` by default.
- Added the site bridge and `adapter.js`.
- No external requests.

## Adapter hooks

- Score: the game's `score` variable, sent once per run when its `gameOver` or `gamePhase` state ends the run.
- Pause: the game's own pause menu, or LittleJS's `paused` flag when the game has no pause menu.

- Uses Box2D (`lib/box2d.wasm.js`, `lib/box2d.wasm.wasm`) from the same upstream commit. Reports no score; the best time is kept in the game's own save data.
