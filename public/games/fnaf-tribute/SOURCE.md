# Five Nights at Freddy's (fan port)

- Source repository: https://codeberg.org/FelixBand/fnaf-phaser (commit e5044523f96461a64abedd5e4e1052da17efe662)
- Author: FelixBand. Phaser 3 fan port.
- License: none found in the repo. Fan port of a commercial title (Scott Cawthon). Owner permission covers it. See docs/rights-questions.md.
- Size: about 29 MB (21 MB textures, 7 MB audio). Heavy for the iPad. Loads once and is cached.

## Build changes

- `index.html`: `/bridge/core.js` added in head. `adapter.js` added before `</body>`.
- `adapter.js`: pause and resume call Phaser `game.loop.sleep()` and `game.loop.wake()`.
