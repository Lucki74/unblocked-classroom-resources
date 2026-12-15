# Eaglercraft (EaglercraftX 1.8.8)

- Origin: https://eaglercraft.com/downloads → "EaglercraftX 1.8.8 offline (JS)" zip
  (`https://cdn.eaglercraft.net/objects/dl/1.8.8/1.8.8-b22437bf.zip`, fetched 2026-12-12).
  Single self-contained HTML (~36 MB) by lax1dude; the file's own header comment says there is no
  official download link anymore and points at the eaglercraft.com distribution.
- Route: C (owner-approved best-effort). See `rights/eaglercraft.md`.
- Authors: lax1dude (EaglercraftX 1.8), G0rdonBunde (original Eaglercraft concept).
- License: no license file (Minecraft client in browser); best-effort, route C.

## Changes

- Added `<script src="/bridge/core.js">` right after `<head>` and `<script src="adapter.js">`
  before `</body>`. Nothing else touched — the client is one minified HTML file.

## What it fetches

- Nothing at boot: the offline client bundles all assets (verified with Playwright request
  logging — only blob: URLs and the document itself, zero console errors).
- Strings for `textures.minecraft.net` (skin rendering), `live.eaglercraft.org` and
  `hs.eaglercraft.*` (server join helpers) exist in the bundle but only fire when joining a
  server, which singleplayer never does.

## Adapter hooks

- Score: none — singleplayer Minecraft, no leaderboard.
- Pause/resume: synthetic `Escape` keydown on `document` toggles the pause menu; the adapter
  tracks whether it opened the menu so resume can't re-open it.
- Touch: the client shows its own virtual controls on touch devices (`direct-touch`).
- Audio: WebAudio, covered by the bridge's `AudioContext` wrap.

## Notes

- `ram: 'heavy'` (WebGL). Render distance / resolution options live in the in-game Options menu;
  on the iPad use render distance 6 and 0.75 resolution there.
- Worlds save to the game's own `localStorage` quota — the site's "Clear site data" covers it.
- SW: the folder is one 36 MB file; `files.json` lists it, cached as `game-eaglercraft` on first
  open.- `adapter.js`: calls window.focus() on every pointer or touch gesture (Safari may leave the iframe unfocused). Parent `GameFrame` forwards keys that land on the page body to the game.
