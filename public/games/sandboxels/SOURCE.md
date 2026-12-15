# Sandboxels

- Source: https://github.com/R74nCom/sandboxels (live at https://sandboxels.r74n.com)
- Commit: e0e986b5299062a02b96d7c63b988f9c2e8f9ece
- Author: R74n. Pure JavaScript and HTML, no build step. 500+ elements, heat, electricity, density, reactions.
- License: R74n Content License v1.1 (license.txt). Not an OSI license. Non-commercial use only,
  credit must stay, and R74n may ask for removal at any time. The game's education page says it is
  "free to use for any purpose". Owner permission covers school use. See docs/rights-questions.md.
- Retrieved: 2026-12-16

## Changes

- `index.html`: added `/bridge/core.js` in head and `adapter.js` before `</body>`.
- Removed the AdSense loader, the Google Analytics snippet and the service worker registration.
  Credit lines and links in the page were left as they are.
- Forced the holiday check off so the April and October mods (`mods/`, not shipped) are never requested.
- Shipped only the files the page uses: `style.css`, `lang/`, `backgrounds/`, a few icons, and the
  Press Start 2P, VT323 and Fusion Pixel latin fonts. Other mods, fonts and icon sizes were left out.
- Online features (featured saves, mod loading from URLs) call out to GitHub or other hosts and fail quietly when blocked.

## Adapter hooks

- Pause/resume: sets the global `paused` and calls `checkPause()`.
- Score: none.
- Touch: handled by the game (`direct-touch`).
