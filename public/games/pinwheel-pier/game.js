// Pinwheel Pier: Night Shift. Original night-watch horror, vanilla JS + Canvas 2D.
import { W, H, buf, b, rect, ell, line, poly, text, noise, scan, vignette, rnd, setSeed } from './gfx.js';
import { spr, drawSpr } from './sprites.js';
import * as A from './audio.js';
import { drawRoom, ROOM_NAMES, ROOM_TITLES, TUCK_ROOMS, MOP_ROOMS } from './rooms.js';
import { officeBG, OW, DOOR_L, DOOR_R, PANEL_L, PANEL_R, CLOCK, VENT, FAN } from './office.js';

const NIGHT_LEN = 330;                     // real seconds from 12 AM to 6 AM
const AI = [[2, 1, 0], [4, 3, 1], [6, 5, 3], [9, 8, 5], [13, 12, 9]]; // tuck, mop, wick (0..20)
const DOOR_WAIT = [4.8, 4.2, 3.6, 3.1, 2.6];
const WICK_WAIT = [7, 6.5, 6, 5.5, 5];
const TUCK_INT = 5.2, MOP_INT = 4.6, WICK_INT = 3.8;
const HOURS = ['12 AM', '1 AM', '2 AM', '3 AM', '4 AM', '5 AM', '6 AM'];
const PAN_MAX = OW - W;
const KEY = 'pinwheel-pier:v1';
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);

// ---------- save ----------
let save = { unlocked: 1, done: {}, sound: true, lowFlash: false };
try { const s = JSON.parse(localStorage.getItem(KEY)); if (s && typeof s === 'object') save = Object.assign(save, s); } catch (e) {}
const persist = () => { try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) {} };
A.setEnabled(save.sound);

// ---------- canvas ----------
const cv = document.getElementById('c'), dctx = cv.getContext('2d', { alpha: false });
let dpr = 1, sc = 1, ox = 0, oy = 0;
function resize() {
  dpr = Math.min(window.devicePixelRatio || 1, 2);
  const cw = window.innerWidth, ch = window.innerHeight;
  cv.style.width = cw + 'px'; cv.style.height = ch + 'px';
  cv.width = Math.round(cw * dpr); cv.height = Math.round(ch * dpr);
  sc = Math.min(cv.width / W, cv.height / H);
  ox = (cv.width - W * sc) / 2; oy = (cv.height - H * sc) / 2;
  dctx.imageSmoothingEnabled = false;
}
window.addEventListener('resize', resize); resize();
function present() {
  dctx.fillStyle = '#000'; dctx.fillRect(0, 0, cv.width, cv.height);
  dctx.imageSmoothingEnabled = false;
  dctx.drawImage(buf, ox, oy, W * sc, H * sc);
}

// ---------- state ----------
let mode = 'title', prevMode = 'play', T = 0, modeT = 0, G = null, nightSel = 1, timeScale = 1;
let introT = 0, winT = 0;
const keys = Object.create(null);

function newNight(n) {
  G = {
    night: n, t: 0, power: 100, camUp: false, camT: 0, cam: 0, camSw: 0, glitch: 0,
    dL: { c: false, t: 0 }, dR: { c: false, t: 0 }, lL: false, lR: false, pan: (PAN_MAX / 2) | 0,
    tuck: { pos: 0, mt: 3 + rnd() * 3, dt: 0 }, mop: { pos: 0, mt: 4 + rnd() * 3, dt: 0 },
    wick: { pos: 0, mt: 5 + rnd() * 2, wt: 0, dw: 0, ck: 0 },
    out: null, jump: null, ai: AI[n - 1],
  };
  lastFan = null; lastBuzz = null;
}
const usage = () => (G.dL.c ? 1 : 0) + (G.dR.c ? 1 : 0) + (G.lL ? 1 : 0) + (G.lR ? 1 : 0) + (G.camUp ? 1 : 0);
const drainRate = () => (G.out ? 0 : 0.1 + 0.075 * usage() + (G.night - 1) * 0.006);

// ---------- actions ----------
function toggleDoor(side) {
  if (!G || G.out || mode !== 'play') return;
  const d = side === 'L' ? G.dL : G.dR; d.c = !d.c; A.thunk();
}
function toggleLight(side) {
  if (!G || G.out || mode !== 'play') return;
  const on = side === 'L' ? (G.lL = !G.lL) : (G.lR = !G.lR);
  A.click(); syncBuzz();
  if (!on) return;
  const a = side === 'L' ? G.tuck : G.mop;
  if (a.pos === 4) A.sting(0.25);
  if (G.wick.pos === 3) { G.wick.pos = 1; G.wick.mt = WICK_INT; A.zap(); }
}
function toggleCam() {
  if (!G || G.out || mode !== 'play') return;
  G.camUp = !G.camUp;
  if (G.camUp) { A.camUp(); G.camSw = 0.3; } else A.camDown();
}
function setCam(i) {
  if (!G || !G.camUp || i === G.cam) return;
  G.cam = i; G.camSw = 0.35; A.staticBurst();
}
let lastBuzz = null, lastFan = null;
function syncBuzz() { const v = !!(G && (G.lL || G.lR) && !G.out && mode === 'play'); if (v !== lastBuzz) { lastBuzz = v; A.buzz(v); } }
function syncFan() { const v = mode === 'play' && G && !G.out ? (G.camUp ? 2 : 1) : 0; if (v !== lastFan) { lastFan = v; A.fan(v > 0, v === 2); } }
function silence() { A.buzz(false); A.fan(false); lastBuzz = null; lastFan = null; }

function startNight(n) { A.init(); newNight(n); mode = 'intro'; introT = 0; modeT = 0; A.musicReset(); }
function startJump(who) {
  if (mode !== 'play') return;
  mode = 'jump'; G.jump = { who, t: 0 }; G.camUp = false;
  A.scream(); silence();
}
function win() {
  mode = 'win'; winT = 0;
  save.unlocked = Math.max(save.unlocked, Math.min(5, G.night + 1)); save.done[G.night] = true; persist();
  A.chime(); silence();
}
function toMenu(m) { mode = m; modeT = 0; silence(); }
function pause() { if (mode === 'play') { prevMode = 'play'; mode = 'pause'; silence(); } }

// ---------- simulation ----------
function startOut() {
  G.out = { t: 0, stage: 0, jumpAt: 11 + rnd() * 4 };
  G.lL = G.lR = false; G.dL.c = G.dR.c = false; G.camUp = false;
  A.powerDown(); A.musicReset(); syncBuzz();
}
function stepOut(dt) {
  const o = G.out; o.t += dt;
  if (o.t > 3.5) { o.stage = Math.max(o.stage, 1); A.musicBox(dt, o.t - 3.5); }
  if (o.t > o.jumpAt - 2) o.stage = 2;
  if (o.t >= o.jumpAt) startJump('tuck');
}
function walkerStep(a, ai, interval, side, who, dt) {
  const path = who === 'tuck' ? TUCK_ROOMS : MOP_ROOMS;
  if (a.pos < 4) {
    a.mt -= dt;
    if (a.mt > 0) return;
    a.mt = interval * (0.8 + rnd() * 0.4);
    if (rnd() * 20 >= ai) return;
    const from = path[a.pos]; a.pos++;
    if (a.pos === 4) { a.dt = DOOR_WAIT[G.night - 1] * (0.85 + rnd() * 0.3); A.step(side, 0.4); A.sting(0.12); }
    else A.step(side, a.pos === 3 ? 0.22 : 0.12);
    if (G.camUp && (G.cam === from || G.cam === path[a.pos])) { G.glitch = save.lowFlash ? 0.15 : 0.4; A.staticBurst(0.25); }
  } else {
    a.dt -= dt;
    if (a.dt > 0) return;
    const d = side === 'L' ? G.dL : G.dR;
    if (d.c && d.t > 0.35) {
      a.pos = 2; a.mt = interval;
      if (who === 'mop') { A.bang(side); G.power = Math.max(0.5, G.power - 1.5); } else A.step(side, 0.25);
    } else startJump(who);
  }
}
function wickStep(dt) {
  const w = G.wick, ai = G.ai[2];
  const watching = G.camUp && G.camT > 0.8 && G.cam === 6;
  if (w.pos < 3) {
    w.mt -= dt;
    if (w.mt > 0) return;
    w.mt = WICK_INT * (0.8 + rnd() * 0.4);
    if (watching || rnd() * 20 >= ai) return;
    if (w.pos === 2) {
      if (G.camUp || ++w.dw >= 3) { w.pos = 3; w.wt = WICK_WAIT[G.night - 1]; w.ck = 0.5; w.dw = 0; if (G.camUp) { G.glitch = 0.3; A.staticBurst(0.2); } }
    } else w.pos++;
  } else if (!G.camUp) {
    w.wt -= dt; w.ck -= dt;
    if (w.ck <= 0) { A.crackle(); w.ck = 0.9; }
    if (w.wt <= 0) startJump('wick');
  }
}
function step(dt) {
  const g = G;
  g.t += dt;
  if (g.t >= NIGHT_LEN) { win(); return; }
  g.dL.t = clamp(g.dL.t + (g.dL.c ? 1 : -1) * dt * 4, 0, 1);
  g.dR.t = clamp(g.dR.t + (g.dR.c ? 1 : -1) * dt * 4, 0, 1);
  g.camT = clamp(g.camT + (g.camUp ? 1 : -1) * dt * 5, 0, 1);
  g.glitch = Math.max(0, g.glitch - dt); g.camSw = Math.max(0, g.camSw - dt);
  if (g.out) { stepOut(dt); return; }
  g.power -= drainRate() * dt;
  if (g.power <= 0) { g.power = 0; startOut(); return; }
  walkerStep(g.tuck, g.ai[0], TUCK_INT, 'L', 'tuck', dt);
  if (mode !== 'play') return;
  walkerStep(g.mop, g.ai[1], MOP_INT, 'R', 'mop', dt);
  if (mode !== 'play') return;
  wickStep(dt);
}
function simulate(real) {
  let dt = real * timeScale;
  while (dt > 0 && mode === 'play') { const s = Math.min(dt, 0.05); step(s); dt -= s; }
}

// ---------- UI primitives ----------
const hits = []; let hn = 0, offX = 0, holdId = null;
function hit(id, x, y, w, h) {
  const o = hits[hn] || (hits[hn] = { id: '', x: 0, y: 0, w: 0, h: 0 });
  o.id = id; o.x = x - offX; o.y = y; o.w = w; o.h = h; hn++;
}
function btn(id, x, y, w, h, label, o = {}) {
  const dis = o.disabled;
  const fill = dis ? '#1a1b22' : o.fill || '#2c3350', edge = o.edge || (dis ? '#2a2c36' : '#8a94c0');
  rect(x, y, w, h, '#05060a'); rect(x + 1, y + 1, w - 2, h - 2, edge); rect(x + 2, y + 2, w - 4, h - 4, fill);
  if (!dis) rect(x + 2, y + 2, w - 4, 2, 'rgba(255,255,255,0.14)');
  const s2 = o.scale || 1;
  if (label) text(label, x + w / 2, y + (h - 5 * s2) / 2, dis ? '#4a4d5c' : o.color || '#f0eadc', s2, 'c');
  if (!dis) hit(id, x, y, w, h);
}
const shadowText = (s, x, y, col, s2 = 1, al = 'l') => text(s, x, y, col, s2, al, '#05060a');

// ---------- rendering: title / menus ----------
const stars = []; for (let i = 0; i < 46; i++) stars.push([(i * 97 + 13) % W, (i * 53 + 7) % 110, i % 5]);
function drawPier(t) {
  for (let i = 0; i < 9; i++) rect(0, i * 14, W, 15, ['#0a0820', '#0e0c2a', '#14103a', '#1c1646', '#2a1c52', '#3f2660', '#5a3070', '#7a3c78', '#a04c78'][i]);
  for (const s of stars) if ((((t * 2 + s[2]) | 0) % 5) !== 0) rect(s[0], s[1], 1, 1, '#e8e4ff');
  ell(318, 36, 14, 14, '#f4ecc8'); ell(322, 33, 12, 12, '#0e0c2a');
  rect(0, 122, W, 94, '#0d1230');
  for (let i = 0; i < 12; i++) { const y = 124 + i * 7, o2 = Math.sin(t * 1.2 + i) * 5; for (let x = -10; x < W; x += 28) rect(x + o2 + (i % 2) * 14, y, 12, 1, i < 4 ? '#2a3a7a' : '#1a2252'); }
  const cx = 262, cy = 82, r = 58, a0 = t * 0.18;
  rect(cx - 2, cy, 4, 76, '#14122a'); poly([cx - 26, 126, cx, cy, cx + 26, 126], '#14122a');
  for (let k = 0; k < 10; k++) {
    const a = a0 + k * Math.PI / 5, x = cx + Math.cos(a) * r, y = cy + Math.sin(a) * r;
    line(cx, cy, x, y, '#2a2650'); rect(x - 3, y - 2, 7, 6, ['#e2574c', '#f2d34a', '#4aa8d8', '#7ac56a', '#c0407a'][k % 5]);
  }
  for (let k = 0; k < 30; k++) { const a = k * Math.PI / 15 + a0; rect(cx + Math.cos(a) * r, cy + Math.sin(a) * r, 1, 1, '#3a3668'); }
  ell(cx, cy, 5, 5, '#3a3668'); ell(cx, cy, 2, 2, '#f2d34a');
  rect(0, 126, W, 6, '#3a2a30'); rect(0, 132, W, 30, '#241a22'); for (let x = 0; x < W; x += 12) rect(x, 132, 1, 30, '#160f16');
  for (const lx of [40, 130, 330]) { rect(lx, 98, 2, 30, '#14122a'); ell(lx + 1, 96, 5, 5, ((t * 9 + lx) | 0) % 41 === 0 ? '#6a5a30' : '#ffe9a8'); poly([lx - 10, 128, lx + 12, 128, lx + 1, 100], '#ffe9a8', 0.1); }
  rect(60, 106, 40, 20, '#14122a'); poly([56, 106, 80, 94, 104, 106], '#14122a'); rect(66, 112, 10, 8, '#ffcf6a'); rect(84, 112, 10, 8, '#ffcf6a');
}
function drawTitle() {
  drawPier(T);
  rect(0, 162, W, 54, '#0a0814');
  text('PINWHEEL PIER', W / 2, 20, '#3a1a30', 4, 'c'); text('PINWHEEL PIER', W / 2, 18, '#f2d34a', 4, 'c', '#7a2a2a');
  shadowText('NIGHT SHIFT', W / 2, 46, '#f0eadc', 2, 'c');
  btn('play', 134, 168, 116, 26, 'PLAY', { scale: 2, fill: '#7a2a3a', edge: '#e2574c' });
  btn('sound', 6, 192, 82, 18, save.sound ? 'SOUND ON' : 'SOUND OFF');
  btn('flash', 296, 192, 82, 18, save.lowFlash ? 'FLASH LOW' : 'FLASH FULL');
  shadowText('A WATCHMAN NEEDED. 12 AM TO 6 AM.', W / 2, 152, '#c8c0e0', 1, 'c');
}
function drawNights() {
  drawPier(T); rect(0, 0, W, H, 'rgba(6,5,16,0.82)');
  shadowText('SELECT NIGHT', W / 2, 14, '#f2d34a', 2, 'c');
  for (let i = 1; i <= 5; i++) {
    const x = 14 + (i - 1) * 72, y = 50, locked = i > save.unlocked, sel = nightSel === i;
    btn('night' + i, x, y, 66, 90, '', { disabled: locked, fill: sel ? '#3a2a50' : '#262c46', edge: save.done[i] ? '#7ac56a' : '#8a94c0' });
    text('NIGHT', x + 33, y + 10, locked ? '#4a4d5c' : '#c8c0e0', 1, 'c');
    text(String(i), x + 33, y + 28, locked ? '#4a4d5c' : '#f2d34a', 5, 'c');
    if (locked) text('LOCKED', x + 33, y + 66, '#7a4a4a', 1, 'c');
    else text(save.done[i] ? 'DONE' : 'OPEN', x + 33, y + 66, save.done[i] ? '#7ac56a' : '#f0eadc', 1, 'c');
    if (sel && !locked) rect(x + 4, y + 80, 58, 3, '#f2d34a');
  }
  shadowText('NIGHTS GET HARDER. BEAT ONE TO OPEN THE NEXT.', W / 2, 152, '#c8c0e0', 1, 'c');
  btn('back', 6, 190, 70, 20, 'BACK');
  btn('go', 262, 186, 116, 26, 'START', { scale: 2, fill: '#7a2a3a', edge: '#e2574c', disabled: nightSel > save.unlocked });
}
function drawIntro() {
  rect(0, 0, W, H, '#000');
  const a = clamp(introT < 0.5 ? introT / 0.5 : introT > 2.5 ? (3 - introT) / 0.5 : 1, 0, 1);
  b.globalAlpha = a;
  text('NIGHT ' + G.night, W / 2, 78, '#f2d34a', 4, 'c'); text('12:00 AM', W / 2, 108, '#f0eadc', 3, 'c');
  text('PINWHEEL PIER', W / 2, 140, '#8a94c0', 1, 'c');
  b.globalAlpha = 1;
  hit('skip', 0, 0, W, H);
}

// ---------- rendering: office ----------
function drawHall(d, a, who, light) {
  b.save(); b.beginPath(); b.rect(d.x, d.y, d.w, d.h); b.clip();
  rect(d.x, d.y, d.w, d.h, '#02020a');
  const flick = Math.sin(T * 61) > 0.96;
  if (light && !G.out) {
    rect(d.x, d.y, d.w, d.h * 0.62, flick ? '#3e3a30' : '#5e5844'); rect(d.x, d.y + d.h * 0.62, d.w, d.h * 0.38, '#3b3628');
    rect(d.x + d.w * 0.28, d.y + d.h * 0.18, d.w * 0.44, d.h * 0.46, '#1e1b16');
    rect(d.x + d.w * 0.32, d.y + d.h * 0.24, d.w * 0.36, d.h * 0.4, '#12100c');
    for (let i = 0; i < 4; i++) rect(d.x, d.y + d.h * 0.7 + i * i * 3.4, d.w, 1, '#4a4434');
    line(d.x, d.y + d.h, d.x + d.w * 0.28, d.y + d.h * 0.64, '#2a261c'); line(d.x + d.w, d.y + d.h, d.x + d.w * 0.72, d.y + d.h * 0.64, '#2a261c');
    rect(d.x + d.w / 2 - 12, d.y, 24, 3, '#d8d2b0');
    if (a.pos === 4) drawSpr(b, who === 'tuck' ? spr.tuck : spr.mop, d.x + d.w / 2, d.y + d.h - 3, who === 'tuck' ? 2.5 : 2.1, who === 'mop');
  } else if (a.pos === 4 && !G.out && ((T * 5) | 0) % 7 !== 0) {
    const ey = who === 'tuck' ? d.y + 38 : d.y + 74, ec = who === 'tuck' ? '#e8e070' : '#ff7ab0';
    rect(d.x + d.w / 2 - 9, ey, 3, 2, ec); rect(d.x + d.w / 2 + 6, ey, 3, 2, ec);
  }
  b.restore();
}
function drawDoor(d, dr) {
  if (dr.t <= 0) return;
  const h = Math.round(d.h * dr.t);
  rect(d.x, d.y, d.w, h, '#4b5160');
  for (let k = 0; k * 9 < h; k++) rect(d.x, d.y + k * 9, d.w, 1, '#383d4a');
  rect(d.x + 4, d.y, 2, h, '#5e6578'); rect(d.x + d.w - 6, d.y, 2, h, '#363b48');
  const by = d.y + h - 5; rect(d.x, by, d.w, 5, '#1a1a1a');
  for (let x = 0; x < d.w; x += 10) rect(d.x + x, by, 5, 5, '#c9a227');
}
function drawPanel(px, side) {
  const dr = side === 'L' ? G.dL : G.dR, li = side === 'L' ? G.lL : G.lR;
  btn('door' + side, px + 2, 62, 26, 26, '', { fill: dr.c ? '#b02a22' : '#255a38', edge: dr.c ? '#ff7a6a' : '#5aa070' });
  text(dr.c ? 'OPEN' : 'SHUT', px + 15, 72, '#f0eadc', 1, 'c');
  text('DOOR', px + 15, 91, '#a0a6bc', 1, 'c');
  btn('light' + side, px + 2, 100, 26, 26, '', { fill: li ? '#d8b830' : '#4a4228', edge: li ? '#fff0a0' : '#7a6e44' });
  text(li ? 'OFF' : 'ON', px + 15, 110, li ? '#2a2210' : '#f0eadc', 1, 'c');
  text('LIGHT', px + 15, 129, '#a0a6bc', 1, 'c');
}
function drawOfficeWorld() {
  const g = G;
  b.drawImage(officeBG, -Math.round(g.pan), 0);
  b.save(); b.translate(-Math.round(g.pan), 0); offX = Math.round(g.pan);
  drawHall(DOOR_L, g.tuck, 'tuck', g.lL); drawHall(DOOR_R, g.mop, 'mop', g.lR);
  drawDoor(DOOR_L, g.dL); drawDoor(DOOR_R, g.dR);
  if (g.lL && !g.out) poly([DOOR_L.x + DOOR_L.w, 40, 150, 70, 150, 150, DOOR_L.x + DOOR_L.w, 156], '#ffe9a8', 0.07);
  if (g.lR && !g.out) poly([DOOR_R.x, 40, 490, 70, 490, 150, DOOR_R.x, 156], '#ffe9a8', 0.07);
  if (!g.out) { drawPanel(PANEL_L, 'L'); drawPanel(PANEL_R, 'R'); }
  else { rect(PANEL_L, 56, 30, 84, '#14151c'); rect(PANEL_R, 56, 30, 84, '#14151c'); }
  const hr = (g.t / NIGHT_LEN) * 6, ha = (hr / 12) * Math.PI * 2 - Math.PI / 2, ma = (hr % 1) * Math.PI * 2 - Math.PI / 2;
  line(CLOCK.x, CLOCK.y, CLOCK.x + Math.cos(ha) * 6, CLOCK.y + Math.sin(ha) * 6, '#15131c'); line(CLOCK.x, CLOCK.y, CLOCK.x + Math.cos(ma) * 10, CLOCK.y + Math.sin(ma) * 10, '#15131c');
  if (g.wick.pos === 2 && !g.out) rect(VENT.x + 14, VENT.y + 4, 3, 3, ((T * 8) | 0) & 1 ? '#ffb23a' : '#d4571e');
  if (g.wick.pos === 3 && !g.camUp && !g.out) drawSpr(b, spr.wick[((T * 7) | 0) & 1], 330, 150, 2.6);
  const sp = g.out ? 0.5 : T * 14;
  for (let k = 0; k < 3; k++) { const an = sp + k * Math.PI * 2 / 3; line(FAN.x, FAN.y, FAN.x + Math.cos(an) * 12, FAN.y + Math.sin(an) * 7, '#9aa0b8'); line(FAN.x, FAN.y + 1, FAN.x + Math.cos(an) * 12, FAN.y + 1 + Math.sin(an) * 7, '#6a7088'); }
  ell(FAN.x, FAN.y, 3, 3, '#3a3e4c');
  b.restore(); offX = 0;
  if (g.out) {
    rect(0, 0, W, H, 'rgba(0,0,10,0.86)');
    const o = g.out;
    if (o.stage >= 1) {
      const lx = DOOR_L.x - Math.round(g.pan);
      const vis = o.stage === 2 ? ((T * 13) | 0) % 3 !== 0 : ((T * 3) | 0) % 5 !== 0;
      if (vis) { rect(lx + 20, DOOR_L.y + 38, 4, 3, '#e8e070'); rect(lx + 38, DOOR_L.y + 38, 4, 3, '#e8e070'); }
      if (o.stage === 2 && ((T * 9) | 0) % 4 === 0) drawSpr(b, spr.tuck, lx + 32, DOOR_L.y + DOOR_L.h, 2.6, false, 0.7);
    }
  }
  b.drawImage(vignette, 0, 0);
}

// ---------- rendering: cameras ----------
const MAP = [[290, 114], [290, 134], [248, 154], [332, 154], [248, 174], [332, 174], [290, 194]];
function drawCamView() {
  const g = G;
  drawRoom(g.cam, g, T);
  b.globalCompositeOperation = 'multiply'; rect(0, 0, W, H, '#a6dcb0'); b.globalCompositeOperation = 'source-over';
  b.globalAlpha = 0.1; b.drawImage(noise[(T * 24 | 0) % 6], 0, 0, W, H); b.globalAlpha = 1;
  const sw = Math.max(g.camSw * 2.6, g.glitch * 1.8);
  if (sw > 0) {
    b.globalAlpha = clamp(sw, 0, 0.95); b.drawImage(noise[(T * 30 | 0) % 6], 0, 0, W, H); b.globalAlpha = 1;
    if (!save.lowFlash) rect(0, (T * 400) % H, W, 12, 'rgba(255,255,255,0.14)');
  }
  b.drawImage(scan, 0, 0);
  if (((T * 1.6) | 0) % 2 === 0) ell(361, 34, 3, 3, '#e03030');
  shadowText('REC', 372, 32, '#e8e8e8', 1, 'r');
  shadowText('CAM ' + (g.cam + 1) + ' ' + ROOM_TITLES[g.cam], 6, 32, '#c8f0d0', 1);
  if (g.camT > 0.9) {
    rect(244, 108, 140, 108, 'rgba(0,0,0,0.55)'); text('MAP', 252, 112, '#8ac0a0', 1);
    for (let i = 0; i < 7; i++) btn('cam' + i, MAP[i][0], MAP[i][1], 44, 18, ROOM_NAMES[i], { fill: g.cam === i ? '#2a6a48' : '#1a2a28', edge: g.cam === i ? '#9ff0b0' : '#4a7a64', color: '#d8f8e0' });
    btn('camPrev', 160, 190, 30, 22, '<', { scale: 2 }); btn('camNext', 194, 190, 30, 22, '>', { scale: 2 });
  }
}

// ---------- HUD ----------
function drawHud() {
  const g = G;
  const h = Math.min(6, Math.floor(g.t / NIGHT_LEN * 6));
  shadowText(HOURS[h], 6, 5, '#f0eadc', 3); shadowText('NIGHT ' + g.night, 6, 24, '#a0a6bc', 1);
  const p = Math.ceil(g.power);
  shadowText('POWER ' + p + '%', W - 6, 6, p < 20 ? '#ff6a5a' : '#f0eadc', 1, 'r');
  const u = Math.min(5, 1 + usage());
  shadowText('USAGE', W - 40, 16, '#a0a6bc', 1, 'r');
  for (let i = 0; i < 5; i++) rect(W - 36 + i * 6, 14, 5, 7, i < u ? (i < 2 ? '#7ac56a' : i < 4 ? '#f2d34a' : '#e2574c') : '#2a2d3a');
  if (!g.out) {
    if (g.camUp && g.camT > 0.9) btn('cam', 6, 190, 100, 22, 'CLOSE', { fill: '#2a1c1c', edge: '#e08a7a' });
    else if (!g.camUp) btn('cam', 112, 190, 160, 22, 'CAMERAS', { fill: '#1c2a2c', edge: '#7ac5a0' });
    if (g.camT < 0.1) { btn('panL', 2, 90, 22, 40, '<', { scale: 2, fill: '#1c2030' }); btn('panR', W - 24, 90, 22, 40, '>', { scale: 2, fill: '#1c2030' }); }
  }
  if (g.t < 16 && !g.out && g.night <= 2 && g.camT < 0.1) {
    const tips = ['DRAG OR USE ARROWS TO LOOK AROUND', 'DOORS AND LIGHTS EAT POWER', 'LIGHT THE HALLS. SHUT THE DOOR ON WHAT YOU SEE'];
    shadowText(tips[Math.min(2, (g.t / 5.4) | 0)], W / 2, 168, '#f2d34a', 1, 'c');
  }
  if (g.out && g.out.t < 3.4) shadowText('POWER OUT', W / 2, 100, '#ff6a5a', 3, 'c');
}

// ---------- jumpscare ----------
function drawJump() {
  const j = G.jump, t = j.t, who = j.who;
  const flash = !save.lowFlash && ((t * 24) | 0) % 2 === 0;
  rect(0, 0, W, H, flash ? '#3a0608' : '#0a0204');
  const grow = Math.min(1, t / 0.22), k = 0.45 + grow * 1.0 + Math.sin(t * 34) * 0.03;
  const dec = 1 - Math.min(1, t / 1.6);
  const jx = Math.sin(t * 91) * 7 * dec, jy = Math.cos(t * 77) * 6 * dec;
  const open = 0.5 + 0.5 * Math.sin(t * 38);
  b.save(); b.translate(W / 2 + jx, H / 2 + jy + 10); b.scale(k, k);
  if (who === 'tuck') {
    for (let i = -2; i <= 2; i++) poly([i * 22 - 8, -60, i * 22 + 8, -60, i * 26, -98 + Math.abs(i) * 6], '#2a2f45');
    ell(0, -10, 62, 70, '#0f1018'); ell(0, -10, 58, 66, '#56668a'); ell(-14, -40, 30, 18, '#7a8db5');
    for (const s of [-1, 1]) { ell(s * 30, -22, 19, 19, '#0f1018'); ell(s * 30, -22, 16, 16, '#f2d34a'); ell(s * 30 - s * 2, -20, 4, 5, '#0f1018'); poly([s * 12, -48, s * 50, -42, s * 50, -36, s * 12, -40], '#0f1018'); }
    const gap = 6 + open * 26;
    poly([-16, 14, 16, 14, 0, 76], '#0f1018'); poly([-12, 16, 12, 16, 0, 70], '#e07a2e');
    poly([-18, 30 + gap, 18, 30 + gap, 0, 100 + gap], '#0f1018'); poly([-13, 32 + gap, 13, 32 + gap, 0, 92 + gap], '#9c5018');
    rect(-12, 18, 24, gap + 10, '#1a0608');
    for (let x = -10; x <= 8; x += 6) { poly([x, 20, x + 3, 20, x + 1, 30], '#f0ecdd'); poly([x, 30 + gap + 4, x + 3, 30 + gap + 4, x + 1, 22 + gap], '#f0ecdd'); }
  } else if (who === 'mop') {
    for (let i = 0; i < 6; i++) { const a = -2.6 + i * 1.04, wob = Math.sin(t * 25 + i) * 14; line(Math.cos(a) * 60, 40 + Math.sin(a) * 30, Math.cos(a) * (110 + wob), 70 + Math.sin(a) * 70 + wob, '#2a6660'); line(Math.cos(a) * 60 + 1, 41 + Math.sin(a) * 30, Math.cos(a) * (110 + wob) + 1, 71 + Math.sin(a) * 70 + wob, '#3f8f86'); }
    ell(0, -4, 96, 84, '#0f1018'); ell(0, -4, 92, 80, '#3f8f86'); ell(-30, -44, 50, 22, '#66b8ad');
    for (const [x, y] of [[-70, 10], [70, 0], [50, -52], [-52, -56]]) ell(x, y, 6, 6, '#c0407a');
    for (const s of [-1, 1]) { ell(s * 40, -20, 28, 28, '#0f1018'); ell(s * 40, -20, 25, 25, '#f0ecdd'); ell(s * 40 + s * 4, -16 + open * 3, 8, 8, '#0f1018'); }
    const mh = 14 + open * 14;
    ell(0, 36, 66, mh + 6, '#0f1018'); ell(0, 36, 62, mh, '#1a0610');
    for (let x = -54; x <= 54; x += 9) { poly([x, 36 - mh, x + 6, 36 - mh, x + 3, 36 - mh + 14], '#f0ecdd'); poly([x, 36 + mh, x + 6, 36 + mh, x + 3, 36 + mh - 14], '#f0ecdd'); }
  } else {
    const fl = Math.sin(t * 60) * 6;
    poly([-44, -30, 0, -120 + fl, 44, -30, 20, -10, -20, -10], '#d4571e'); poly([-26, -30, 0, -96 + fl, 26, -30, 12, -14, -12, -14], '#ffb23a'); poly([-12, -28, 0, -74 + fl, 12, -28], '#fff1a0');
    rect(-52, -12, 104, 112, '#0f1018'); rect(-48, -8, 96, 104, '#e6dcae'); rect(-48, -8, 10, 104, '#f5efd0'); rect(38, -8, 10, 104, '#b8a96c');
    for (const s of [-1, 1]) { rect(s * 24 - 10, 14, 20, 26, '#0f1018'); rect(s * 24 - 6, 20, 12, 14, '#ff7a3a'); rect(s * 24 - 2, 24, 4, 8, '#fff1a0'); }
    const mh = 6 + open * 14; b.fillStyle = '#0f1018'; b.beginPath(); b.moveTo(-34, 58);
    for (let i = 0; i <= 8; i++) b.lineTo(-34 + i * 8.5, 58 + (i % 2 ? mh : 0));
    for (let i = 8; i >= 0; i--) b.lineTo(-34 + i * 8.5, 58 + mh + 8 + (i % 2 ? 6 : 0));
    b.closePath(); b.fill();
  }
  b.restore();
  if (!save.lowFlash && t < 0.5) { b.globalAlpha = 0.5 * (1 - t / 0.5); b.drawImage(noise[(t * 40 | 0) % 6], 0, 0, W, H); b.globalAlpha = 1; }
}
function drawOver() {
  rect(0, 0, W, H, '#040206');
  b.globalAlpha = 0.18; b.drawImage(noise[(T * 14 | 0) % 6], 0, 0, W, H); b.globalAlpha = 1;
  const who = G.jump.who, sp = who === 'tuck' ? spr.tuck : who === 'mop' ? spr.mop : spr.wick[0];
  drawSpr(b, sp, 322, 170, who === 'tuck' ? 3 : who === 'mop' ? 3.4 : 5, false, 0.35);
  shadowText('YOU WERE FOUND', W / 2, 40, '#e2574c', 3, 'c');
  const h = Math.min(6, Math.floor(G.t / NIGHT_LEN * 6));
  shadowText('NIGHT ' + G.night + '   ' + HOURS[h], W / 2, 76, '#c8c0e0', 2, 'c');
  const nm = who === 'tuck' ? 'TUCK THE HERON' : who === 'mop' ? 'MOP THE OCTOPUS' : 'WICK THE CANDLE';
  shadowText('CAUGHT BY ' + nm, W / 2, 98, '#8a94c0', 1, 'c');
  btn('retry', 112, 128, 160, 28, 'TRY AGAIN', { scale: 2, fill: '#7a2a3a', edge: '#e2574c' });
  btn('menu', 112, 164, 160, 22, 'NIGHT SELECT');
}
function drawWin() {
  const f = clamp(winT / 3, 0, 1);
  for (let i = 0; i < 9; i++) {
    const m = i / 8 * f;
    rect(0, i * 14, W, 15, `rgb(${(10 + 200 * m) | 0},${(8 + 112 * m) | 0},${(32 + 58 * m) | 0})`);
  }
  rect(0, 126, W, 90, '#0d1230'); ell(190, 126 + (1 - f) * 40, 26, 26, '#ffd870');
  rect(0, 126, W, 6, '#3a2a30');
  for (let i = 0; i < 8; i++) rect(0, 134 + i * 6, W, 1, 'rgba(255,200,120,0.25)');
  shadowText(winT < 2 ? '5:59 AM' : '6:00 AM', W / 2, 30, '#fff6d0', 5, 'c');
  shadowText('YOU SURVIVED NIGHT ' + G.night, W / 2, 70, '#f2d34a', 2, 'c');
  if (winT > 1.5) {
    if (G.night < 5) btn('next', 112, 140, 160, 28, 'NEXT NIGHT', { scale: 2, fill: '#2a6a48', edge: '#9ff0b0' });
    else shadowText('THE PIER IS QUIET. YOU MADE IT THROUGH THE WEEK.', W / 2, 150, '#f0eadc', 1, 'c');
    btn('menu', 112, 176, 160, 22, 'NIGHT SELECT');
  }
}
function drawPause() {
  rect(0, 0, W, H, 'rgba(0,0,0,0.6)');
  shadowText('PAUSED', W / 2, 60, '#f2d34a', 4, 'c');
  btn('resume', 112, 110, 160, 28, 'RESUME', { scale: 2, fill: '#2a6a48', edge: '#9ff0b0' });
  btn('menu', 112, 146, 160, 22, 'QUIT TO MENU');
}

// ---------- frame ----------
function render() {
  hn = 0; offX = 0;
  if (mode === 'title') drawTitle();
  else if (mode === 'nights') drawNights();
  else if (mode === 'intro') drawIntro();
  else if (mode === 'play' || mode === 'pause') {
    drawOfficeWorld();
    if (G.camT > 0.001) { b.save(); b.translate(0, Math.round((1 - G.camT) * H)); drawCamView(); b.restore(); }
    drawHud();
    if (mode === 'pause') { hn = 0; drawPause(); }
  } else if (mode === 'jump') drawJump();
  else if (mode === 'over') drawOver();
  else if (mode === 'win') drawWin();
}
function update(dt) {
  modeT += dt;
  if (mode === 'play') {
    const g = G;
    if (g.camT < 0.2) {
      const dir = (keys.ArrowRight ? 1 : 0) - (keys.ArrowLeft ? 1 : 0) + (holdId === 'panR' ? 1 : 0) - (holdId === 'panL' ? 1 : 0);
      if (dir) g.pan = clamp(g.pan + dir * 230 * dt, 0, PAN_MAX);
    }
    simulate(dt); syncFan(); syncBuzz();
  } else if (mode === 'intro') { introT += dt; if (introT > 3) { mode = 'play'; modeT = 0; } }
  else if (mode === 'jump') { G.jump.t += dt; if (G.jump.t > 1.9) { mode = 'over'; modeT = 0; } }
  else if (mode === 'win') winT += dt;
}
let last = 0;
function frame(ts) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (ts - last) / 1000 || 0.016); last = ts; T += dt;
  update(dt); render(); present();
}

// ---------- input ----------
function logical(e) { const r = cv.getBoundingClientRect(); return [((e.clientX - r.left) * dpr - ox) / sc, ((e.clientY - r.top) * dpr - oy) / sc]; }
let drag = null;
function act(id) {
  A.init();
  if (id.length === 6 && id.startsWith('night')) { const n = +id[5]; if (n <= save.unlocked) { nightSel = n; startNight(n); } return; }
  if (id.length === 4 && id.startsWith('cam')) { setCam(+id[3]); return; }
  switch (id) {
    case 'play': A.blip(); toMenu('nights'); break;
    case 'back': A.blip(); toMenu('title'); break;
    case 'go': startNight(nightSel); break;
    case 'sound': save.sound = !save.sound; A.setEnabled(save.sound); persist(); A.blip(); break;
    case 'flash': save.lowFlash = !save.lowFlash; persist(); break;
    case 'skip': introT = Math.max(introT, 2.6); break;
    case 'doorL': toggleDoor('L'); break; case 'doorR': toggleDoor('R'); break;
    case 'lightL': toggleLight('L'); break; case 'lightR': toggleLight('R'); break;
    case 'cam': toggleCam(); break;
    case 'camPrev': setCam((G.cam + 6) % 7); break; case 'camNext': setCam((G.cam + 1) % 7); break;
    case 'retry': startNight(G.night); break;
    case 'next': startNight(Math.min(5, G.night + 1)); break;
    case 'menu': toMenu('nights'); break;
    case 'resume': mode = prevMode; break;
  }
}
cv.addEventListener('pointerdown', (e) => {
  e.preventDefault(); A.init();
  try { cv.setPointerCapture(e.pointerId); } catch (_) {}
  const [x, y] = logical(e);
  for (let i = hn - 1; i >= 0; i--) {
    const h = hits[i];
    if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) {
      if (h.id === 'panL' || h.id === 'panR') holdId = h.id; else act(h.id);
      return;
    }
  }
  if (mode === 'play' && G.camT < 0.2) drag = { x, pan: G.pan, id: e.pointerId };
});
cv.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const [x] = logical(e); G.pan = clamp(drag.pan - (x - drag.x), 0, PAN_MAX);
});
const up = (e) => { if (drag && drag.id === e.pointerId) drag = null; holdId = null; };
cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
cv.addEventListener('contextmenu', (e) => e.preventDefault());

const CAMKEYS = { Digit1: 0, Digit2: 1, Digit3: 2, Digit4: 3, Digit5: 4, Digit6: 5, Digit7: 6, Numpad1: 0, Numpad2: 1, Numpad3: 2, Numpad4: 3, Numpad5: 4, Numpad6: 5, Numpad7: 6 };
window.addEventListener('keydown', (e) => {
  const c = e.code; keys[c] = true;
  if (['Space', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(c)) e.preventDefault();
  if (e.repeat) return;
  A.init();
  if (mode === 'title') { if (c === 'Enter' || c === 'Space') act('play'); }
  else if (mode === 'nights') {
    if (c === 'ArrowLeft') nightSel = Math.max(1, nightSel - 1); else if (c === 'ArrowRight') nightSel = Math.min(save.unlocked, nightSel + 1);
    else if (c === 'Enter' || c === 'Space') act('go'); else if (c === 'Escape') act('back');
  } else if (mode === 'intro') { if (c === 'Enter' || c === 'Space') act('skip'); }
  else if (mode === 'play') {
    if (c === 'KeyA') toggleDoor('L'); else if (c === 'KeyS') toggleLight('L');
    else if (c === 'KeyK') toggleDoor('R'); else if (c === 'KeyL') toggleLight('R');
    else if (c === 'Space' || c === 'KeyC' || c === 'ArrowDown' || c === 'ArrowUp') toggleCam();
    else if (c === 'Escape' || c === 'KeyP') pause();
    else if (G.camUp && c in CAMKEYS) setCam(CAMKEYS[c]);
    else if (G.camUp && c === 'ArrowLeft') setCam((G.cam + 6) % 7);
    else if (G.camUp && c === 'ArrowRight') setCam((G.cam + 1) % 7);
  } else if (mode === 'pause') { if (c === 'Escape' || c === 'KeyP' || c === 'Enter') act('resume'); }
  else if (mode === 'over') { if (c === 'Enter' || c === 'Space') act('retry'); else if (c === 'Escape') act('menu'); }
  else if (mode === 'win') { if (c === 'Enter' || c === 'Space') act(G.night < 5 ? 'next' : 'menu'); else if (c === 'Escape') act('menu'); }
});
window.addEventListener('keyup', (e) => { keys[e.code] = false; });
window.addEventListener('blur', () => { for (const k in keys) keys[k] = false; holdId = null; pause(); });
document.addEventListener('visibilitychange', () => { if (document.hidden) pause(); });
if (window.UCR) window.UCR.hook('pause', pause);

// ---------- debug / test hook ----------
const stats = () => ({
  mode, night: G && G.night, t: G && G.t, power: G && G.power, usage: G ? usage() : 0, rate: G ? drainRate() : 0, pan: G && G.pan,
  camUp: G && G.camUp, camT: G && G.camT, cam: G && G.cam, dL: G && G.dL.c, dR: G && G.dR.c, lL: G && G.lL, lR: G && G.lR,
  tuck: G && G.tuck.pos, mop: G && G.mop.pos, wick: G && G.wick.pos, out: G && G.out ? G.out.stage : null, jump: G && G.jump ? G.jump.who : null,
  unlocked: save.unlocked, nightSel,
});
window.__game = {
  stats, setSeed,
  get timeScale() { return timeScale; }, set timeScale(v) { timeScale = v; },
  get mode() { return mode; },
  startNight, toMenu, setCam, toggleCam, toggleDoor, toggleLight,
  forceJump: (who) => { if (mode === 'intro') mode = 'play'; startJump(who); },
  skipIntro: () => { if (mode === 'intro') mode = 'play'; },
  skipTo: (sec) => { if (G) G.t = sec; },
  setPower: (p) => { if (G) G.power = p; },
  setPos: (who, p) => { if (G) { G[who].pos = p; if (p === 4 && who !== 'wick') G[who].dt = DOOR_WAIT[G.night - 1]; if (who === 'wick' && p === 3) G.wick.wt = 7; } },
  setPan: (v) => { if (G) G.pan = clamp(v, 0, PAN_MAX); },
  freezeAI: (on) => { if (G) G.ai = on ? [0, 0, 0] : AI[G.night - 1]; },
  unlock: (n) => { save.unlocked = n; persist(); },
  resetSave: () => { save = { unlocked: 1, done: {}, sound: true, lowFlash: false }; persist(); },
  hits: () => hits.slice(0, hn).map((h) => ({ id: h.id, x: h.x, y: h.y, w: h.w, h: h.h })),
  // page-space centre of a hit rect, for pointer and touch tests
  pagePos: (id) => {
    const h = hits.slice(0, hn).reverse().find((q) => q.id === id); if (!h) return null;
    const r = cv.getBoundingClientRect();
    return { x: r.left + (ox + (h.x + h.w / 2) * sc) / dpr, y: r.top + (oy + (h.y + h.h / 2) * sc) / dpr };
  },
  frame: () => buf.toDataURL('image/png'),
  spriteDataUrls: () => ({ tuck: spr.tuck.toDataURL(), mop: spr.mop.toDataURL(), wick0: spr.wick[0].toDataURL(), wick1: spr.wick[1].toDataURL() }),
};
requestAnimationFrame(frame);
