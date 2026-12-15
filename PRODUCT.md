# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Stack

Today: Next.js 16 with React 19 on Vercel, Upstash Redis for leaderboards, a hand-written service worker.
Decided on 2026-12-15: move to Astro and stay on Vercel. The owner finds Next.js slow in general and will take whatever is faster.

## Users

Students playing browser games at school, mostly on school iPads (9th gen, Safari, 3 GB RAM) and on laptops or Chromebooks. Sessions are short and happen in free moments, so the path from opening the site to playing has to be quick.

## Product Purpose

A hub of browser games made by people, self-hosted on one origin. Students open it, find a game, and play it in the page. Best scores, favorites and recents are kept, and games can be saved for offline play.

## Positioning

Every game is served from the site's own origin with its ads and analytics stripped, wrapped by a small adapter that adds touch controls, score reporting and offline caching. No ad rails, no embeds from other hubs, no AI-remade copies of games.

## Operating Context

School networks filter traffic (FortiGate on the network, Screen Time and MDM filters on the iPads). On iPad the input is touch, sometimes with a keyboard case. On laptops it is mouse and keyboard. Both have to feel first class.

## Capabilities and Constraints

- 28 games today, expected to grow past 200. Browsing and search must hold up at that size.
- Player loads each game in an iframe with `public/bridge/core.js` plus a per-game `adapter.js`, and on-screen touch controls when the game needs them.
- Leaderboards through two API routes backed by Upstash. Favorites, recents and best scores live in localStorage.
- Offline saves per game through the service worker.
- The cloak (study-screen overlay, panic key, tab disguise) is being removed by owner decision on 2026-12-15.
- Planned: profiles with cloud sync of favorites, recents and scores; trophies and per-game stats; a detail page per game.
- Theme: dark and light, following the device setting.

## Brand Commitments

- Visible name: Unblocked Classroom Resources. The head title, manifest and JSON-LD currently say "Classroom Resources". With the cloak gone, whether that split stays is undecided.
- The owner pinned the visual reference: a modern console home screen in the style of the PS5 system UI. No Sony names, logos or fonts.

## Evidence on Hand

- Catalog metadata in `lib/catalog.ts`: title, category, summary, tags, controls, source and license per game.
- Thumbnails in `public/thumbs/`. Most are 320x200 WebP, newer ones are 1280x720 PNG. No dedicated hero art, screenshots or trailers exist yet.
- Credits and licenses page at `/about`.
- There are no player counts, ratings or reviews. Do not invent them.

## Product Principles

- Touch first on iPad, and complete from the keyboard on a PC.
- Fast on a 3 GB iPad over a school network. Ship as little JavaScript as the page needs.
- The games are the content. Art and titles lead; chrome stays out of the way.
- Design every list for 200+ games, not for the 28 there are today.

## Accessibility & Inclusion

Visible keyboard focus on every control, touch targets of at least 44px, and reduced motion respected.
