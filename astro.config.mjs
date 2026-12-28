// @ts-check
import { existsSync } from 'node:fs';
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';
import { proxyRules } from './scripts/assets.mjs';

// In dev, /games, /art and /thumbs come from the asset repos, as the Vercel routes do in production.
/** @type {[RegExp, string][]} */
const rules = proxyRules().map(([src, dest]) => [new RegExp(src), dest]);
/** @type {import('vite').Plugin} */
const assetProxy = {
  name: 'asset-proxy',
  configureServer(server) {
    server.middlewares.use(async (req, res, next) => {
      const path = (req.url ?? '').split('?')[0];
      const rule = rules.find(([re]) => re.test(path));
      if (!rule) return next();
      // A copy under public/ wins, so a game can be tested locally before it is pushed.
      if (existsSync(`public${path}`)) return next();
      const upstream = await fetch(path.replace(rule[0], rule[1]));
      res.statusCode = upstream.status;
      for (const h of ['content-type', 'cache-control']) {
        const v = upstream.headers.get(h);
        if (v) res.setHeader(h, v);
      }
      // Pre-gzipped Unity builds need the headers scripts/vercel-headers.mjs adds in production.
      if (path.endsWith('.gz')) {
        res.setHeader('content-encoding', 'gzip');
        if (path.endsWith('.wasm.gz')) res.setHeader('content-type', 'application/wasm');
        else if (path.endsWith('.js.gz')) res.setHeader('content-type', 'text/javascript');
        else res.setHeader('content-type', 'application/octet-stream');
      }
      res.end(Buffer.from(await upstream.arrayBuffer()));
    });
  },
};

// Static pages everywhere; only src/pages/api/* opt out of prerendering and run as functions.
export default defineConfig({
  output: 'static',
  adapter: vercel({
    webAnalytics: {
      enabled: true,
    },
  }),
  trailingSlash: 'ignore',
  prefetch: false,
  devToolbar: { enabled: false },
  vite: { plugins: [assetProxy] },
});
