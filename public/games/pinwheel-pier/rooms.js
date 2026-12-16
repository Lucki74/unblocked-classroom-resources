// Camera room scenes, drawn from primitives. Each scene reads the animatronic positions.
import { b, W, H, rect, ell, line, poly, text } from './gfx.js';
import { spr, drawSpr } from './sprites.js';

export const ROOM_NAMES = ['STAGE', 'CAFE', 'W.HALL', 'E.HALL', 'W.CORN', 'E.CORN', 'VENT'];
export const ROOM_TITLES = ['SHOW STAGE', 'FUNNEL CAFE', 'WEST HALL', 'EAST HALL', 'WEST CORNER', 'BOILER CORNER', 'VENT CRAWL'];
export const TUCK_ROOMS = [0, 1, 2, 4];
export const MOP_ROOMS = [0, 1, 3, 5];

function checker(y0, y1, c1, c2, sz = 16, shift = 0) {
  for (let y = y0, r = 0; y < y1; y += sz / 2, r++)
    for (let x = -sz + ((r % 2) * sz) / 1 + shift; x < W; x += sz * 2) rect(x, y, sz, sz / 2, c1);
  // base colour is drawn by caller as c2
}

function stage(S, T) {
  rect(0, 0, W, H, '#17121f');
  rect(0, 0, W, 118, '#4e1a28');
  for (let x = 0; x < W; x += 14) { rect(x, 0, 5, 118, '#6a2434'); rect(x + 9, 0, 2, 118, '#38101c'); }
  rect(0, 0, W, 14, '#2a0c14');
  text('PINWHEEL PIER', W / 2, 20, '#d9b75a', 2, 'c', '#1b0a10');
  rect(0, 118, W, 98, '#33293a'); rect(0, 118, W, 4, '#5a4a62');
  for (let x = 0; x < W; x += 24) rect(x, 126, 1, 90, '#2a2130');
  for (const px of [80, 192, 304]) {
    poly([px - 6, 0, px + 6, 0, px + 40, 190, px - 40, 190], '#ffe9a8', 0.1);
    ell(px, 176, 30, 7, '#1c1624'); rect(px - 30, 160, 60, 16, '#2a2234'); ell(px, 160, 30, 7, '#40344c');
  }
  // prop pinwheel on centre pedestal
  const a = T * 1.2;
  for (let k = 0; k < 4; k++) { const an = a + k * Math.PI / 2; poly([192, 130, 192 + Math.cos(an) * 22, 130 + Math.sin(an) * 22, 192 + Math.cos(an + 0.7) * 16, 130 + Math.sin(an + 0.7) * 16], ['#e2574c', '#f2d34a', '#4aa8d8', '#7ac56a'][k]); }
  rect(191, 130, 2, 32, '#8a7a5a');
  if (S.tuck.pos === 0) drawSpr(b, spr.tuck, 80, 162, 3);
  if (S.mop.pos === 0) drawSpr(b, spr.mop, 304, 162, 3);
}

function cafe(S, T) {
  rect(0, 0, W, H, '#2a2433'); rect(0, 0, W, 96, '#3a3248');
  for (let x = 6; x < W; x += 24) poly([x, 0, x + 18, 0, x + 9, 16], ['#e2574c', '#f2d34a', '#4aa8d8'][(x / 24) % 3 | 0]);
  rect(0, 28, W, 1, '#6a5e7a');
  rect(150, 34, 84, 30, '#1c1822'); rect(152, 36, 80, 26, '#2c3a2e'); text('MENU', 192, 40, '#d8d0b0', 1, 'c'); text('FUNNEL CAKE', 192, 50, '#d8d0b0', 1, 'c');
  rect(0, 96, W, 120, '#241f2c'); checker(100, H, '#322a3c', '#241f2c', 20);
  for (const tx of [60, 190, 320]) { ell(tx, 168, 34, 10, '#4a3a36'); rect(tx - 4, 168, 8, 28, '#3a2c2a'); ell(tx, 166, 30, 8, '#c8b8a0'); rect(tx - 10, 160, 4, 5, '#e2574c'); }
  if (S.tuck.pos === 1) drawSpr(b, spr.tuck, 118, 200, 3);
  if (S.mop.pos === 1) drawSpr(b, spr.mop, 262, 196, 3);
}

function hall(S, T, side) {
  rect(0, 0, W, H, '#10121a');
  const vx = 192, vy = 96;
  poly([0, 0, 120, 52, 120, 148, 0, 216], '#252838'); poly([W, 0, W - 120, 52, W - 120, 148, W, 216], '#252838');
  poly([0, 0, W, 0, W - 120, 52, 120, 52], '#1a1c28'); poly([0, H, W, H, W - 120, 148, 120, 148], '#2c2a38');
  rect(120, 52, 144, 96, '#0a0b10'); rect(168, 78, 48, 70, '#14161f'); rect(172, 82, 40, 66, '#0c0d13');
  for (let i = 0; i < 5; i++) { const y = 148 + i * i * 4 + 4; if (y < H) rect(0, y, W, 1, '#1d1c28'); }
  for (let i = 0; i < 3; i++) { const s = 1 - i * 0.3; rect(vx - 14 * s, 4 + i * 14, 28 * s, 3, i === 1 && ((T * 7) | 0) % 9 === 0 ? '#3a3c4c' : '#9ea0b4'); }
  if (side) { // east: arcade cabinets on the right wall
    for (let i = 0; i < 3; i++) { const x = W - 110 + i * 34; rect(x, 70 + i * 6, 22, 56 - i * 4, '#1a2a44'); rect(x + 3, 76 + i * 6, 16, 14, '#3a8ac8'); }
  } else { // west: prize shelves on the left wall
    for (let i = 0; i < 3; i++) { const x = 20 + i * 30; rect(x, 66 + i * 6, 24, 60 - i * 4, '#3a2a22'); rect(x + 2, 72 + i * 6, 20, 4, '#c8503c'); rect(x + 2, 86 + i * 6, 20, 4, '#e8c050'); }
  }
  const pos = side ? S.mop.pos : S.tuck.pos;
  if (pos === 2) drawSpr(b, side ? spr.mop : spr.tuck, vx, 150, side ? 2 : 2.4);
}

function corner(S, T, side) {
  rect(0, 0, W, H, '#161821');
  rect(0, 0, W, 130, '#232634'); rect(0, 130, W, 86, '#1b1a24');
  poly(side ? [W, 0, W - 150, 24, W - 150, 150, W, 216] : [0, 0, 150, 24, 150, 150, 0, 216], '#1a1d29');
  if (!side) {
    rect(220, 34, 56, 14, '#1f6a3a'); text('EXIT', 248, 38, '#9ff0b0', 1, 'c');
    for (let i = 0; i < 3; i++) { rect(200 + i * 52, 96 - (i % 2) * 14, 48, 48 + (i % 2) * 14, '#6a4e30'); rect(200 + i * 52, 96 - (i % 2) * 14, 48, 3, '#8a6a42'); line(200 + i * 52, 96 - (i % 2) * 14, 248 + i * 52, 144, '#4a3620'); }
    rect(300, 120, 22, 40, '#3a5a8a'); ell(311, 120, 11, 3, '#5a7aaa');
  } else {
    ell(120, 112, 44, 56, '#4a4f5a'); rect(76, 56, 88, 112, '#4a4f5a'); rect(80, 56, 80, 112, '#5a606c'); rect(84, 60, 6, 104, '#7a8090');
    for (let y = 70; y < 160; y += 22) rect(76, y, 88, 3, '#3a3e48');
    ell(150, 74, 9, 9, '#c8c8b0'); ell(150, 74, 7, 7, '#20241c'); line(150, 74, 150 + Math.cos(T) * 5, 74 + Math.sin(T) * 5, '#e2574c');
    line(164, 120, 300, 120, '#3a3e48'); line(164, 124, 300, 124, '#3a3e48'); rect(298, 40, 4, 84, '#3a3e48');
    for (let i = 0; i < 4; i++) { const sy = 50 - ((T * 18 + i * 22) % 60); rect(300 + (i % 2) * 4, 70 + sy, 3, 3, '#8a90a0'); }
  }
  const pos = side ? S.mop.pos : S.tuck.pos;
  if (pos === 3) drawSpr(b, side ? spr.mop : spr.tuck, side ? 236 : 130, 214, side ? 4.4 : 4.2, side);
}

function vent(S, T) {
  rect(0, 0, W, H, '#07080b');
  for (let i = 0; i < 7; i++) {
    const t = i / 7, m = 8 + t * 74;
    const x = m, y = m * 0.56, w = W - m * 2, h = H - m * 1.12;
    rect(x, y, w, 2, '#1d2028'); rect(x, y + h - 2, w, 2, '#1d2028'); rect(x, y, 2, h, '#1d2028'); rect(x + w - 2, y, 2, h, '#1d2028');
    if (i % 2 === 0) { rect(x + 2, y + 2, w - 4, 1, '#2a2e3a'); }
  }
  rect(W / 2 - 22, H / 2 - 12, 44, 24, '#020203');
  for (let x = 0; x < W; x += 24) rect(x, 0, 1, H, '#10131a');
  const p = S.wick.pos;
  if (p < 3) {
    const sc = [1.4, 3, 6.5][p], y = [120, 160, 232][p], fl = ((T * 6) | 0) & 1;
    if (p === 2) ell(W / 2, 100, 90, 70, 'rgba(255,160,60,0.10)');
    drawSpr(b, spr.wick[fl], W / 2, y, sc);
  } else text('EMPTY', W / 2, 40, '#505868', 2, 'c');
}

const SCENES = [stage, cafe, (S, T) => hall(S, T, 0), (S, T) => hall(S, T, 1), (S, T) => corner(S, T, 0), (S, T) => corner(S, T, 1), vent];
export function drawRoom(i, S, T) { SCENES[i](S, T); }
