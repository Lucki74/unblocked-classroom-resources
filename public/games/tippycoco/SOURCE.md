# Tippy Coco

- Source: https://github.com/malgorithms/tippycoco (live at https://tippycoco.com)
- Commit: 042ea34952a28e8aebf521eb131f718d2231a7ad
- Author: Chris Coyne (malgorithms). Volleyball game inspired by Slime Volleyball. TypeScript, canvas.
- License: MIT (LICENSE.md).
- Retrieved: 2026-12-16

## Build changes

- `bundle.js` is `src/frontend/main.ts` bundled once with esbuild (`--bundle --minify --target=es2020`).
  Upstream uses webpack and an Express/Toffee site. Neither is shipped.
- `index.html` is a new page that replaces the Toffee `game.toffee` view: same element ids the site code needs
  (`#game-canvas-wrapper`, `#game-load-wrapper`, `#load-stats`, `#launch-instructions`, `.phone-warning`),
  plus `/bridge/core.js` in head and `adapter.js` before `</body>`. The Bootstrap CDN link was dropped.
- `index.css` is upstream `dist/index.css`. `images/`, `fonts/` and `sounds/` are upstream `dist/`; unused site images were removed.
- The upstream "not for phones or tablets" warning is hidden because touch buttons are added.

## Adapter hooks

- Touch: on-screen buttons send the game's keyboard events (A/D move, W jump, S dash, Enter select, Esc pause).
  A "Tap to play" button sends the Space key that launches the game.
- Pause: sends Escape.
- Score: none (versus game).

## Source edits before bundling

- `persistence.ts`: `log()` no longer POSTs play logs to `/api/persistence` (no backend here).
- `font-manager.ts`: font URLs made relative (`fonts/...`) so they resolve inside `/games/tippycoco/`.
- `index.html` has an empty hidden `.navbar` because the upstream menu auto-hider expects one.
