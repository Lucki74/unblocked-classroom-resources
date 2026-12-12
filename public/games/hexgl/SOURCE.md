# HexGL

- Source: https://github.com/BKcore/HexGL, commit 6addc95 (master, cloned 2026-12-12).
- Author: Thibaut Despoulain (BKcore). License: MIT.
- Route: A. Real commit history (audio ogg conversion, PRs, readme cleanups) — human-made.

## Changes

- Copied the repo minus `.git`, `README.md`, `*.coffee` sources (the compiled `.js` in
  `bkcore.coffee/` are what `index.html` loads), `package.zip`, `manifest.webapp`,
  `package.webapp`, `replays/` (sample data, nothing references it) and `bkcore.coffee/tests.html`.
  Kept `textures/` (low quality) **and** `textures.full/` (desktop default quality 3 loads it).
- `index.html`: removed the Google Analytics (`ga.js`) block, pointed the two favicon links at
  the local `favicon.png`. Added `<script src="/bridge/core.js">` after `<head>` and
  `<script src="adapter.js">` before `</body>`.
- No other third-party requests: fonts are local (BebasNeue woff/ttf/svg in `css/`).

## Adapter hooks

- Score: polls `window.hexGL` (set by `launch.js`); at `step === 100` (finish screen) reports
  `finishTime / 1000` — race time in seconds, lower is better. The game also keeps its own bests
  in `localStorage['score-<track>-<difficulty>']`.
- Keys: `ShipControls` listens on the game document (arrow keys + A/D triggers) — bridge default.
- Touch: built-in `TouchController` + `OrientationController` (`direct-touch`).
- Audio: OGG files through the bridge's media wrap.

## Notes

- `ram: 'heavy'` (WebGL, postprocessing bloom). Quality levels 0–3 via `opts.quality` in
  `launch.js`; mobile already drops to `textures/`. On the iPad, quality 1 (mobile low) is the
  safe default.