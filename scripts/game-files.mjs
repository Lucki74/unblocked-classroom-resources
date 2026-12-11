// Writes public/games/<id>/files.json: every file a game needs, so it can be saved for offline play.
import { readdirSync, statSync, writeFileSync } from 'node:fs';
import { join, relative } from 'node:path';

const root = 'public/games';
const skip = /(^|\/)(files\.json|SOURCE\.md|LICENSE.*|README.*|\.[^/]*)$/;

function walk(dir) {
  return readdirSync(dir).flatMap((n) => {
    const p = join(dir, n);
    return statSync(p).isDirectory() ? walk(p) : [p];
  });
}

for (const id of readdirSync(root)) {
  const dir = join(root, id);
  if (!statSync(dir).isDirectory()) continue;
  const files = walk(dir)
    .map((p) => relative(dir, p).split('\\').join('/'))
    .filter((p) => !skip.test(p))
    .sort();
  const bytes = files.reduce((n, f) => n + statSync(join(dir, f)).size, 0);
  const out = { files: files.map((f) => `/games/${id}/${f}`), bytes };
  writeFileSync(join(dir, 'files.json'), JSON.stringify(out) + '\n');
  console.log(`${id}: ${files.length} files, ${(bytes / 1024).toFixed(0)} KB`);
}
