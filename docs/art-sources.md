# Art sources

Each game has one source image at `public/art/<id>.webp`. The build makes the smaller sizes from it.

The rule: use the game's official art (store capsule, press kit, the author's own header image) when it exists and its license allows it. Otherwise use a real screenshot of the game being played. No SVG placeholders and no generated art.

## Current state

All images so far are the gameplay screenshots that were the site's thumbnails before the Astro move, mostly 640 by 440. `snow-rider` is 320 by 200 and looks soft in the hero. These should be replaced with larger official art or fresh screenshots taken at 1600 px or wider.

## Log

Add a line per game when its art changes: id, where the image came from, and its license or permission.

| id | source | license |
|----|--------|---------|
| astray | Fresh 1600x1000 gameplay screenshot taken in headless Chromium (repo has no screenshot) | Own capture of an Unlicense game |
| ball-and-wall | Fresh 1600x1000 gameplay screenshot taken in headless Chromium (repo has no screenshot) | Own capture of an MIT game |
| asteroids | Fresh 1600x1000 gameplay screenshot taken in headless Chromium (repo has no screenshot) | Own capture of an MIT game |
| 2048 | Fresh 1600x1000 gameplay screenshot taken in headless Chromium (repo has no screenshot) | Own capture of an MIT game |
| duck-hunt | Fresh 1600x1000 gameplay screenshot taken in headless Chromium (repo has no screenshot) | Own capture of an MIT game |
| fnaf-tribute | Fresh 1280x760 capture of the office at 12 AM from the Clickteam HTML5 build, taken in headless Chromium. Replaced the old Phaser port's shot. | Own capture of a fan-exported commercial title |
