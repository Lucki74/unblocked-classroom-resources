# Asteroids

- Source: https://github.com/dmcinnes/HTML5-Asteroids
- Commit: 930301cbda83ed3b120f64b801d937d077ee2da0
- Author: Doug McInnes. Vector Asteroids clone in canvas and jQuery 1.4.1.
- License: MIT (`LICENSE`, Copyright (c) 2010 Doug McInnes).
- Retrieved: 2026-12-16

## Changes

- `index.html` is the upstream page plus `/bridge/core.js` in head, `adapter.js` before `</body>`, a viewport tag, and black page CSS with the canvas centred.
  Touch button styles got a translucent background.
- `ipad.js`: the touch layout is now used on any touch device, not only iPad user agents.
- `game.js`, `jquery-1.4.1.min.js`, the typeface file and both `.wav` files are upstream, unmodified.
- No analytics, ads or network calls.

## Adapter hooks

- Score: `Game.score`, sent when `Game.FSM.state` becomes `end_game`.
- Pause and resume: the game's pause flag is closure-local, so the adapter tracks it and sends the game's own P key.
- Restart: reloads the frame.
- Scaling: the 780x540 canvas is resized by CSS to fit the frame after the game reads its size.
