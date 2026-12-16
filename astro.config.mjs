// @ts-check
import { defineConfig } from 'astro/config';
import vercel from '@astrojs/vercel';

// Static pages everywhere; only src/pages/api/* opt out of prerendering and run as functions.
export default defineConfig({
  output: 'static',
  adapter: vercel(),
  trailingSlash: 'ignore',
  prefetch: false,
  devToolbar: { enabled: false },
});
