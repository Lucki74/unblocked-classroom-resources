# Escape Road

- Origin: Unity WebGL build by Azgames, from the official distributor's CDN
  `https://files.crazygames.com/escape-road-asm/69/` (fetched 2026-12-12). The file list and
  config come from the CrazyGames gameframe options on
  `games.crazygames.com/en_US/escape-road-asm/index.html` (`loaderOptions`).
- Route: C (owner-approved best-effort; the v4 spec names Azgames as the rights contact).
- Authors: Azgames. No license file in the build.

## Files

- `Build/escape-road-crazy-games-v25072401.{loader.js,data.gz,framework.js.gz,wasm.gz}` — 26 MB.
  The bucket has no `index.html` (the gameframe assembles the Unity config itself), so
  `index.html` here is a host page written from that config with local paths — the same pattern
  as ClassiCube's. `streamingAssetsUrl` points at the bucket but the game never fetched from it
  during load + play (everything is in data.gz).

## Changes

- `next.config.ts`: `Content-Encoding: gzip` on the three `.gz` files (plus `application/wasm`
  on wasm.gz). Escape Road's loader does **not** decompress .gz itself — CrazyGames' CDN serves
  them with Content-Encoding so the browser decodes transparently; without the header Unity
  fails with "Unable to parse framework.js.gz". (Ragdoll Archers' newer loader decompresses .br
  itself and needs no such header.) Headers are baked at build time — `next build` is required
  after editing them.
- Phone-home: same CrazyGames SDK injection as Ragdoll Archers — the adapter patches the script
  `src` setter (sdk.crazygames.com → empty `data:` URI) and installs a no-op Proxy for
  `window.CrazyGames` with a proper thenable `then` (the game calls `.then(x).catch(y)` on SDK
  methods).

## Adapter hooks

- Score: none — score lives in the wasm. No leaderboard.
- Mute: Unity WebGL outputs through an AudioContext — covered by the bridge wrap.
- Touch: the Unity canvas handles touch itself (`direct-touch`). Keys: arrows/WASD drive.

## Known issues

- The game logs "Couldn't fetch config file" + a `GameInfoRespone` console error at boot: the C#
  side fetches an obfuscated remote config (azgames backend) that fails offline/locally. It
  degrades gracefully — the game reaches the menu and plays.
- Headless Chromium (swiftshader) logs `ArgumentNullException: Parameter name: shader` — a
  software-GL artifact, expected to be absent on real GPUs. Verify on the iPad pass.