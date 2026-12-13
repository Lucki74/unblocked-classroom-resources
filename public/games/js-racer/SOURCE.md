# JavaScript Racer

- Source: https://github.com/jakesgordon/javascript-racer, commit 3e8a060 (dated 2025-06-01,
  cloned 2026-12-13).
- Author: Jake Gordon. License: MIT for the code (`LICENSE`). The assets are not covered, see
  Known issues.
- Route: A for the code. Human-made: named author with a written tutorial series on how the
  game works (https://jakesgordon.com/writing/javascript-racer/). The repo history is a single
  commit.
- Third-party in-repo: `stats.js`, mr.doob's FPS meter (hidden, but the game calls it).

## Known issues

> [!note]
> The upstream README says the sprites are placeholder graphics borrowed from the Genesis
> version of Out Run (Sega), used as teaching examples. The car, scenery and some billboard
> logos are therefore not MIT licensed. The owner needs to decide whether to keep the game,
> replace `images/sprites.png`, or drop it.

The README also says the music is licensed from Lucky Lion Studios only for the upstream
project and should not be reproduced. The tracks are not shipped, so the game is silent.

## Changes

- `index.html` is `v4.final.html` (all road features). Copied `common.js`, `common.css`,
  `stats.js`, `LICENSE`, `images/background.png`, `images/sprites.png`, `images/mute.png`.
  Dropped the v1 to v3 pages and their selector, `music/`, the loose sprite sources,
  `Rakefile` and `README.md`.
- `index.html`: added `/bridge/core.js` and `adapter.js`; emptied the `<audio id='music'>`
  element (the game loop still calls it); CSS hides the tweak panel, instructions, FPS meter
  and mute icon and centres `#racer`.
- No external requests.

## Adapter hooks

- Score: none. It is a lap time trial and the game keeps its own fastest lap in
  `localStorage` (`fast_lap_time`).
- Pause: none, the game has no pause. Browsers stop its animation loop in hidden tabs.
- Restart: the site's iframe reload is enough.
- Scaling: `#racer` (644x484 with border) is scaled to the frame.
- Touch: left 45% of the screen is a stick (left/right steer, up gas, down brake); holding
  anywhere else is the gas.

## Notes

- `ram: 'light'`, 2D canvas at 1024x768.
