# PuttJS

- Source repository: https://github.com/cdleveille/puttjs (commit 89d77bd6d0abd2394625c86b8637c15ce8b8fefd)
- Author: Connor Leveille
- License: none found. The repo has no LICENSE file. Owner permission covers it. See docs/rights-questions.md.

## Build changes

- Absolute paths (`/src/`, `/snd/`, `/img/`) made relative so the game runs from `/games/puttjs/`. Imports in `src/putt.js` now use `./`, sounds use `./snd/`, scorecard image uses `./img/`.
- `putt.html` renamed to `index.html`. The iOS and favicon `/img/` links removed. `/bridge/core.js` added. `adapter.js` added before `</body>`.
- `adapter.js`: disables touch scrolling and zoom on the canvas. No score hook.
