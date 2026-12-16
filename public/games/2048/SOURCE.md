# 2048

- Source: https://github.com/gabrielecirulli/2048
- Commit: 478b6ec346e3787f589e4af751378d06ded4cbbc
- Author: Gabriele Cirulli. Based on 1024 by Veewo Studio.
- License: MIT (`LICENSE.txt`, Copyright (c) 2014 Gabriele Cirulli).
- Retrieved: 2026-12-16

## Changes

- `index.html`: added `/bridge/core.js` in head and `adapter.js` before `</body>`. Removed the favicon and Apple touch and startup icon links,
  the "official version" note with its `git.io` link, and the outbound links in the credit line (the text stays).
- `style/fonts`: dropped the `.eot` and `.svg` font files. `clear-sans.css` still lists them but browsers use the `.woff` files.
- `js/` and `style/main.css` are upstream, unmodified. No build step: upstream ships the compiled CSS.
- No analytics, ads or network calls.

## Adapter hooks

- Score: reads `.score-container` when `.game-message` gains `game-over`.
- Restart: clicks the New Game button.
- Pause: none. The game only moves on input.
