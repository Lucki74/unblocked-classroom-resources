# Moto X3M

- Source: CrazyGames HTML5 distributor build, `https://moto-x3m.game-files.crazygames.com/moto-x3m/14/`
- Original title and developer: Moto X3M by MadPuffers, released 2022-10-03
- License: commercial title. Covered by the owner's institutional permission for fan and commercial ports. No open license.
- Permission note: owner grants institutional permission for this game. Recorded in docs/rights-questions.md.

## Build changes

- `index.html`: CrazyGames SDK v3 tag removed (it sent requests to the vendor). `/bridge/core.js` added in head. `adapter.js` added before `</body>`.
- `adapter.js`: SDK stub from the mirror skeleton, plus pause and resume hooks that call the game's blur and focus handlers.
- Assets: the game's `assets/` and `motox3m.min.js` are the CDN files. Missing files (Phaser helper libs, atlases, levels, sounds, fonts) were fetched from the same CDN into this folder.
- Menu banners link out to crazygames.com. They are not blocked.
- `motox3m.min.js`: `checkDomain` patched to return true. The stock build shows "url-locked" on any host other than localhost or crazygames.com.
