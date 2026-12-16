# Ball and Wall

- Source: https://github.com/budnix/ball-and-wall
- Commit: c69db7ed8805cfea84e7cab813234dcebb49fa3b
- Author: Krzysztof Budnik (budnix). Arkanoid-style brick breaker on CreateJS and RequireJS.
- License: MIT (`LICENSE`).
- Retrieved: 2026-12-16

## Build changes

- The repo ships no `dist/` or `bower_components/`. Instead of running grunt and bower, this copy runs the unbuilt
  sources the way upstream's `index_dev.html` does (RequireJS loads `js/app/*`).
- `bower_components/` holds npm copies of the declared deps: jQuery 2.1.4, q 1.0.1, js-md5 0.7.3.
  fancySelect (used only by the level editor) is replaced by an empty module, `js/lib/fancyselect-stub.js`.
- `index.html` is derived from `index_dev.html`: `/bridge/core.js` in head, `adapter.js` before `</body>`,
  `_config_dev.js` kept (so fonts load from `css/`), cookie banner hidden. Removed the fork-me ribbon (remote image),
  Open Graph tags, touch icons and the level-editor link. `levels-editor*.html` and the dev tooling are not shipped.
- `js/app/core/helper/app.js`: `pixelRatio()` is rounded to a whole number. At a fractional devicePixelRatio such as 1.25 the game looked for missing images and threw.
- Login, sign-up and sharing need upstream's backend and do nothing offline. No analytics, ads or requests to other hosts.

## Adapter hooks

- Score: reads the dashboard score and lives through `require('app/dashboard')`; sends the score when lives reach 0.
- Pause and resume: `createjs.Ticker.setPaused`.
- Restart: reloads the frame.
