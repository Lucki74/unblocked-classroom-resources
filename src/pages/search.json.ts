import type { APIRoute } from 'astro';
import { byTitle, categoryLabel, CONTROLS } from '../lib/catalog';
import type { Entry } from '../lib/search';

// Built once at build time; the search box fetches it the first time it gets focus.
export const GET: APIRoute = () => {
  const index: Entry[] = byTitle().map((g) => ({
    id: g.id, title: g.title, category: g.category, cat: categoryLabel(g.category), controls: CONTROLS[g.controls], tags: g.tags,
  }));
  return new Response(JSON.stringify(index), { headers: { 'Content-Type': 'application/json' } });
};
