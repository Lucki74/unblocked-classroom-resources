// Low-res buffer, pixel helpers and a hand-made 5x5 bitmap font. Everything is drawn at 384x216
// and scaled up with nearest-neighbour, so all art stays crisp pixels.
export const W = 384, H = 216;
export const buf = document.createElement('canvas');
buf.width = W; buf.height = H;
export const b = buf.getContext('2d', { alpha: false });
b.imageSmoothingEnabled = false;

export const R = (c, x, y, w, h, col) => { c.fillStyle = col; c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); };
export const E = (c, cx, cy, rx, ry, col) => {
  c.fillStyle = col;
  for (let y = -ry; y <= ry; y++) {
    const half = Math.round(rx * Math.sqrt(1 - (y * y) / (ry * ry + 0.0001)));
    c.fillRect(Math.round(cx - half), Math.round(cy + y), half * 2 + 1, 1);
  }
};
export const rect = (x, y, w, h, col) => R(b, x, y, w, h, col);
export const ell = (cx, cy, rx, ry, col) => E(b, cx, cy, rx, ry, col);
export function line(x0, y0, x1, y1, col) {
  x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
  b.fillStyle = col;
  const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
  let err = dx + dy;
  for (let n = 0; n < 600; n++) {
    b.fillRect(x0, y0, 1, 1);
    if (x0 === x1 && y0 === y1) break;
    const e2 = 2 * err;
    if (e2 >= dy) { err += dy; x0 += sx; }
    if (e2 <= dx) { err += dx; y0 += sy; }
  }
}
export function poly(pts, col, alpha = 1) {
  b.globalAlpha = alpha; b.fillStyle = col; b.beginPath();
  b.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) b.lineTo(pts[i], pts[i + 1]);
  b.closePath(); b.fill(); b.globalAlpha = 1;
}

const GLYPHS = {
  A: '.###./#...#/#####/#...#/#...#', B: '####./#...#/####./#...#/####.', C: '.####/#..../#..../#..../.####',
  D: '####./#...#/#...#/#...#/####.', E: '#####/#..../###../#..../#####', F: '#####/#..../###../#..../#....',
  G: '.####/#..../#..##/#...#/.###.', H: '#...#/#...#/#####/#...#/#...#', I: '#####/..#../..#../..#../#####',
  J: '..###/...#./...#./#..#./.##..', K: '#...#/#..#./###../#..#./#...#', L: '#..../#..../#..../#..../#####',
  M: '#...#/##.##/#.#.#/#...#/#...#', N: '#...#/##..#/#.#.#/#..##/#...#', O: '.###./#...#/#...#/#...#/.###.',
  P: '####./#...#/####./#..../#....', Q: '.###./#...#/#.#.#/#..#./.##.#', R: '####./#...#/####./#..#./#...#',
  S: '.####/#..../.###./....#/####.', T: '#####/..#../..#../..#../..#..', U: '#...#/#...#/#...#/#...#/.###.',
  V: '#...#/#...#/#...#/.#.#./..#..', W: '#...#/#...#/#.#.#/##.##/#...#', X: '#...#/.#.#./..#../.#.#./#...#',
  Y: '#...#/.#.#./..#../..#../..#..', Z: '#####/...#./..#../.#.../#####',
  0: '.###./#..##/#.#.#/##..#/.###.', 1: '..#../.##../..#../..#../.###.', 2: '.###./#...#/..##./.#.../#####',
  3: '####./....#/.###./....#/####.', 4: '#..#./#..#./#####/...#./...#.', 5: '#####/#..../####./....#/####.',
  6: '.###./#..../####./#...#/.###.', 7: '#####/....#/...#./..#../..#..', 8: '.###./#...#/.###./#...#/.###.',
  9: '.###./#...#/.####/....#/.###.',
  ':': '...../..#../...../..#../.....', '.': '...../...../...../...../..#..', '%': '##..#/##.#./..#../.#.##/#..##',
  '-': '...../...../.###./...../.....', '!': '..#../..#../..#../...../..#..', '?': '.###./#...#/..##./...../..#..',
  '/': '....#/...#./..#../.#.../#....', '+': '...../..#../.###./..#../...../', "'": '..#../..#../...../...../.....',
  '<': '...#./..#../.#.../..#../...#.', '>': '.#.../..#../...#./..#../.#...', ',': '...../...../...../..#../.#...',
  ' ': '...../...../...../...../.....',
};
const KEYS = Object.keys(GLYPHS);
const atlases = {};
function atlas(col) {
  if (atlases[col]) return atlases[col];
  const c = document.createElement('canvas'); c.width = KEYS.length * 6; c.height = 5;
  const g = c.getContext('2d'); g.fillStyle = col;
  KEYS.forEach((k, i) => GLYPHS[k].split('/').forEach((row, y) => { for (let x = 0; x < 5; x++) if (row[x] === '#') g.fillRect(i * 6 + x, y, 1, 1); }));
  return (atlases[col] = c);
}
const idx = {}; KEYS.forEach((k, i) => (idx[k] = i));
export const textW = (s, sc = 1) => s.length * 6 * sc - sc;
export function text(s, x, y, col = '#fff', sc = 1, align = 'l', shadow = null) {
  s = String(s).toUpperCase();
  if (align === 'c') x -= textW(s, sc) / 2; else if (align === 'r') x -= textW(s, sc);
  x = Math.round(x); y = Math.round(y);
  if (shadow) text(s, x + sc, y + sc, shadow, sc);
  const a = atlas(col);
  for (let i = 0; i < s.length; i++) {
    const g = idx[s[i]];
    if (g === undefined || s[i] === ' ') continue;
    b.drawImage(a, g * 6, 0, 5, 5, x + i * 6 * sc, y, 5 * sc, 5 * sc);
  }
}

// Pre-baked noise frames for camera static (no per-frame allocation).
export const noise = [];
for (let n = 0; n < 6; n++) {
  const c = document.createElement('canvas'); c.width = 96; c.height = 54;
  const g = c.getContext('2d'); const im = g.createImageData(96, 54);
  for (let i = 0; i < im.data.length; i += 4) { const v = Math.random() * 255 | 0; im.data[i] = v; im.data[i + 1] = v; im.data[i + 2] = v; im.data[i + 3] = 255; }
  g.putImageData(im, 0, 0); noise.push(c);
}
export const scan = document.createElement('canvas'); scan.width = W; scan.height = H;
{ const g = scan.getContext('2d'); g.fillStyle = 'rgba(0,0,0,0.22)'; for (let y = 0; y < H; y += 2) g.fillRect(0, y, W, 1); }
export const vignette = document.createElement('canvas'); vignette.width = W; vignette.height = H;
{ const g = vignette.getContext('2d'); const gr = g.createRadialGradient(W / 2, H / 2, 70, W / 2, H / 2, 260);
  gr.addColorStop(0, 'rgba(0,0,0,0)'); gr.addColorStop(1, 'rgba(0,0,8,0.78)'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }

// Seedable PRNG so tests can pin the night.
let seed = (Math.random() * 2 ** 32) >>> 0;
export const setSeed = (s) => { seed = s >>> 0; };
export const rnd = () => { seed |= 0; seed = (seed + 0x6d2b79f5) | 0; let t = Math.imul(seed ^ (seed >>> 15), 1 | seed); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
