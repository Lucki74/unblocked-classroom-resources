// Pixel sprites for the three animatronics, drawn from rectangles and pixel ellipses at native size.
// tools/gen-sprites.mjs can bake the same canvases to PNG for inspection.
import { R, E } from './gfx.js';

const mk = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return [c, c.getContext('2d')]; };
const K = '#0f1018';

// TUCK: tall heron puppet. Thin legs, bow tie, long dagger beak.
function tuck() {
  const [c, g] = mk(22, 46);
  const body = '#56668a', lite = '#7a8db5', cream = '#e6d9ba', dark = '#2a2f45', beak = '#e07a2e';
  // legs + feet
  R(g, 8, 32, 2, 12, dark); R(g, 13, 32, 2, 12, dark); R(g, 7, 36, 1, 3, dark); R(g, 15, 36, 1, 3, dark);
  R(g, 5, 43, 6, 2, dark); R(g, 12, 43, 6, 2, dark); R(g, 4, 44, 2, 1, dark); R(g, 17, 44, 2, 1, dark);
  // body
  E(g, 12, 26, 8, 9, K); E(g, 12, 26, 7, 8, body); E(g, 11, 28, 4, 6, cream); E(g, 15, 25, 3, 6, lite);
  for (let i = 0; i < 4; i++) R(g, 13 + i, 30 + i, 1, 1, K); // tail feather flick
  // neck
  R(g, 10, 9, 5, 16, K); R(g, 11, 9, 3, 16, body); R(g, 11, 12, 1, 8, lite);
  // bow tie
  R(g, 7, 22, 4, 4, '#b83030'); R(g, 14, 22, 4, 4, '#b83030'); R(g, 11, 23, 3, 2, K);
  // head
  E(g, 12, 7, 6, 6, K); E(g, 12, 7, 5, 5, body); E(g, 11, 5, 3, 2, lite);
  // crest
  R(g, 11, 0, 1, 3, K); R(g, 13, 0, 1, 3, K); R(g, 15, 2, 1, 2, K); R(g, 12, 1, 1, 2, lite);
  // beak (points left)
  R(g, 0, 7, 8, 3, K); R(g, 1, 8, 6, 1, beak); R(g, 2, 7, 5, 1, '#f09a4a'); R(g, 1, 9, 5, 1, '#9c5018');
  // eye
  R(g, 9, 4, 4, 4, K); R(g, 10, 5, 2, 2, '#f2d34a'); R(g, 10, 6, 1, 1, K);
  return c;
}

// MOP: wide octopus puppet with a too-big grin.
function mop() {
  const [c, g] = mk(34, 32);
  const t = '#3f8f86', tl = '#66b8ad', td = '#2a6660', mag = '#c0407a';
  // tentacles (wavy)
  for (let i = 0; i < 6; i++) {
    const x0 = 3 + i * 5;
    for (let y = 18; y < 31; y++) {
      const off = Math.round(Math.sin((y + i * 2) / 2.2) * 1.5);
      R(g, x0 + off - 1, y, 5, 1, K); R(g, x0 + off, y, 3, 1, i % 2 ? td : t);
    }
    R(g, x0 + Math.round(Math.sin((30 + i * 2) / 2.2) * 1.5), 30, 3, 1, mag);
  }
  // dome
  E(g, 17, 12, 15, 12, K); E(g, 17, 12, 14, 11, t); E(g, 13, 7, 8, 5, tl);
  for (const [x, y] of [[7, 14], [26, 15], [24, 5], [10, 19], [29, 11], [18, 3]]) R(g, x, y, 2, 2, mag);
  // eyes
  E(g, 11, 11, 4, 4, K); E(g, 23, 11, 4, 4, K); E(g, 11, 11, 3, 3, '#f0ecdd'); E(g, 23, 11, 3, 3, '#f0ecdd');
  R(g, 12, 11, 2, 2, K); R(g, 22, 11, 2, 2, K);
  // grin
  E(g, 17, 19, 9, 3, K);
  for (let x = 9; x <= 25; x += 2) R(g, x, 17, 1, 2, '#f0ecdd');
  for (let x = 10; x <= 24; x += 2) R(g, x, 20, 1, 1, '#f0ecdd');
  return c;
}

// WICK: a tiny candle puppet. Two frames for the flame.
function wick(f) {
  const [c, g] = mk(14, 30);
  const wax = '#e6dcae', waxd = '#b8a96c';
  // spindly legs and arms
  R(g, 4, 25, 1, 5, K); R(g, 9, 25, 1, 5, K); R(g, 2, 29, 3, 1, K); R(g, 9, 29, 3, 1, K);
  R(g, 1, 14, 2, 1, K); R(g, 0, 15, 1, 6, K); R(g, 11, 14, 2, 1, K); R(g, 13, 15, 1, 6, K);
  // wax body with drips
  R(g, 3, 11, 8, 15, K); R(g, 4, 11, 6, 14, wax); R(g, 4, 11, 1, 14, '#f5efd0'); R(g, 9, 11, 1, 14, waxd);
  R(g, 4, 23, 1, 3, waxd); R(g, 7, 22, 1, 2, waxd);
  // face
  R(g, 5, 15, 1, 3, K); R(g, 8, 15, 1, 3, K); R(g, 5, 15, 1, 1, '#ff7a3a'); R(g, 8, 15, 1, 1, '#ff7a3a');
  R(g, 5, 20, 4, 1, K); R(g, 6, 21, 2, 1, K);
  // wick + flame
  R(g, 6, 9, 2, 3, K);
  const sway = f ? 1 : 0;
  E(g, 7 + sway, 5, 3, 5, '#d4571e'); E(g, 7 + sway, 6, 2, 4, '#ffb23a'); E(g, 7 + sway, 7, 1, 2, '#fff1a0');
  R(g, 6 + sway * 2, 0, 1, 2, '#ffb23a');
  return c;
}

export const spr = { tuck: tuck(), mop: mop(), wick: [wick(0), wick(1)] };
// Draw a sprite with its feet on (x,y), scaled by integer-ish s, optionally flipped.
export function drawSpr(b, cv, x, y, s, flip = false, alpha = 1) {
  const w = cv.width * s, h = cv.height * s;
  b.globalAlpha = alpha;
  if (flip) { b.save(); b.translate(Math.round(x + w / 2), 0); b.scale(-1, 1); b.drawImage(cv, 0, 0, cv.width, cv.height, Math.round(-w / 2), Math.round(y - h), w, h); b.restore(); }
  else b.drawImage(cv, 0, 0, cv.width, cv.height, Math.round(x - w / 2), Math.round(y - h), w, h);
  b.globalAlpha = 1;
}
