// Baked office background (640x216 world) plus a few dynamic helpers.
import { R, E } from './gfx.js';

export const OW = 640;
// doorway openings in world coords
export const DOOR_L = { x: 24, y: 38, w: 64, h: 118 };
export const DOOR_R = { x: 552, y: 38, w: 64, h: 118 };
export const PANEL_L = 96, PANEL_R = 516;
export const CLOCK = { x: 322, y: 56, r: 14 };
export const VENT = { x: 300, y: 12, w: 44, h: 18 };
export const FAN = { x: 244, y: 126 };

export const officeBG = document.createElement('canvas');
officeBG.width = OW; officeBG.height = 216;
(function bake() {
  const c = officeBG.getContext('2d');
  // wall
  R(c, 0, 0, OW, 216, '#26243a');
  R(c, 0, 0, OW, 150, '#2f2d46');
  for (let x = 0; x < OW; x += 32) R(c, x, 0, 2, 150, '#2a2840');
  R(c, 0, 118, OW, 32, '#3b3046'); R(c, 0, 118, OW, 3, '#55435f'); R(c, 0, 146, OW, 4, '#1c1a28');
  // ceiling beam
  R(c, 0, 0, OW, 8, '#1a1826'); for (let x = 40; x < OW; x += 120) R(c, x, 8, 6, 4, '#1a1826');
  // floor
  R(c, 0, 150, OW, 66, '#1c1a26');
  for (let y = 154; y < 216; y += 10) R(c, 0, y, OW, 1, '#252233');
  for (let x = 0; x < OW; x += 40) R(c, x, 150, 1, 66, '#201e2c');
  // doorways: frame + black opening
  for (const d of [DOOR_L, DOOR_R]) {
    R(c, d.x - 5, d.y - 5, d.w + 10, d.h + 10, '#4a3a32'); R(c, d.x - 5, d.y - 5, d.w + 10, 2, '#6a5448');
    R(c, d.x - 2, d.y - 2, d.w + 4, d.h + 4, '#17141c'); R(c, d.x, d.y, d.w, d.h, '#02020a');
    R(c, d.x - 8, d.y + d.h + 5, d.w + 16, 4, '#2a2230');
  }
  // button panels
  for (const px of [PANEL_L, PANEL_R]) {
    R(c, px - 2, 54, 34, 88, '#101218'); R(c, px, 56, 30, 84, '#2a2e3a'); R(c, px, 56, 30, 2, '#3c4252');
    for (const [sx, sy] of [[px + 2, 58], [px + 26, 58], [px + 2, 136], [px + 26, 136]]) R(c, sx, sy, 2, 2, '#6a7084');
  }
  // poster: pier at sunset with a pinwheel
  R(c, 150, 40, 40, 56, '#e8d8b0'); R(c, 152, 42, 36, 52, '#3a6aa0'); R(c, 152, 42, 36, 18, '#f0a050'); R(c, 152, 60, 36, 3, '#d8703a');
  E(c, 170, 56, 7, 7, '#ffd870'); R(c, 152, 66, 36, 28, '#1d3a5c'); R(c, 152, 76, 36, 3, '#2a5080');
  R(c, 158, 70, 24, 3, '#2a1f1a'); for (let x = 160; x < 182; x += 5) R(c, x, 73, 1, 8, '#2a1f1a');
  for (const [dx, dy, col] of [[0, -4, '#e2574c'], [4, 0, '#f2d34a'], [0, 4, '#4aa8d8'], [-4, 0, '#7ac56a']]) R(c, 170 + dx, 62 + dy, 4, 4, col);
  // corkboard
  R(c, 232, 44, 52, 38, '#4a3220'); R(c, 234, 46, 48, 34, '#9a7048');
  R(c, 238, 50, 14, 12, '#e8e0c0'); R(c, 256, 52, 12, 14, '#f0d878'); R(c, 270, 50, 10, 10, '#e8e0c0'); R(c, 244, 66, 16, 10, '#c8d8e8');
  for (const [x, y] of [[244, 51], [261, 53], [275, 51], [251, 67]]) R(c, x, y, 2, 2, '#c0392b');
  // clock face
  E(c, CLOCK.x, CLOCK.y, CLOCK.r + 2, CLOCK.r + 2, '#15131c'); E(c, CLOCK.x, CLOCK.y, CLOCK.r, CLOCK.r, '#e8e0c8');
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; R(c, CLOCK.x + Math.cos(a) * 11, CLOCK.y + Math.sin(a) * 11, 1, 1, '#2a2430'); }
  // vent grille
  R(c, VENT.x - 2, VENT.y - 2, VENT.w + 4, VENT.h + 4, '#14131c'); R(c, VENT.x, VENT.y, VENT.w, VENT.h, '#040408');
  for (let x = VENT.x + 3; x < VENT.x + VENT.w; x += 5) R(c, x, VENT.y, 2, VENT.h, '#5a5e72');
  R(c, VENT.x, VENT.y + 8, VENT.w, 2, '#5a5e72');
  // shelf with plush (right side of wall)
  R(c, 410, 70, 90, 5, '#4a3a2e'); R(c, 420, 74, 4, 8, '#3a2c22'); R(c, 486, 74, 4, 8, '#3a2c22');
  E(c, 438, 62, 8, 8, '#7a8db5'); R(c, 432, 52, 2, 4, '#7a8db5'); R(c, 442, 52, 2, 4, '#7a8db5'); R(c, 435, 60, 2, 2, '#0f1018'); R(c, 441, 60, 2, 2, '#0f1018');
  R(c, 462, 58, 14, 12, '#c0407a'); R(c, 465, 62, 3, 3, '#f0ecdd'); R(c, 471, 62, 3, 3, '#f0ecdd');
  // desk
  R(c, 176, 150, 288, 8, '#7a5638'); R(c, 176, 150, 288, 2, '#9a7048'); R(c, 180, 158, 280, 58, '#3a2a22');
  R(c, 196, 168, 64, 40, '#2e211b'); R(c, 380, 168, 64, 40, '#2e211b'); R(c, 224, 186, 8, 3, '#8a7a5a'); R(c, 408, 186, 8, 3, '#8a7a5a');
  R(c, 266, 160, 108, 56, '#322420');
  // tablet (closed, leaning)
  R(c, 296, 124, 56, 28, '#15161c'); R(c, 298, 126, 52, 24, '#1e3a30'); R(c, 298, 126, 52, 2, '#2f5a48');
  R(c, 306, 134, 10, 2, '#4a8a6a'); R(c, 306, 139, 22, 2, '#3a6a52'); R(c, 330, 132, 10, 8, '#2a5a44');
  // fan base + cage
  R(c, FAN.x - 5, FAN.y + 14, 10, 10, '#3a3e4c'); R(c, FAN.x - 9, FAN.y + 22, 18, 3, '#2a2d38');
  // mug + papers + phone
  R(c, 410, 138, 10, 12, '#d8d0b8'); R(c, 411, 139, 8, 3, '#6a3a22'); R(c, 420, 141, 3, 6, '#d8d0b8');
  R(c, 372, 144, 22, 6, '#e8e0c8'); R(c, 374, 142, 20, 3, '#d8d0b8'); R(c, 440, 142, 18, 8, '#1a1c24'); R(c, 442, 140, 14, 3, '#2a2d38');
  // wires on the floor
  R(c, 120, 200, 56, 2, '#14121a'); R(c, 464, 204, 48, 2, '#14121a');
})();
