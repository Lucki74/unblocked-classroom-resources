# SURVIVOR

- Source: https://github.com/scottschiller/SURVIVOR, commit `ba74abb` (2018-07-07), cloned 2026-12-13
- Author: Scott Schiller
- License: CC BY-NC 3.0 (`LICENSE`). Non-commercial use only.
- Route: A
- Human-made evidence: the author started it on a plane in December 2011 and published it with development notes on schillmania.com. The last commit dates from 2018.

## Third-party material

- SoundManager 2 by Scott Schiller, BSD license (`script/soundmanager2-nodebug-jsmin.js`)
- C64 User Mono font by Style (style64.org). Its license (`font/license.txt`) allows shipping the unmodified files under the same names inside a free package and embedding them with `@font-face`, and forbids offering the font for download on its own.
- The game is a remake of Survivor (Synapse Software, 1982; C64 version 1983). The title, design and in-game text refer to that original.
- `audio/valkyries.mp3` (title music) and the 1541 floppy drive samples come from the upstream repo. The source code credits the drive sample to a YouTube upload, and the CC license may not cover it.

## Changes

- Dropped `editor.html`, its script and stylesheet, `doc/`, the README and the unminified SoundManager files. Renamed `license.txt` to `LICENSE`.
- `index.html`: added the bridge and `adapter.js`, removed the `/common/stats.js` script, removed the links to the making-of page, level editor, Twitter share and YouTube music, hid the debug panel and fps counter.
- `script/survivor.js`: exposed the internal `game` object as `window.__survivorGame`, and skipped `clearInterval(data.loopTimer)` when the value is `true`. The animation-frame loop stores `true` there, so pausing used to cancel whichever timer had id 1.

## Adapter

- Score is the `#points` value, sent when the game over or level passed screen appears.
- Pause and resume stop and start the game loop. Mute calls SoundManager.
- Touch: the left 45% is an eight-way stick, the right side holds fire, and a BOMB button sits at the top right. The bottom 48 px stay free for the help button.
- The 820x615 boot screen is scaled down to fit small frames.

## Notes

- RAM: light. The game draws with DOM elements and fills the whole frame.
- Upstream turns audio off in Safari for performance, so expect no sound on iPad.
- Restart reloads the frame, which replays the boot screen.
- Not tested on a real iPad.
