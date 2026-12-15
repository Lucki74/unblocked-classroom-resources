# Underrun

- Source: https://github.com/phoboslab/underrun, commit f933e29 (cloned 2026-12-13).
- Authors: Dominic Szablewski (code, graphics), Andreas Lösch (music, credited on the title
  screen). License: MIT (LICENSE, renamed from LICENSE.md).
- Route: A. js13kGames 2018 entry by a named author.
- Third-party in-repo: Sonant-X (heavily modified, zlib license), `source/sonantx-reduced.js`.

## Changes

- `index.html` is a copy of upstream `index-debug.html`, which loads the unpacked sources.
  Copied `source/*.js` and `m/`. Dropped the build scripts, `package.json`,
  `source/html-template.html` and README.
- `index.html`: added the bridge and adapter scripts and CSS that keeps the canvas and
  terminal text at 16:9 inside any frame, centred.
- No external requests.

## Adapter hooks

- Score: the game has no score and no game over (a death reloads the level). The adapter
  wraps `next_level()` and sends `current_level`, the number of levels cleared (1 to 3).
- Pause/resume: the game has no pause. The adapter holds `requestAnimationFrame` callbacks
  and suspends `audio_ctx`, then resets `time_last` on resume.
- Restart: the site's iframe reload.
- Mouse: `document.onmousemove` is replaced to account for the centred canvas.
- Touch: left 45% is an eight-way stick (arrow keys). The right side is an aim stick that
  fires while held; a tap without a drag fires toward that point. A tap on the title screen
  starts the game.

## Notes

- `ram: 'medium'` (WebGL, 320x180 upscaled). Sound and music are generated at load, which
  delays the title screen by a few seconds.
- The levels are very dark by design.
- `adapter.js`: a tap or key before the intro finishes is queued and starts the game once `document.onclick` exists. A key press starts the game too (stock build needs a mouse click).
