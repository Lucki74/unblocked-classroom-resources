# PolyBranch

- Source repository: https://github.com/gbatha/PolyBranch (commit 0c05f5a3d0759cbe4e6156fd86fecd54c3c32520, pushed 2021-09-11)
- Author: Greg Batha. Game Off 2012 entry, Processing sketch (`polybranch.pjs`) with Processing.js 1.4.1.
- License: none. The repo has no license file. Owner permission covers it. See docs/rights-questions.md.

## Build changes

- Web build copied from the repo's `polybranchweb/` folder.
- `index.html`: removed the Google Fonts link and the og:url and og:image meta tags (external URLs). `/bridge/core.js` added. A small style block centres the 800 px sketch in the frame. `adapter.js` added before `</body>`.
- `adapter.js`: wraps the sketch's `jsGameOver(score)` to send the score, maps pause and resume to blur and focus, scales the sketch to fit the viewport, and sends arrow key codes for touch drags.
- Libraries kept as shipped: processing-1.4.1, jquery-1.8.3.
