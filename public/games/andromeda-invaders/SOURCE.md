# Andromeda Invaders

- Source: https://github.com/susam/invaders, commit a8830218e7a9034ac7d671f436abd4d6e30e8066 (cloned 2026-12-14). Game file: `invaders.html`, the repo's single-file build.
- Author: Susam Pal. License: MIT (`LICENSE`, copyright 2022-2023 Susam Pal). Route: A. Open-source project by its author.

## Changes

- `index.html` is upstream `invaders.html` unchanged apart from the bridge script in `<head>` and `adapter.js` before `</body>`.
- No external requests. Audio uses Web Audio, which the bridge can mute.

## Adapter hooks

- Score: `player.score`, sent once per run when the state becomes `ended`.
- Pause: the game's own pause (playing to paused). Resume is left to the player.

## Notes

- The in-game version string reads 0.8.0; the repo's header comment reads 0.9.0. The file is the one in the commit above.
