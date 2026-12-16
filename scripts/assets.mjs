// Game files, art and thumbs live in GitHub Pages repos, not in this deploy. Vercel proxies
// /games, /art and /thumbs to them (scripts/vercel-headers.mjs) so games stay same-origin with
// the player. A Pages site caps near 1 GB, so the biggest games get their own repos.
export const PAGES = 'https://lucki74.github.io';
export const REPOS = {
  'ucr-assets-1': ['fnaf-ucn', 'fnaf4'],
  'ucr-assets-2': ['fnaf2', 'fnaf3', 'fnaf-world'],
};
// Everything else, new games included, goes to this one until it nears 900 MB.
export const DEFAULT_REPO = 'ucr-assets-3';

/** [regex source, destination] pairs, most specific first; $1 and $2 are the captures. */
export const proxyRules = () => [
  ...Object.entries(REPOS).map(([repo, ids]) => [`^/games/(${ids.join('|')})/(.*)$`, `${PAGES}/${repo}/games/$1/$2`]),
  ['^/(games|art|thumbs)/(.*)$', `${PAGES}/${DEFAULT_REPO}/$1/$2`],
];
