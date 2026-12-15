# Slop audit

Audit of all 35 games in `lib/catalog.ts`, checked against `public/games/<id>/` (file counts, code size, assets, SOURCE.md). Nothing was changed. Verdicts are recommendations.

## Criteria

A game is slop when it is a generic, low-effort clone that nobody would look for by name. I weighed five things:

1. **Recognition.** Is it a known hit (CrazyGames, js13k winner, a studio release, a classic tutorial game), or an anonymous demo of a genre?
2. **Authored assets.** Real art, audio and level design count for a lot. Procedurally generated tiles, flat shapes and gradient backgrounds count against.
3. **Depth.** One mechanic and a score counter is a toy. Levels, enemies, progression or a real engine make it a game.
4. **Redundancy.** A clone of a genre the catalog or the web already does better (Space Invaders, Missile Command, Bejeweled) has no reason to take a slot.
5. **Source honesty.** SOURCE.md matched the folder in every case. No game claims a source it does not have, so this criterion never decided a verdict.

Real authorship does not save a game. Several suspects are legitimate open-source projects by named authors. They fail on points 1 to 4.

## Verdicts

| id | title | verdict | reason |
| :--- | :--- | :--- | :--- |
| hextris | Hextris | KEEP | Well-known puzzle hit, 70 files with real art and sound |
| eaglercraft | Eaglercraft | KEEP | Full Minecraft 1.8.8 client, 36 MB |
| classicube | ClassiCube | KEEP | Mature open-source Minecraft Classic client, 115k lines |
| ragdoll-archers | Ragdoll Archers | KEEP | CrazyGames hit, 27 MB real build |
| escape-road | Escape Road | KEEP | CrazyGames hit, 26 MB build |
| snow-rider-3d | Snow Rider 3D | KEEP | CrazyGames hit, 22 MB build. No SOURCE.md (see notes) |
| sorades-13k | Starship SORADES 13K | SLOP-REMOVE | Obscure js13k entry, 39 KB, vector shapes and jsfxr beeps |
| radius-raid | Radius Raid | KEEP | Jack Rugile's well-reviewed js13k game, polished effects |
| js-racer | JavaScript Racer | KEEP | Jake Gordon's well-known pseudo-3D racer, real sprites |
| survivor | Survivor | KEEP | Scott Schiller's game, 43 files, 10k lines, authored art |
| captain-rogers | Captain Rogers | KEEP | Enclave Games title, 153 files, 7 MB of art and audio |
| clumsy-bird | Clumsy Bird | KEEP | Flappy-style clone, but with proper art, audio and a known codebase. Borderline |
| underrun | Underrun | KEEP | Dominic Szablewski's js13k game, real tilemaps and levels |
| onslaught-arena | Onslaught! Arena | KEEP | Lost Decade Games release, 91 files, 10k lines |
| andromeda-invaders | Andromeda Invaders | SLOP-REMOVE | One-file Space Invaders clone, no assets, nothing to tell it apart |
| free-throw | Free Throw | SLOP-REMOVE | One-mechanic basketball toy on LittleJS, procedural textures |
| missile-defense | Missile Defense | SLOP-REMOVE | Missile Command clone in one HTML file, no authored assets |
| match-three | Match 3 | SLOP-REMOVE | Generic Bejeweled clone, same procedural tiles as the others |
| centibug | Centibug | SLOP-REMOVE | Centipede clone, the page title still says "(prototype)" |
| micro-racer | Micro Racer | KEEP | Top-down racer on Box2D physics, real handling. Borderline |
| pinball | Pinball | KEEP | Box2D physics table, plays like a pinball game. Borderline |
| harvest-the-demons | Harvest the Demons | KEEP | Photon Storm game with a real art set, a font and Phaser Matter physics. Borderline |
| moto-x3m | Moto X3M | KEEP | CrazyGames hit, 76 files |
| q1k3 | Q1K3 | KEEP | Dominic Szablewski's js13k 3D shooter, widely known |
| polybranch | PolyBranch | KEEP | Game Off 2012 entry, 10k lines with music and SVG art. Obscure but authored |
| falling-sand | Falling Sand | SLOP-REPLACE | One grain type with a rainbow brush, 232 lines. Owner wants a real element sandbox |
| puttjs | PuttJS | SLOP-REPLACE | Small mini-golf with flat rectangles, no license. Replace to keep a second sports game |
| fnaf-tribute | FNAF tribute | KEEP | Phaser fan game with real art, 29 MB |
| head-soccer | Head Soccer | KEEP | Known game, 486 files, 23 MB |
| fnaf2 | FNAF 2 | KEEP | Full HTML port, 473 files |
| fnaf3 | FNAF 3 | KEEP | Full HTML port, 637 files |
| fnaf4 | FNAF 4 | KEEP | Full HTML port, 841 files |
| fnaf-world | FNAF World | KEEP | Full HTML port, 8,246 files |
| fnaf-ucn | FNAF UCN | KEEP | Full HTML port, 1,006 files |

Totals: 26 KEEP, 6 SLOP-REMOVE, 2 SLOP-REPLACE (one of those, puttjs, could also simply go).

## The slop games

### Starship SORADES 13K (remove)

A js13k entry by maettig, 7 files and 85 KB. The ship, enemies and bullets are drawn shapes, and sound comes from jsfxr beeps. It is hand-written and honest about its source, but it has no recognition and no art. Radius Raid fills the same twin-stick-shooter slot with far more polish. This is the lowest-confidence removal on the list: it is a real jam game, just a thin one.

### Andromeda Invaders (remove)

Susam Pal's single-file Space Invaders clone, 1,399 lines in one `index.html` with only an adapter and a LICENSE beside it. No image or sound files. It plays exactly like the thousand other Space Invaders clones, and nothing in the folder gives a player a reason to pick it.

### Free Throw, Missile Defense, Match 3, Centibug (remove)

These four come from Frank Force's LittleJS Arcade collection (MIT, copyright 2026). They share the same `lib/` folder, including a `textureGenerator.js`, so every sprite is generated in code and there are no authored art or audio files. Each is a one-file clone or toy:

- **Free Throw:** one basketball shot with a moving hoop and a timer. Little more than a title screen, a score and a buzzer.
- **Missile Defense:** a Missile Command clone with inline system-font CSS and no distinct identity.
- **Match 3:** a Bejeweled clone with the stock menu styling.
- **Centibug:** a Centipede clone. Its own `<title>` reads "LittleJS – Centibug (prototype)", so the author does not treat it as finished. It is the most developed of the four at 1,412 lines.

Micro Racer and Pinball come from the same collection but stay: both run on Box2D physics and play like real games of their genres.

### Falling Sand (replace)

A 232-line canvas script (plus a 36-line control panel) from a portfolio project. There is one kind of particle, which falls and piles up. The "colors" are a brush color picker and a rainbow mode. There are no elements, no heat, no interactions. The owner wants a real element sandbox in the Powder Toy class. Sandspiel was rejected earlier for needing a Rust to wasm build (`docs/rejected.md`), so the replacement needs a pure-JS candidate.

### PuttJS (replace or remove)

A 667-line mini-golf by Connor Leveille: rectangles for walls, a ball, a cup, a handful of putt sounds and a scorecard image. The code is tidy and works, but it is a small personal project with no recognition and no license (the catalog relies on owner permission, see `docs/rights-questions.md`). Removing it leaves Head Soccer as the only sports game, which is why it is marked replace.

## Borderline games kept

- **Clumsy Bird:** a Flappy Bird clone, kept because its art and audio are real and the codebase is a known melonJS example.
- **Harvest the Demons:** the owner suspected it, but it has a bundled font, large painted backgrounds, five sprite sheets and a physics scene from a known studio. Obscure, not slop.
- **Micro Racer and Pinball:** kept for the physics. If the catalog gets crowded, these go next.
- **PolyBranch:** obscure and visually plain, but it is a real 2012 jam game with authored music and graphics.

## Notes

- `public/games/pvz-lite/` is an empty folder and is not in the catalog. `docs/rejected.md` records why: a thin rectangle prototype with no art. The folder can be deleted.
- `public/games/snow-rider-3d/` has no SOURCE.md, unlike every other game.
- The FNAF ports are not slop by these criteria. They are large and complete. Whether to host them is a rights question, not a quality one.
