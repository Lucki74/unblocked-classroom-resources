<div align="center">

<img src="https://lucki74.github.io/ucr-assets-3/readme/banner-3.png" alt="Classroom Resources" width="100%">

**28 games in the browser.**

[Play](https://unblocked-classroom-resources.vercel.app) · [Games](#games) · [Developers](#running-it-locally)

</div>

<br>

<img src="https://lucki74.github.io/ucr-assets-3/readme/site-home.png" alt="The home page">

## Games

<details>
<summary><b>All 28 games</b></summary>

#### Flagship

- [Eaglercraft](https://unblocked-classroom-resources.vercel.app/game/eaglercraft): Minecraft 1.8.8 in the browser. Mine, build and survive in singleplayer worlds.
- [Ragdoll Archers](https://unblocked-classroom-resources.vercel.app/game/ragdoll-archers): Stickman archery with ragdoll physics. Aim, draw and loose arrows at waves of enemies.

#### Racing

- [Escape Road](https://unblocked-classroom-resources.vercel.app/game/escape-road): Bank-robber getaway chase through the city. Outrun the police and drift the corners.
- [JavaScript Racer](https://unblocked-classroom-resources.vercel.app/game/js-racer): Pseudo-3D road racer in the arcade style, weaving through traffic over hills and curves for a faster lap.
- [Micro Racer](https://unblocked-classroom-resources.vercel.app/game/micro-racer): Three laps of a top-down track against the clock, with drifting turns and a best time to beat.
- [Moto X3M](https://unblocked-classroom-resources.vercel.app/game/moto-x3m): Ride a motorbike through stunt tracks with traps, ramps and flips.
- [Snow Rider 3D](https://unblocked-classroom-resources.vercel.app/game/snow-rider-3d): Downhill sleigh run. Steer through the trees, hit ramps for tricks and chase the best time.

#### Action

- [Captain Rogers](https://unblocked-classroom-resources.vercel.app/game/captain-rogers): Hold to thrust and release to fall while steering Captain Rogers through the asteroid belt of Sirius.
- [Clumsy Bird](https://unblocked-classroom-resources.vercel.app/game/clumsy-bird): Flap a small bird through the gaps between pipes, one tap at a time.
- [Onslaught! Arena](https://unblocked-classroom-resources.vercel.app/game/onslaught-arena): Hold the arena as Xam against waves of goblins, cyclops and wizards, picking up new weapons as you go.
- [Pinball](https://unblocked-classroom-resources.vercel.app/game/pinball): Launch the ball, work the flippers and rack up bumpers, targets and multipliers.
- [PolyBranch](https://unblocked-classroom-resources.vercel.app/game/polybranch): Steer a shape through a branching maze of geometric obstacles.
- [Q1K3](https://unblocked-classroom-resources.vercel.app/game/q1k3): A 13 KB Quake-like first-person shooter.
- [Radius Raid](https://unblocked-classroom-resources.vercel.app/game/radius-raid): Twin-stick space shooter where you hold off waves of shapes, grab power-ups and chase the high score.
- [Underrun](https://unblocked-classroom-resources.vercel.app/game/underrun): Reboot a failing facility level by level while shooting your way through its spiders and sentries.

#### Sandbox

- [Sandboxels](https://unblocked-classroom-resources.vercel.app/game/sandboxels): A falling-sand lab with 500+ elements.

#### Minecraft-style

- [ClassiCube](https://unblocked-classroom-resources.vercel.app/game/classicube): Minecraft Classic in the browser. Free-form building and singleplayer worlds.

#### Horror

- [Five Nights at Freddy's](https://unblocked-classroom-resources.vercel.app/game/fnaf-tribute): A Phaser fan port of Five Nights at Freddy's.
- [Five Nights at Freddy's 2](https://unblocked-classroom-resources.vercel.app/game/fnaf2): The Clickteam HTML5 port of Five Nights at Freddy's 2.
- [Five Nights at Freddy's 3](https://unblocked-classroom-resources.vercel.app/game/fnaf3): The Clickteam HTML5 port of Five Nights at Freddy's 3.
- [Five Nights at Freddy's 4](https://unblocked-classroom-resources.vercel.app/game/fnaf4): The Clickteam HTML5 port of Five Nights at Freddy's 4.
- [Five Nights at Freddy's World](https://unblocked-classroom-resources.vercel.app/game/fnaf-world): The Clickteam HTML5 port of Five Nights at Freddy's World, a role-playing spin-off set in the Fazbear world.
- [Five Nights at Freddy's: Ultimate Custom Night](https://unblocked-classroom-resources.vercel.app/game/fnaf-ucn): The Clickteam HTML5 port of Ultimate Custom Night.
- [Harvest the Demons](https://unblocked-classroom-resources.vercel.app/game/harvest-the-demons): Hold off waves of demons and skull-faced horrors across a series of grim levels.

#### Sports

- [Tippy Coco](https://unblocked-classroom-resources.vercel.app/game/tippycoco): Slime-style volleyball.
- [World Head Soccer](https://unblocked-classroom-resources.vercel.app/game/head-soccer): Football with big heads.

#### Puzzle

- [Hextris](https://unblocked-classroom-resources.vercel.app/game/hextris): Rotate a hexagon to stack falling blocks into matching colours.

#### Retro

- [SURVIVOR](https://unblocked-classroom-resources.vercel.app/game/survivor): A remake of the 1983 Commodore 64 shooter where you fly over a wrap-around grid and take out turrets until each base blows up.

</details>

## Running it locally

```
npm install
npm run dev      # http://localhost:4321
npm run build    # writes .vercel/output
```

The site is Astro on Vercel. Game files and art are not in this repo. They live in three GitHub Pages repos (`Lucki74/ucr-assets-1` to `3`), and Vercel proxies `/games/*`, `/art/*` and `/thumbs/*` to them so every game still loads from the site's own origin. `scripts/assets.mjs` says which repo holds which game.

### Adding a game

1. Put the files in `games/<id>/` in a clone of `ucr-assets-3`, with an `index.html` entry.
2. Add `art/<id>.webp`, run `node scripts/art.mjs <path-to-ucr-assets-3>`, and push the asset repo.
3. Add an entry to `src/lib/catalog.ts`.
4. Run `npm run dev` and `node design/tools/play-check.mjs <id>` to test it through the player.

The leaderboard needs `UPSTASH_REDIS_REST_URL` and `UPSTASH_REDIS_REST_TOKEN`. Without them, scores switch off and everything else works.
