# Harvest the Demons

- Source: https://github.com/photonstorm/harvest-the-demons, commit 5f4eb26688b1031c21d2a2a8d67454508534ad35 (cloned 2026-12-14). Built from source with Phaser 3.24.1 and phaser3-rex-plugins.
- Author: Richard Davey (Photon Storm). License: MIT (`LICENSE`). Route: A. Open-source project by its author.

## Changes

- Build: `npm ci --ignore-scripts`, then `webpack --config webpack/prod.js` with `NODE_OPTIONS=--openssl-legacy-provider` (the project's webpack 4 setup needs it on Node 17 and later). Output is `dist/`.
- `src/index.js`: `debug: true` changed to `debug: false` (the Matter.js wireframe overlay was on in the shipped source), and `window.htdGame = game` added so the adapter can read the scene state.
- `index.html` rewritten to the build output with the bridge in `<head>` and `adapter.js` after the bundle.
- Assets are the build's hashed images, the Horror Sketch font, and `bundle.min.js`.

## Adapter hooks

- Score: the `score` of `gameOverScene`, sent once when that scene starts.
- Pause: Phaser loop sleep and wake.

## Notes

- The bundle contains a Chart.js CDN URL string from a plugin. Nothing in `src/` loads it, and a 10 second probe made no external requests.
