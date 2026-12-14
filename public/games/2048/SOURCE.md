# 2048

- Source repository: https://github.com/gabrielecirulli/2048 (commit 478b6ec346e3787f589e4af751378d06ded4cbbc)
- Author: Gabriele Cirulli
- License: MIT (`LICENSE.txt` copied).

## Build changes

- None to the game code. Static build as shipped.
- `index.html`: `/bridge/core.js` added in head. `adapter.js` added before `</body>`.
- `adapter.js`: reports the score from `.score-container` to the site with a MutationObserver.
