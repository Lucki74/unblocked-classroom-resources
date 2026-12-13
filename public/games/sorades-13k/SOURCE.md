# Starship SORADES 13K

- Source: https://github.com/maettig/starship-sorades-13k, commit 02acb39 (cloned 2026-12-13).
- Author: Thiemo Mõttig (Gramambo). License: CC BY-SA 3.0 DE (LICENSE in the repo).
- Route: A (CC BY-SA is redistributable; credited on /about). js13kGames 2012 entry —
  human-made (real author history at maettig.com, 2012 competition page).
- Third-party in-repo: jsfxr by Markus Neubrand (Apache 2.0, based on as3sfxr by Thomas
  Vian, based on sfxr by Tomas Pettersson, MIT) — `jsfxr.js`, unmodified.

## Changes

- Copied as-is: `index.html`, `starship-sorades-13k.js`, `jsfxr.js`, `starship-sorades.jpg`
  (the M-key easter-egg image the game loads), `LICENSE`. Dropped `jsfxr.min.js`
  (`index.html` loads the non-min `jsfxr.js`) and `README.md`.
- `index.html`: added `<script src="/bridge/core.js">` after `<head>` and
  `<script src="adapter.js">` before `</body>`; CSS hides `#desc` (author blurb) and
  `#tweet` (score-share box) — the adapter reads the score from game globals instead.
  `#tweet` stays detectable via its inline style, which the game sets on game over.
- No external requests: fonts are system, sfx are generated in-page by jsfxr, the only
  remote URLs live inside the hidden `#desc`/`#tweet` markup.

## Adapter hooks

- Score: polls `window.l.p` (top-level `var` in the game script); reports once when
  `window.tweet` gets its inline style (the game's game-over path). Points, higher better.
- Pause/resume: dispatches P (`keyCode 80`) key events against `document.onkeydown`,
  guarded by `ship.e > 0` so a dead ship can't be unpaused.
- Restart: `location.reload()` — the game clears its interval on death and never restarts.
- Keys: the game listens via `document.onkeydown` with a keyCode map (arrows, WASD, IJKL,
  Z/C/Y all fire) — the bridge's default dispatch target works as-is.
- Touch (keyboard-only game): left 45% of the screen = virtual 8-way stick synthesizing
  arrow-key events; right zone = hold to fire; tap after game over reloads the page.
- Audio: sfx are `<audio>` blob URLs — covered by the bridge's media wrap.

## Notes

- `ram: 'light'` (2D canvas, 38 KB game script). Canvas is 1024×768, CSS-scaled by the
  frame. F (fullscreen) and M (easter egg) still work inside the iframe; harmless.