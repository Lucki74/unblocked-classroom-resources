# Pinwheel Pier: Night Shift

Original code and art written for this portal. Built by Claude Code (Sonnet 5.5) for Lucki74.

There is no third-party source, license or upstream author. It is not a port of any existing game.

## What is in the folder

- `index.html`, `game.js`, `gfx.js`, `sprites.js`, `rooms.js`, `office.js`, `audio.js`: the game, plain ES modules with no build step.
- `adapter.js`: tells the portal bridge the game is ready.
- `thumb.png`: card art, 1600x1000, rendered from the game itself.
- `tools/make-thumb.mjs`: renders `thumb.png` and the `/art/gen/pinwheel-pier-*` sizes.
- `tools/gen-sprites.mjs`: dumps the animatronic sprites to PNG for inspection.

## Art and sound

All art is drawn in code at 384x216 and scaled up with nearest-neighbour filtering. The font is a 5x5 bitmap font defined in `gfx.js`. All sound is WebAudio synthesis. No images, samples or fonts were imported.

## Keys

Keys are read from `e.code`, so they work on AZERTY keyboards. A and S work the left door and light. K and L work the right door and light. Space opens the cameras. Arrows pan, or switch camera when the tablet is up. Digits 1 to 7 pick a camera. Escape or P pauses.
