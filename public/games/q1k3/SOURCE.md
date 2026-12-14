# Q1K3

- Source repository: https://github.com/phoboslab/q1k3 (commit 8ee934856c3f5de3c584724b9dd554314a911694, pushed 2024-08-30)
- Author: Dominic Szablewski (phoboslab). js13k 2021 entry.
- License: MIT (`LICENSE.md` copied from the repo).

## Build changes

- The repo `build/` folder holds only a placeholder, so the live packed build from `https://phoboslab.org/q1k3/` was used (`index.html`, `l`, `m`).
- `l` and `m` are data files the packed build loads by relative URL. They were downloaded from the same site without changes. Without them the game throws on load.
- `index.html`: `<meta charset="utf-8">` added. `/bridge/core.js` added in head. `adapter.js` added before `</body>`.
- `adapter.js`: keyboard maps to KeyW/A/S/D events, mouse look uses canvas `movementX/Y`, fire uses canvas mouse button 0. Touch uses a left-half move stick, right-half look drag, and tap to fire.
