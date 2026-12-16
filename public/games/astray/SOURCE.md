# Astray

- Source: https://github.com/wwwtyro/Astray
- Commit: d3c4f61f2cbbe35752fbfa205f85a41d7f9fe0f0
- Author: Rye Terrell (wwwtyro). js13kGames entry: a 3D ball maze on Three.js and Box2dWeb.
- License: Unlicense, public domain dedication (`License.md`, kept as `LICENSE.md`). Not MIT as the batch brief assumed.
- Retrieved: 2026-12-16

## Changes

- The repo has no `build/` folder. The game is `index.html` plus scripts at the repo root, so those are copied as is.
- `index.html`: added `/bridge/core.js` in head and `adapter.js` before `</body>`, `<!DOCTYPE>`, charset, title and viewport tags.
  Texture paths changed from `/ball.png` to relative `ball.png` (same for brick and concrete) so the game works under `/games/astray/`.
  Help text now mentions drag.
- `Three.js`, `Box2dWeb.min.js`, `jquery.js`, `keyboard.js`, `maze.js` and the three textures are upstream, unmodified.
- No analytics, ads or network calls after load.

## Adapter hooks

- Touch: dragging sets `keyAxis` (up is +y) every 8 ms, since the physics step zeroes it each frame.
- Score: levels cleared, sent when the maze grows (`mazeDimension`).
- Pause: sets `gameState` to `'paused'`, which the loop ignores. Resume restores it.
- Restart: reloads the frame.
