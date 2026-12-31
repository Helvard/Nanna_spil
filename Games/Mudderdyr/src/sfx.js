// Alle lyde laves i browseren, så der er ingen lydfiler at hente.
import { save, store } from './save.js';
let ac, out, music;
function ctx() {
  if (!ac) {
    try { ac = new (window.AudioContext || window.webkitAudioContext)(); } catch { return null; }
    out = ac.createGain(); out.gain.value = save.mute ? 0 : 0.5; out.connect(ac.destination);
  }
  if (ac.state === 'suspended') ac.resume();
  return ac;
}
function tone(f, at, len, { type = 'sine', vol = 0.2, to = f } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.012); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
let noiseBuf;
function noise(at, len, freq, vol) {
  if (!noiseBuf) { noiseBuf = ac.createBuffer(1, ac.sampleRate, ac.sampleRate); const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1; }
  const s = ac.createBufferSource(), f = ac.createBiquadFilter(), g = ac.createGain(), t = ac.currentTime + at;
  s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.value = freq; f.Q.value = 0.8;
  g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  s.connect(f).connect(g).connect(out); s.start(t); s.stop(t + len);
}
const S = {
  move: () => tone(520, 0, 0.06, { vol: 0.07 }),
  open: () => { tone(440, 0, 0.09, { vol: 0.12 }); tone(660, 0.06, 0.1, { vol: 0.12 }); },
  close: () => tone(500, 0, 0.1, { to: 330, vol: 0.1 }),
  no: () => { tone(220, 0, 0.14, { type: 'triangle', to: 180, vol: 0.22 }); tone(200, 0.13, 0.16, { type: 'triangle', to: 160, vol: 0.22 }); },
  build: () => { tone(300, 0, 0.12, { to: 620, vol: 0.25 }); tone(784, 0.11, 0.2, { vol: 0.16 }); },
  upgrade: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.07, 0.18, { vol: 0.16 })),
  remove: () => tone(620, 0, 0.18, { to: 260, vol: 0.2 }),
  frog: () => tone(380, 0, 0.09, { to: 760, vol: 0.06 }),
  octo: () => noise(0, 0.22, 2600, 0.12),
  sheep: () => noise(0, 0.16, 900, 0.14),
  elephant: () => { tone(330, 0, 0.16, { type: 'sawtooth', to: 520, vol: 0.05 }); noise(0.05, 0.25, 1500, 0.12); },
  raccoon: () => { noise(0, 0.07, 3400, 0.1); noise(0.09, 0.07, 2900, 0.1); },
  pelican: () => tone(620, 0, 0.16, { type: 'triangle', to: 400, vol: 0.08 }),
  beaver: () => { tone(200, 0, 0.1, { type: 'triangle', to: 110, vol: 0.2 }); noise(0.03, 0.2, 1300, 0.12); },
  wind: () => { noise(0, 0.5, 700, 0.3); noise(0.25, 0.9, 1100, 0.35); tone(300, 0, 0.9, { to: 700, vol: 0.05 }); },
  dig: () => noise(0, 0.18, 300, 0.2),
  roll: () => tone(500, 0, 0.3, { type: 'triangle', to: 1000, vol: 0.1 }),
  gate: () => [392, 494, 587, 784, 988, 1175].forEach((f, i) => tone(f, i * 0.11, 0.4, { type: 'triangle', vol: 0.18 })),
  pop: () => tone(700, 0, 0.05, { to: 1300, vol: 0.05 }),
  clean: () => { tone(880, 0, 0.1, { vol: 0.13 }); tone(1320, 0.07, 0.18, { vol: 0.12 }); },
  poke: () => tone(900, 0, 0.12, { to: 1400, vol: 0.12 }),
  leak: () => { noise(0, 0.3, 420, 0.5); tone(260, 0.05, 0.3, { type: 'triangle', to: 120, vol: 0.25 }); },
  wave: () => [392, 523, 659].forEach((f, i) => tone(f, i * 0.11, 0.2, { type: 'triangle', vol: 0.2 })),
  waveEnd: () => [523, 659, 784].forEach((f, i) => tone(f, i * 0.09, 0.25, { vol: 0.16 })),
  rain: () => { noise(0, 2.6, 3000, 0.2); tone(500, 0, 0.5, { to: 900, vol: 0.1 }); },
  ready: () => { tone(1047, 0, 0.15, { vol: 0.12 }); tone(1397, 0.12, 0.25, { vol: 0.12 }); },
  retry: () => { [659, 523, 587, 784].forEach((f, i) => tone(f, 0.3 + i * 0.14, 0.25, { type: 'triangle', vol: 0.18 })); noise(0, 1.2, 2600, 0.15); },
  star: () => { tone(988, 0, 0.12, { vol: 0.18 }); tone(1319, 0.1, 0.35, { vol: 0.18 }); },
  win: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone(f, i * 0.13, 0.3, { type: 'triangle', vol: 0.2 }); tone(f / 2, i * 0.13, 0.3, { vol: 0.12 }); }),
  giggle: () => [900, 1050, 900, 1150].forEach((f, i) => tone(f, i * 0.07, 0.07, { to: f * 1.2, vol: 0.09 })),
};
let last = {};
export function play(name) {
  if (save.mute || !ctx()) return;
  const now = performance.now();             // samme lyd højst hvert 60. ms
  if (now - (last[name] || -1e9) < 60) return;
  last[name] = now;
  S[name]();
}
export function toggleMute() {
  save.mute = !save.mute; store();
  if (ctx()) out.gain.value = save.mute ? 0 : 0.5;
  return save.mute;
}
// En stille lille melodi, der bare går i ring.
const TUNE = [523, 0, 659, 0, 784, 659, 0, 587, 0, 659, 0, 523, 440, 0, 523, 0, 587, 0, 698, 0, 880, 698, 0, 659, 0, 587, 0, 494, 523, 0, 0, 0];
const BASS = [131, 165, 110, 131, 147, 175, 196, 131];
export function startMusic() {
  if (music) return;
  let i = 0;
  music = setInterval(() => {
    if (save.mute || document.hidden || !ac || ac.state !== 'running') return;
    const f = TUNE[i % 32];
    if (f) tone(f, 0, 0.35, { type: 'triangle', vol: 0.035 });
    if (i % 4 === 0) tone(BASS[(i / 4) % 8], 0, 0.7, { vol: 0.06 });
    i++;
  }, 230);
}
