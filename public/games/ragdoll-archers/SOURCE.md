# Ragdoll Archers

- Origin: Unity WebGL build by Ericetto, mirrored from the official distributor's game-file
  bucket `https://ragdoll-archers.game-files.crazygames.com/ragdoll-archers/42/` (fetched
  2026-12-12). The bucket is what CrazyGames' own gameframe loads (`loaderOptions.url` on
  `games.crazygames.com/en_US/ragdoll-archers/index.html`); it needs a browser UA and a
  `games.crazygames.com` referer to download.
- Route: C (owner-approved best-effort; the v4 spec names Ericetto as the rights contact —
  `rights/ragdoll-archers.md`).
- Authors: Ericetto. No license file in the build.

## Files

- `index.html`, `style.css`, `logo.jpeg`, `spinner.png` and `Build/` (loader.js,
  framework.js.br, data.br, wasm.br — 27 MB total). The build requests nothing outside these
  (no StreamingAssets calls were made during load + play).

## Changes

- `index.html`: added `<script src="/bridge/core.js">` after `<head>` and
  `<script src="adapter.js">` before `</body>`. Nothing else.
- `next.config.ts`: `Content-Type: application/wasm` header on the wasm.br URL, so Unity keeps
  streaming compilation (without it Chrome logs a MIME warning and falls back to ArrayBuffer).
- Phone-home killed in the adapter: the framework injects
  `https://sdk.crazygames.com/crazygames-sdk-v3.js` at boot. The adapter patches the script
  `src` setter to swap any `sdk.crazygames.com` URL for an empty `data:` URI, so no request
  leaves the origin and `window.CrazyGames` stays undefined (the game skips its SDK paths).

## Adapter hooks

- Score: none — the score lives inside the wasm; `unityInstance.SendMessage` would need a C#
  receiver. No leaderboard.
- Mute: Unity WebGL outputs through an AudioContext — covered by the bridge wrap.
- Touch: the Unity canvas handles touch itself (`direct-touch`).
- Keys: mouse/touch only (aim-drag style); no keyboard bindings worth mapping.

## Notes

- `ram: 'heavy'` (WebGL + 21 MB wasm). First load decompresses data.br/wasm.br — give it a few
  seconds on the iPad; the SW caches the folder after.