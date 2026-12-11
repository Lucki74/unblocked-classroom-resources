# 2048

- Source: https://github.com/gabrielecirulli/2048
- Commit: 478b6ec346e3787f589e4af751378d06ded4cbbc
- Author: Gabriele Cirulli
- License: MIT (LICENSE)

## Changes

- Added `<script src="/bridge/core.js">` at the top of `<head>` and `<script src="adapter.js">` before `</body>`.

## Adapter hooks

- Score: wraps `GameManager.prototype.actuate`, reports `this.score` once when `this.over` turns true.
- Restart: clicks `.restart-button`.
- Touch: the game handles swipes itself (`direct-touch`).
