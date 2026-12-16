// Runs after `astro build`. The Vercel adapter ignores vercel.json headers, so the per-file
// headers some Unity builds need are added to .vercel/output/config.json here, ahead of the
// filesystem handle. Add a line when a new game needs one.
import { readFileSync, writeFileSync } from 'node:fs';
import { proxyRules } from './assets.mjs';

const wasm = { 'Content-Type': 'application/wasm' };
const gz = { 'Content-Encoding': 'gzip' };

const HEADERS = {
  // Loader decompresses brotli itself, so the files are named .bin and only need the wasm type.
  '/games/ragdoll-archers/Build/d47cbbbcaabab6b66593391aec42e135.wasm.bin': wasm,
  // This loader expects the browser to decode, like the CrazyGames CDN does.
  '/games/escape-road/Build/escape-road-crazy-games-v25072401.data.gz': gz,
  '/games/escape-road/Build/escape-road-crazy-games-v25072401.framework.js.gz': gz,
  '/games/escape-road/Build/escape-road-crazy-games-v25072401.wasm.gz': { ...gz, ...wasm },
};

const file = new URL('../.vercel/output/config.json', import.meta.url);
const config = JSON.parse(readFileSync(file, 'utf8'));
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const routes = Object.entries(HEADERS).map(([path, headers]) => ({ src: `^${esc(path)}$`, headers, continue: true }));
const at = config.routes.findIndex((r) => r.handle === 'filesystem');
config.routes.splice(at, 0, ...routes);
// Files missing from the deploy fall through to the asset repos, proxied so they stay same-origin.
const proxies = proxyRules().map(([src, dest]) => ({ src, dest }));
config.routes.splice(at + routes.length + 1, 0, ...proxies);
writeFileSync(file, JSON.stringify(config, null, 2));
console.log(`vercel-headers: added ${routes.length} header routes and ${proxies.length} asset proxies`);
