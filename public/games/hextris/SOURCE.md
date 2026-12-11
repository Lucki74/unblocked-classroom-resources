# Hextris

- Source: https://github.com/Hextris/hextris
- Commit: 3f4847dc8fd7dab3d1c87e6324b9159d92fbd396
- Authors: Logan Engstrom, Garrett Finucane, Noah Moroze, Michael Yang
- License: GPL-3.0 (LICENSE). Source link is on /about.

## Changes

- Added `<script src="/bridge/core.js">` at the top of `<head>` and `<script src="adapter.js">` before `</body>`.
- Removed: the AdSense script tag, the inline Google Analytics snippet in `index.html`, the
  Google Analytics loader in `js/initialization.js`, the remote `hextris.io/a.js` loader at the
  end of `js/main.js`, the Google Fonts `<link>` (falls back to sans-serif), and the PWA
  manifest link (the site has its own).
- Removed the score upload in `checkGameOver()` (`js/main.js`), which sent every final score
  to `http://54.183.184.126/`.
- Saved state on `pagehide` instead of jQuery's `unload` (`js/initialization.js`), which
  browsers block inside frames.
- Removed the share and app-store UI: the `#socialShare` SVG, the Facebook/Twitter list and
  store badges inside `#buttonCont`, the VK share script, `vendor/rrssb.min.js`, `style/rrssb.css`,
  and the `apple-itunes-app` / `twitter:app` meta tags. `#socialShare` and `#buttonCont` stay as
  empty divs because `js/main.js` and `js/view.js` measure and fade them.

## Adapter hooks

- Score: polls globals `gameState` and `score` every 250 ms, reports when `gameState` becomes 2.
- Pause/resume: calls the global `pause()` toggle when `gameState` is 1 or -1.
- Restart: calls the global `init(1)`.
- Touch: the game handles taps itself (hammer.js) (`direct-touch`).
