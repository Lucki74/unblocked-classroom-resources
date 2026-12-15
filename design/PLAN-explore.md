# Build plan: concept 3 (Explore) on Astro

The chosen look is `design/concepts/3-explore.html`. It uses Unbounded for headings and Onest for text. Its home page has a featured stage where each slide takes its game's colour, then shelves of collections and a grid of category tiles. This plan rebuilds the site in that style on Astro, still on Vercel.

## Decisions already made

- Stack: Astro on Vercel. Pages are static, and only the score endpoints run on demand.
- Devices: school iPads (Safari) and laptops or Chromebooks. Design for touch first, keep full keyboard support, and test in WebKit as well as Chromium.
- The cloak feature goes away entirely: `lib/cloak.ts`, `components/Cloak`, its settings section and `cloak-*.png`.
- Theme follows the system through `light-dark()`, with a manual override stored as `data-theme` on `<html>`.
- New features, in order: game detail pages, then profiles with cloud sync, then trophies and stats. Quick resume is out of scope.
- The library will grow past 200 games, so search and shelves must not depend on rendering everything at once.
- Git: commit on branch `overhaul` in this worktree, subject line only, short, no commas. Never push. A push deploys to Vercel and the user does that.

## Step 0: sync the worktree (do this first)

Another agent was changing the site on `main` in `D:/LEXAR/dev projects/unblocked classroom resources` while this plan was written. Pick up its committed work before touching code:

```sh
cd "D:/LEXAR/dev projects/ublck-clsrm-res-wt-overhaul"
git -C "D:/LEXAR/dev projects/unblocked classroom resources" log --oneline -10
git rebase main
```

`overhaul` only adds files under `design/` plus `PRODUCT.md` and `.gitignore`, so the rebase should apply cleanly. If `git -C "<original checkout>" status` shows that agent still has uncommitted edits to site code, note which files they are in the final report. Then build on top of the committed state and leave the original checkout alone. Never commit, stash, reset or delete anything there.

## Step 1: Astro skeleton next to the game files

1. Check the current Astro and `@astrojs/vercel` docs with Context7 before writing config. The adapter API changes between majors.
2. Replace Next with Astro at the repo root. Remove `next`, `react`, `react-dom`, `eslint-config-next`, `next.config.ts`, `app/` and `components/` once their content is ported. Keep `@upstash/redis` and `@upstash/ratelimit`.
3. Keep `public/` as it is: `public/games/*`, `public/bridge/core.js` with each game's `adapter.js`, `public/thumbs`, `public/icons`, `public/static`. Every game runs from these paths today, so they must keep their URLs.
4. Move `lib/catalog.ts`, `lib/types.ts`, `lib/search.ts`, `lib/scores.ts`, `lib/storage.ts`, `lib/bridge.ts`, `lib/nickname.ts` and `lib/offline.ts` to `src/lib/`. Drop the React hooks from `storage.ts` and keep a small vanilla store with a subscribe function.
5. Replace the game art. Many current thumbs are small (around 320x200), blurry or crude, and the owner wants good images for every game. For each game, in this order:
   1. Find the real official art: the cover, key art, store capsule or icon published by the developer or the game's own page (itch.io page, GitHub repo or README, official site, Steam capsule for commercial titles). Use the largest version available, ideally 1600px wide or more for hero use.
   2. If no real art exists, take a clean gameplay screenshot of the game itself, running from `public/games/<id>` with Playwright at 1600x1000 or larger. Pick an interesting moment (not a loading screen, black frame or menu with nothing on it) and hide any site UI.
   3. Never draw, generate or rebuild game art as SVG, and never use AI-generated images, letter tiles or placeholder art for a game. SVG stays allowed for interface icons (search, settings, arrows and so on).
   Save the originals under `public/art/<id>.<ext>` and record the source URL of each in `docs/art-sources.md`. Generate AVIF and WebP sizes at build time (a card size around 480px wide and a hero size around 1600px), and set `thumb`, `hero` and `color` for every game in the catalog. Pick `color` from the art, starting from the values in `design/concepts/shared/games.js`. Check every image by eye in the screenshot pass, and redo any that look blurry, cropped badly or wrong.
6. Self-host Unbounded (500 to 700) and Onest (400 to 600) as woff2 subsets with `font-display: swap`. Do not load Google Fonts at runtime, because school filters often block it.
7. Use the chosen site icon, concept B (Stack) from `design/icons/b-stack.svg`: three fanned game cards on a dark tile. Copy it to `public/icons/site.svg` and use it as the favicon. Render PNGs from it at 180 (apple-touch-icon), 192 and 512 (manifest, plus a 512 maskable with extra padding) with Playwright or sharp, and commit them to `public/icons/`. Delete `public/icons/cloak-favicon.svg`, and set the theme color to the tile's dark `#141318` (or `light-dark()` pairs in the meta tags). Do not redraw or restyle the icon.
8. Remove the Next block from `AGENTS.md`, since it no longer applies.

Commit: `astro skeleton`.

## Step 2: pages in the Explore style

Port the concept's CSS tokens (`:root` block, `light-dark()` colours, `@property --acc`) into `src/styles/tokens.css`, then build:

- `/` home: the featured stage carousel (flagship games, scroll snap, swipe and arrow keys, autoplay that pauses on hover, focus and `prefers-reduced-motion`), collection shelves built from catalog fields, and category tiles coloured by the most played game in each. The concept's three script blocks marked `featured`, `collections` and `categories` hold the logic.
- Search: build a JSON index at build time (id, title, category, tags) and load it in a small island when the search field gets focus. Filter in memory. With 200+ games, render results in pages of 24.
- `/category/[id]`: a static page per category with a paged grid.
- `/games/[id]`: the new detail page. Hero art, description, controls, authors and license from the catalog, a Play button, and the leaderboard when the game reports a score (`unit` set). Games without a unit show time played and no leaderboard, as concept 5 already handles.
- `/play/[id]`: port `components/GameFrame.tsx` and `components/TouchControls` to a vanilla TypeScript island. Keep the iframe plus bridge contract unchanged and the exit pill. Score submit keeps using the nickname.
- `/settings`: touch controls, sound, nickname, theme (system, light, dark) and clear data. The cloak section is removed.
- `/about`, `/offline` and a 404 page.

Interaction rules that apply everywhere: 44px minimum touch targets, no hover-only behaviour (the concept already fixed a first-tap bug on iPad), visible focus rings, and arrow key navigation on shelves.

Commit after each group of pages works, for example `explore home page`, `game detail pages`, `play page port`, `settings without cloak`.

## Step 3: score API and service worker

- Port `app/api/scores/route.ts` (GET and POST) to `src/pages/api/scores.ts` with `export const prerender = false`. Keep the Upstash key layout and the rate limit as they are, so existing leaderboards survive.
- Update `public/sw.js`. Precache the shell pages and the hashed `/_astro/*` assets, keep the game file caching rules and bump the cache name so old Next assets are dropped.

Commit: `scores api and sw on astro`.

## Step 4: verify

1. `npm run build` passes, and `npx astro check` reports no errors.
2. Start the dev server through `.claude/launch.json` (add an `astro` entry on port 4321) and run the screenshot pass:
   `node design/tools/shoot.mjs index,games/hextris,play/hextris,settings,about,category/racing http://localhost:4321/`
   It runs Chromium and WebKit, dark and light, at desktop and both iPad orientations. It prints console errors and horizontal overflow, and saves Chromium shots to `design/shots/`. Fix everything it reports, then run it once more.
3. Open at least five games from different categories (one Unity, one FNaF, Eaglercraft, Moto X3M, a canvas game) and check input, sound and the exit pill. Recent commits fixed input in Eaglercraft, Underrun and Moto X3M, so check those don't regress.
4. Post a score from a scored game and confirm it shows on its detail page.
5. Run the impeccable detector over the built pages and fix what it flags.

## Step 5: profiles, trophies and stats

Start this only once steps 1 to 4 pass.

- Profiles without passwords: a nickname plus a recovery code generated on first sync. Store it on Upstash as `profile:<id>` with favourites, play time per game and best scores. Another device restores the profile with the code. Rate limit both sync endpoints.
- Stats: play time is counted in the play page while the tab is visible, and saved locally first, then synced.
- Trophies: computed from stats and scores with a fixed rule list in `src/lib/trophies.ts`, shown on the detail page and a `/profile` page. Unit-less games use the time-based trophies from concept 5 (Settling in, Marathon, Weekender).

Commit each part on its own.

## Step 6: hand back

1. Make sure `git status` in the worktree is clean and the log contains only subject-line commits.
2. Fast-forward main from the original checkout:
   `git -C "D:/LEXAR/dev projects/unblocked classroom resources" merge --ff-only overhaul`
   If it refuses because `main` moved again or the other agent's uncommitted files would be overwritten, stop and report rather than forcing anything.
3. Do not push. Report what was built, what was checked, anything left open, and remind the user to check that the Vercel project's framework preset is Astro before the first deploy.
4. Log the migration decisions to the Obsidian vault.
5. Any handoff written for whoever adds games next must repeat the art rule from step 1: real official art first, a good gameplay screenshot otherwise, never SVG or generated art for a game.
