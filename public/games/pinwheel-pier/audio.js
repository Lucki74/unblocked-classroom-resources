// All sound is synthesized with WebAudio. Nothing is loaded from files.
let ctx = null, master = null, nbuf = null, fanG = null, fanF = null, buzzG = null, humG = null;
let enabled = true;

export function init() {
  if (ctx) { if (ctx.state === 'suspended') ctx.resume(); return; }
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = enabled ? 0.8 : 0; master.connect(ctx.destination);
  nbuf = ctx.createBuffer(1, ctx.sampleRate * 2, ctx.sampleRate);
  const d = nbuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  // fan: filtered noise + low hum
  const ns = ctx.createBufferSource(); ns.buffer = nbuf; ns.loop = true;
  fanF = ctx.createBiquadFilter(); fanF.type = 'lowpass'; fanF.frequency.value = 420;
  fanG = ctx.createGain(); fanG.gain.value = 0;
  ns.connect(fanF); fanF.connect(fanG); fanG.connect(master); ns.start();
  const hum = ctx.createOscillator(); hum.type = 'sine'; hum.frequency.value = 52;
  humG = ctx.createGain(); humG.gain.value = 0; hum.connect(humG); humG.connect(master); hum.start();
  // light buzz
  const bz = ctx.createOscillator(); bz.type = 'sawtooth'; bz.frequency.value = 118;
  const bf = ctx.createBiquadFilter(); bf.type = 'lowpass'; bf.frequency.value = 700;
  buzzG = ctx.createGain(); buzzG.gain.value = 0; bz.connect(bf); bf.connect(buzzG); buzzG.connect(master); bz.start();
}
export const ready = () => !!ctx;
export function setEnabled(on) { enabled = on; if (master) master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.02); }

const now = () => ctx.currentTime;
function tone(f, dur, type = 'sine', vol = 0.2, to = null, delay = 0, pan = 0) {
  if (!ctx) return;
  const t = now() + delay, o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  let out = g;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
  o.connect(g); out.connect(master); o.start(t); o.stop(t + dur + 0.05);
}
function burst(dur, ftype, freq, vol, delay = 0, pan = 0, q = 1, sweepTo = null) {
  if (!ctx) return;
  const t = now() + delay, s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = nbuf; s.loop = true; f.type = ftype; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
  if (sweepTo) f.frequency.exponentialRampToValueAtTime(sweepTo, t + dur);
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
  s.connect(f); f.connect(g);
  let out = g;
  if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; }
  out.connect(master); s.start(t, Math.random()); s.stop(t + dur + 0.05);
}

export const fan = (on, muffled) => { if (!ctx) return; fanG.gain.setTargetAtTime(on ? (muffled ? 0.015 : 0.06) : 0, now(), 0.1); humG.gain.setTargetAtTime(on ? (muffled ? 0.01 : 0.05) : 0, now(), 0.1); };
export const buzz = (on) => { if (ctx) buzzG.gain.setTargetAtTime(on ? 0.035 : 0, now(), 0.03); };
export const thunk = () => { tone(110, 0.22, 'sine', 0.5, 40); burst(0.18, 'lowpass', 500, 0.5); };
export const click = () => tone(1400, 0.04, 'square', 0.05, 900);
export const camUp = () => { burst(0.25, 'bandpass', 900, 0.12, 0, 0, 2, 3000); tone(220, 0.15, 'triangle', 0.06, 440); };
export const camDown = () => { burst(0.2, 'bandpass', 3000, 0.1, 0, 0, 2, 600); };
export const staticBurst = (v = 0.18) => burst(0.28, 'highpass', 1500, v);
export const step = (side, vol = 0.3) => { const p = side === 'L' ? -0.7 : side === 'R' ? 0.7 : 0; burst(0.12, 'lowpass', 260, vol, 0, p); tone(70, 0.12, 'sine', vol * 0.8, 45, 0, p); };
export const bang = (side) => { const p = side === 'L' ? -0.6 : 0.6; burst(0.3, 'lowpass', 400, 0.7, 0, p); tone(90, 0.3, 'sine', 0.6, 30, 0, p); };
export const sting = (vol = 0.2) => { tone(311, 0.5, 'sawtooth', vol * 0.5); tone(330, 0.5, 'sawtooth', vol * 0.5); tone(466, 0.5, 'square', vol * 0.3); };
export const zap = () => { burst(0.2, 'bandpass', 2500, 0.3, 0, 0, 4, 400); tone(900, 0.15, 'sawtooth', 0.1, 120); };
export const crackle = () => burst(0.08, 'highpass', 4000, 0.07);
export const powerDown = () => { tone(180, 1.4, 'sawtooth', 0.25, 30); burst(0.9, 'lowpass', 1200, 0.25, 0, 0, 1, 80); };
export const chime = () => { [523, 659, 784, 1046].forEach((f, i) => tone(f, 1.6, 'sine', 0.22, null, i * 0.28)); tone(262, 2.2, 'triangle', 0.18, null, 0); };
export const blip = () => tone(660, 0.07, 'square', 0.06);

let boxT = 0, boxI = 0, boxDet = 0;
const MEL = [659, 784, 988, 880, 784, 659, 587, 659, 784, 740, 659, 587, 523, 587, 659, 0];
export function musicBox(dt, creep) {
  boxT -= dt;
  if (boxT > 0 || !ctx) return;
  boxT = 0.42; const f = MEL[boxI++ % MEL.length]; boxDet += creep * 0.004;
  if (f) { tone(f * (1 + (Math.random() - 0.5) * boxDet), 0.9, 'triangle', 0.18); tone(f * 2.01, 0.5, 'sine', 0.05); }
}
export const musicReset = () => { boxT = 0; boxI = 0; boxDet = 0; };

export function scream() {
  if (!ctx) return;
  const sh = ctx.createWaveShaper(), curve = new Float32Array(256);
  for (let i = 0; i < 256; i++) { const x = i / 128 - 1; curve[i] = Math.tanh(x * 4); }
  sh.curve = curve; sh.connect(master);
  const t = now();
  [380, 512, 777, 1130, 1590].forEach((f, i) => {
    const o = ctx.createOscillator(), g = ctx.createGain(), lfo = ctx.createOscillator(), lg = ctx.createGain();
    o.type = i % 2 ? 'sawtooth' : 'square'; o.frequency.setValueAtTime(f * 0.8, t); o.frequency.exponentialRampToValueAtTime(f * 1.5, t + 0.5); o.frequency.exponentialRampToValueAtTime(f * 1.1, t + 1.5);
    lfo.frequency.value = 38 + i * 7; lg.gain.value = f * 0.08; lfo.connect(lg); lg.connect(o.frequency);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.18, t + 0.03); g.gain.setValueAtTime(0.18, t + 1.1); g.gain.exponentialRampToValueAtTime(0.0001, t + 1.7);
    o.connect(g); g.connect(sh); o.start(t); lfo.start(t); o.stop(t + 1.8); lfo.stop(t + 1.8);
  });
  burst(1.6, 'bandpass', 1800, 0.9, 0, 0, 0.8, 4200);
  tone(55, 1.2, 'sine', 0.8, 30);
}
