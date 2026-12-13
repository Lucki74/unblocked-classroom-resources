# Captain Rogers: Asteroid Belt of Sirius

- Source: https://github.com/EnclaveGames/Captain-Rogers, commit `5b4336d` (2020-05-24), cloned 2026-12-13
- Author: Andrzej Mazur, Enclave Games
- License: CC BY-NC 4.0 (`LICENSE`). Non-commercial use only.
- Route: A
- Human-made evidence: a small studio's ImpactJS game whose repository history ends in 2020.

## Third-party material

- ImpactJS engine by Dominic Szablewski, compiled into `game.min.js`
- impact-storage plugin by Jordan Santell (MIT)
- l10n.js by Fabien Cazenave, Mozilla (MIT)
- canvas-css3-scaling and splash loader plugins, compiled into `game.min.js`

## Changes

- Copied `index.html`, `game.min.js`, `l10n.js`, `locales/`, `media/`, the favicon and the license (renamed to `LICENSE`). Left out `lib/`, `res/`, `icons/`, `screens/`, the dev index, the manifests, `CNAME` and the README.
- `index.html`: added the bridge and `adapter.js`, removed the monetization meta tag, turned off touch scrolling and text selection.
- `game.min.js`: removed the Facebook, Blackmoon and Enclave logo buttons, which sent the top window to outside sites.

## Adapter

- Score is `ig.game.score`, sent once per run on game over or game completed.
- Pause sets the game's `gamePaused` flag and pauses the music. Mute sets `muted` on the audio elements ImpactJS plays.
- Touch needs no extra layer: a held finger already flies the ship.

## Notes

- RAM: light. The canvas scales to the frame.
- Sound is off on a first visit until the speaker button is used. The game also disables it on iOS.
- Upstream shows a rotate notice to mobile browsers in portrait.
- Restart reloads the frame.
- The bomb button and the game completed screen were not exercised. Not tested on a real iPad.
