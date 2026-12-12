import type { Category, Game } from './types';

export const categories: { id: Category; label: string }[] = [
  { id: 'flagship', label: 'Flagship' },
  { id: 'racing', label: 'Racing' },
  { id: 'action', label: 'Action' },
  { id: 'sandbox', label: 'Sandbox' },
  { id: 'minecraft', label: 'Minecraft-style' },
  { id: 'io', label: '.io' },
  { id: 'horror', label: 'Horror' },
  { id: 'sports', label: 'Sports' },
  { id: 'puzzle', label: 'Puzzle' },
  { id: 'retro', label: 'Retro' },
  { id: 'strategy', label: 'Strategy' },
];

export const games: Game[] = [
  {
    id: '2048',
    title: '2048',
    category: 'puzzle',
    tier: 'core',
    added: '2026-12-11',
    summary: 'Slide numbered tiles and merge them until you reach 2048.',
    tags: ['numbers', 'tiles', 'merge', 'casual'],
    source: {
      kind: 'open-source',
      url: 'https://github.com/gabrielecirulli/2048',
      license: 'MIT',
      authors: ['Gabriele Cirulli'],
    },
    delivery: 'self-hosted',
    entry: '/games/2048/index.html',
    controls: 'direct-touch',
    keys: 'Arrows or WASD slide · swipe on touch',
    score: { unit: 'pts', higherIsBetter: true, max: 4_000_000, minRunMs: 20_000 },
    ram: 'light',
    popular: 2,
    thumb: '/thumbs/2048.webp',
    tint: 'sun',
  },
  {
    id: 'hextris',
    title: 'Hextris',
    category: 'puzzle',
    tier: 'core',
    added: '2026-12-11',
    summary: 'Rotate a hexagon to stack falling blocks into matching colours.',
    tags: ['hexagon', 'colours', 'tetris', 'fast'],
    source: {
      kind: 'open-source',
      url: 'https://github.com/Hextris/hextris',
      license: 'GPL-3.0',
      authors: ['Logan Engstrom', 'Garrett Finucane', 'Noah Moroze', 'Michael Yang'],
    },
    delivery: 'self-hosted',
    entry: '/games/hextris/index.html',
    controls: 'direct-touch',
    keys: 'Left/Right rotate · Space pause · tap sides on touch',
    score: { unit: 'pts', higherIsBetter: true, max: 5_000_000, minRunMs: 15_000 },
    ram: 'light',
    popular: 1,
    thumb: '/thumbs/hextris.webp',
    tint: 'coral',
  },
  {
    id: 'eaglercraft',
    title: 'Eaglercraft',
    category: 'flagship',
    tier: 'flagship',
    added: '2026-12-12',
    summary: 'Minecraft 1.8.8 in the browser — mine, build and survive in singleplayer worlds.',
    tags: ['minecraft', 'sandbox', 'worlds', 'classic', 'offline'],
    source: {
      kind: 'best-effort',
      url: 'https://eaglercraft.com/downloads',
      license: 'best-effort',
      authors: ['lax1dude'],
    },
    delivery: 'self-hosted',
    entry: '/games/eaglercraft/index.html',
    controls: 'direct-touch',
    keys: 'WASD move · Space jump · E inventory · Esc menu · touch controls built in',
    ram: 'heavy',
    popular: 3,
    thumb: '/thumbs/eaglercraft.webp',
    tint: 'sun',
  },
  {
    id: 'classicube',
    title: 'ClassiCube',
    category: 'minecraft',
    tier: 'flagship',
    added: '2026-12-12',
    summary: 'Minecraft Classic in the browser — free-form building and singleplayer worlds.',
    tags: ['minecraft', 'sandbox', 'building', 'classic', 'open-source'],
    source: {
      kind: 'open-source',
      url: 'https://github.com/ClassiCube/ClassiCube',
      license: 'BSD-3-Clause',
      authors: ['UnknownShadow200', 'ClassiCube contributors'],
    },
    delivery: 'self-hosted',
    entry: '/games/classicube/index.html',
    controls: 'direct-touch',
    keys: 'WASD move · Space jump · E inventory · Esc menu · touch controls built in',
    ram: 'heavy',
    popular: 4,
    thumb: '/thumbs/classicube.webp',
    tint: 'teal',
  },
  {
    id: 'hexgl',
    title: 'HexGL',
    category: 'racing',
    tier: 'flagship',
    added: '2026-12-12',
    summary: 'Futuristic anti-gravity racer through a neon city — beat your finish time.',
    tags: ['racing', 'webgl', 'time-trial', 'fast'],
    source: {
      kind: 'open-source',
      url: 'https://github.com/BKcore/HexGL',
      license: 'MIT',
      authors: ['Thibaut Despoulain (BKcore)'],
    },
    delivery: 'self-hosted',
    entry: '/games/hexgl/index.html',
    controls: 'direct-touch',
    keys: 'Arrows steer and throttle · A/D boost · touch steering built in',
    score: { unit: 's', higherIsBetter: false, max: 3_600, minRunMs: 30_000 },
    ram: 'heavy',
    popular: 5,
    thumb: '/thumbs/hexgl.webp',
    tint: 'sky',
  },
];

const byId = new Map(games.map((g) => [g.id, g]));
export const getGame = (id: string) => byId.get(id);
export const categoryLabel = (c: Category) => categories.find((x) => x.id === c)?.label ?? c;

export const popular = () =>
  games.filter((g) => g.popular != null).sort((a, b) => a.popular! - b.popular!);

export const recentlyAdded = () =>
  [...games].sort((a, b) => b.added.localeCompare(a.added)).slice(0, 12);

export const sameCategory = (g: Game, n = 4) =>
  games.filter((x) => x.category === g.category && x.id !== g.id).slice(0, n);
