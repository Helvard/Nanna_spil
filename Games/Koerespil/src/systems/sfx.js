// Små lyde, der laves direkte i browseren med Web Audio, så der ikke skal hentes lydfiler.
// Alt går gennem Phasers lyd-kontekst, som låses op ved første tastetryk.

let ctx = null;
let master = null;
let engine = null;

export function initSfx(scene) {
  const c = scene.sound.context;
  if (!c || ctx === c) return;
  ctx = c;
  master = ctx.createGain();
  master.gain.value = 0.5;
  master.connect(ctx.destination);
  engine = null;
}

function ready() {
  return ctx && ctx.state === 'running';
}

// En enkelt tone med blød start og slut.
function tone(freq, start, dur, { type = 'square', vol = 0.15, slideTo = null } = {}) {
  const t = ctx.currentTime + start;
  const osc = ctx.createOscillator();
  const g = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(freq, t);
  if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t + dur);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.01);
  g.gain.setValueAtTime(vol, t + dur * 0.7);
  g.gain.linearRampToValueAtTime(0, t + dur);
  osc.connect(g).connect(master);
  osc.start(t);
  osc.stop(t + dur + 0.02);
}

function noise(start, dur, { vol = 0.2, freq = 600 } = {}) {
  const t = ctx.currentTime + start;
  const len = Math.floor(ctx.sampleRate * dur);
  const buf = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = buf.getChannelData(0);
  for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len);
  const src = ctx.createBufferSource();
  src.buffer = buf;
  const f = ctx.createBiquadFilter();
  f.type = 'lowpass';
  f.frequency.value = freq;
  const g = ctx.createGain();
  g.gain.value = vol;
  src.connect(f).connect(g).connect(master);
  src.start(t);
}

export const sfx = {
  // Båthorn: to toner på én gang.
  horn() {
    if (!ready()) return;
    tone(392, 0, 0.32, { type: 'sawtooth', vol: 0.07 });
    tone(494, 0, 0.32, { type: 'sawtooth', vol: 0.07 });
  },
  offer() {
    if (!ready()) return;
    tone(660, 0, 0.08, { vol: 0.08 });
    tone(880, 0.09, 0.12, { vol: 0.08 });
  },
  accept() {
    if (!ready()) return;
    tone(523, 0, 0.07, { vol: 0.09 });
    tone(784, 0.07, 0.1, { vol: 0.09 });
  },
  pickup() {
    if (!ready()) return;
    [523, 659, 784].forEach((f, i) => tone(f, i * 0.07, 0.09, { vol: 0.08, type: 'triangle' }));
  },
  // Lille hop op i bilen: en tone, der glider opad.
  hop() {
    if (!ready()) return;
    tone(300, 0, 0.15, { type: 'triangle', vol: 0.1, slideTo: 700 });
  },
  // Et bid: kort knas.
  bite() {
    if (!ready()) return;
    noise(0, 0.07, { vol: 0.25, freq: 2500 });
    tone(220, 0, 0.05, { type: 'triangle', vol: 0.06 });
  },
  heart() {
    if (!ready()) return;
    [784, 988, 1175, 1568].forEach((f, i) => tone(f, i * 0.08, 0.12, { vol: 0.09, type: 'triangle' }));
  },
  bump() {
    if (!ready()) return;
    tone(140, 0, 0.12, { type: 'triangle', vol: 0.2, slideTo: 70 });
  },
  splash() {
    if (!ready()) return;
    noise(0, 0.25, { vol: 0.35, freq: 500 });
    tone(220, 0, 0.15, { type: 'sine', vol: 0.1, slideTo: 110 });
  },
  buy() {
    if (!ready()) return;
    [523, 659, 784, 1047, 784, 1047].forEach((f, i) => tone(f, i * 0.09, 0.14, { vol: 0.09 }));
  },
  no() {
    if (!ready()) return;
    tone(220, 0, 0.12, { vol: 0.08 });
    tone(175, 0.13, 0.18, { vol: 0.08 });
  },
  cluck() {
    if (!ready()) return;
    tone(700, 0, 0.05, { vol: 0.05, slideTo: 500 });
    tone(760, 0.08, 0.05, { vol: 0.05, slideTo: 520 });
    tone(900, 0.16, 0.08, { vol: 0.05, slideTo: 600 });
  },
  flap() {
    if (!ready()) return;
    for (let i = 0; i < 4; i++) noise(i * 0.06, 0.04, { vol: 0.12, freq: 1800 });
  },
  rustle() {
    if (!ready()) return;
    noise(0, 0.3, { vol: 0.15, freq: 2500 });
  },
  // Lille fuglekvidder i baggrunden.
  chirp() {
    if (!ready()) return;
    const f = 2200 + Math.random() * 1200;
    tone(f, 0, 0.06, { type: 'sine', vol: 0.025, slideTo: f * 1.3 });
    tone(f * 1.1, 0.09, 0.07, { type: 'sine', vol: 0.025, slideTo: f * 0.9 });
  },
  // Græshoppe i skoven.
  cricket() {
    if (!ready()) return;
    for (let i = 0; i < 3; i++) tone(4200, i * 0.07, 0.04, { type: 'square', vol: 0.008 });
  },
  // Motorbrum, der følger farten. Kaldes hvert billede.
  engine(speed) {
    if (!ready()) return;
    if (!engine) {
      const osc = ctx.createOscillator();
      const f = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      f.type = 'lowpass';
      f.frequency.value = 300;
      g.gain.value = 0;
      osc.connect(f).connect(g).connect(master);
      osc.start();
      engine = { osc, g };
    }
    const s = Math.min(Math.abs(speed) / 115, 1);
    const t = ctx.currentTime;
    engine.osc.frequency.setTargetAtTime(45 + s * 60, t, 0.05);
    engine.g.gain.setTargetAtTime(s > 0.02 ? 0.03 + s * 0.04 : 0.015, t, 0.08);
  },
};
