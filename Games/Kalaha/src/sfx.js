// Alle lyde laves i browseren, så der er ingen lydfiler at hente.
import { save, store } from './save.js';
let ac, out;
function ctx() {
  if (!ac) {
    try { ac = new AudioContext(); } catch { return null; }
    out = ac.createGain(); out.gain.value = 0.5; out.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(f, at, len, { type = 'sine', vol = 0.2, to = f } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
const SCALE = [392, 440, 523, 587, 659, 784, 880, 1047, 1175, 1319];
const S = {
  hover: () => tone(520, 0, 0.05, { vol: 0.05 }),
  pick: () => { tone(440, 0, 0.09, { vol: 0.14 }); tone(660, 0.07, 0.12, { vol: 0.14 }); },
  no: () => { tone(220, 0, 0.13, { type: 'triangle', to: 180, vol: 0.2 }); tone(200, 0.12, 0.15, { type: 'triangle', to: 160, vol: 0.2 }); },
  // n: hvor langt i trækket. Tonerne går op, så et langt træk lyder som en lille melodi
  drop: (n) => { const f = SCALE[n % SCALE.length]; tone(f, 0, 0.16, { type: 'triangle', vol: 0.13 }); tone(f * 3, 0, 0.04, { vol: 0.06 }); },
  home: () => { tone(988, 0, 0.14, { vol: 0.15 }); tone(1319, 0.05, 0.25, { vol: 0.13 }); },
  lift: () => tone(260, 0, 0.16, { to: 560, type: 'triangle', vol: 0.18 }),
  extra: () => [659, 784, 1047, 1319].forEach((f, i) => tone(f, i * 0.08, 0.22, { vol: 0.16 })),
  turn: () => { tone(523, 0, 0.12, { type: 'triangle', vol: 0.12 }); tone(392, 0.1, 0.16, { type: 'triangle', vol: 0.12 }); },
  win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone(f, i * 0.13, 0.3, { type: 'triangle', vol: 0.2 }); tone(f / 2, i * 0.13, 0.3, { vol: 0.12 }); }),
  end: () => [659, 587, 659, 784].forEach((f, i) => tone(f, i * 0.16, 0.3, { type: 'triangle', vol: 0.17 })),
  giggle: () => [900, 1050, 900, 1150].forEach((f, i) => tone(f, i * 0.07, 0.07, { to: f * 1.2, vol: 0.09 })),
};
export function sound(name, n) { if (!save.mute && ctx()) S[name](n); }
export function toggleMute() { save.mute = !save.mute; store(); sound('pick'); }
