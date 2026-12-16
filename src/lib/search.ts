export type Entry = { id: string; title: string; category: string; cat: string; controls: string; tags: string[] };

/** Ranks exact title, then title prefix, then title substring, then tag, then category. */
export function search<T extends Pick<Entry, 'title' | 'tags' | 'category' | 'cat'>>(list: T[], query: string): T[] {
  const q = query.trim().toLowerCase();
  if (!q) return list;
  const rank = (g: T) => {
    const t = g.title.toLowerCase();
    if (t === q) return 0;
    if (t.startsWith(q)) return 1;
    if (t.includes(q)) return 2;
    if (g.tags.some((tag) => tag.toLowerCase().startsWith(q))) return 3;
    if (g.category.startsWith(q) || g.cat.toLowerCase().startsWith(q)) return 4;
    return -1;
  };
  return list
    .map((g) => [rank(g), g] as const)
    .filter(([r]) => r >= 0)
    .sort((a, b) => a[0] - b[0] || a[1].title.localeCompare(b[1].title))
    .map(([, g]) => g);
}
