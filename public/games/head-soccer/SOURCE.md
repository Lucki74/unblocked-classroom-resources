# World Head Soccer

- Source repository: https://github.com/erik3010/head-soccer (commit e81e133473ece383f0d749727cf0e70c5a19f7cc)
- Author: erik3010
- License: none found in the repo. Owner permission covers it. See docs/rights-questions.md.
- Size: about 23 MB of sprites and audio.

## Build changes

- Vite project built with `vite build --base ./` (Vite 4 from the repo lockfile). Output is `dist/` copied here.
- `index.html`: title changed from "Vite App" to "World Head Soccer". `/bridge/core.js` added in head. `adapter.js` added before `</body>`.
- `adapter.js`: touch zones send the game's key codes (KeyA, KeyD, KeyW, Space) as synthetic keyboard events.
- No score or pause hook. The game object is not global.
