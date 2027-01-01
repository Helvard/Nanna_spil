// Alle lyde laves i browseren, så der er ingen lydfiler at hente.
import { save, store } from './save.js';
let ac, out, music, hum;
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
  no: () => { tone(220, 0, 0.14, { type: 'triangle', to: 180, vol: 0.22 }); tone(200, 0.13, 0.16, { type: 'triangle', to: 160, vol: 0.22 }); },
  open: () => { tone(440, 0, 0.09, { vol: 0.12 }); tone(660, 0.06, 0.1, { vol: 0.12 }); },
  buy: () => { noise(0, 0.1, 2400, 0.25); [523, 659, 784, 1047].forEach((f, i) => tone(f, 0.08 + i * 0.07, 0.2, { vol: 0.16 })); },
  paint: () => { noise(0, 0.35, 4200, 0.14); tone(700, 0.3, 0.2, { to: 1200, vol: 0.12 }); },
  light: () => tone(392, 0, 0.25, { type: 'triangle', vol: 0.3 }),
  go: () => tone(784, 0, 0.6, { type: 'triangle', vol: 0.34 }),
  turbo: () => { noise(0, 0.9, 900, 0.4); tone(200, 0, 0.7, { type: 'sawtooth', to: 800, vol: 0.07 }); },
  pad: () => tone(420, 0, 0.25, { to: 1100, vol: 0.16 }),
  slip: () => { noise(0, 0.25, 500, 0.4); tone(600, 0, 0.25, { to: 240, vol: 0.1 }); },
  bump: () => { tone(170, 0, 0.12, { type: 'triangle', to: 90, vol: 0.3 }); noise(0, 0.08, 1200, 0.15); },
  tree: () => noise(0, 0.25, 2600, 0.25),
  honk: () => { tone(392, 0, 0.16, { type: 'square', vol: 0.06 }); tone(494, 0, 0.16, { type: 'square', vol: 0.05 }); tone(392, 0.2, 0.26, { type: 'square', vol: 0.06 }); tone(494, 0.2, 0.26, { type: 'square', vol: 0.05 }); },
  pass: () => { tone(660, 0, 0.1, { vol: 0.14 }); tone(880, 0.07, 0.14, { vol: 0.14 }); },
  lap: () => [659, 784, 988].forEach((f, i) => tone(f, i * 0.09, 0.2, { type: 'triangle', vol: 0.2 })),
  coin: () => { tone(988, 0, 0.07, { vol: 0.16 }); tone(1319, 0.06, 0.22, { vol: 0.16 }); },
  cup: () => [523, 523, 659, 784, 659, 784, 1047].forEach((f, i) => { tone(f, i * 0.13, 0.3, { type: 'triangle', vol: 0.2 }); tone(f / 2, i * 0.13, 0.3, { vol: 0.12 }); }),
  done: () => [523, 659, 587, 784].forEach((f, i) => tone(f, i * 0.14, 0.25, { type: 'triangle', vol: 0.18 })),
  unlock: () => [392, 494, 587, 784, 988].forEach((f, i) => tone(f, i * 0.1, 0.35, { type: 'triangle', vol: 0.17 })),
};
const last = {};
export function play(name) {
  if (save.mute || !ctx()) return;
  const now = performance.now();                 // samme lyd højst hvert 150. ms
  if (now - (last[name] || -1e9) < 150) return;
  last[name] = now;
  S[name]();
}
export function toggleMute() {
  save.mute = !save.mute; store();
  if (ctx()) out.gain.value = save.mute ? 0 : 0.5;
  return save.mute;
}
// Motoren brummer lavt og følger farten (0 til 1). engine(null) slukker den.
export function engine(v) {
  if (v === null) { if (hum) { hum.g.gain.setTargetAtTime(0, ac.currentTime, 0.08); hum.o.stop(ac.currentTime + 0.5); hum = null; } return; }
  if (!ac || ac.state !== 'running') return;
  if (!hum) {
    const o = ac.createOscillator(), f = ac.createBiquadFilter(), g = ac.createGain();
    o.type = 'sawtooth'; f.type = 'lowpass'; f.frequency.value = 420; g.gain.value = 0; o.connect(f).connect(g).connect(out); o.start(); hum = { o, g };
  }
  hum.o.frequency.setTargetAtTime(48 + v * 74, ac.currentTime, 0.08);
  hum.g.gain.setTargetAtTime(0.03 + v * 0.05, ac.currentTime, 0.1);
}
// En lille glad melodi, der går i ring. Den er hurtigere i løbene end på kortet.
const TUNE = [392, 0, 523, 523, 659, 0, 523, 0, 587, 0, 698, 698, 587, 0, 494, 0, 523, 0, 659, 659, 784, 0, 659, 0, 698, 587, 494, 587, 523, 0, 0, 0];
const BASS = [131, 131, 147, 98, 131, 165, 98, 131];
let fast = false;
export function startMusic(race) {
  fast = race;
  if (music) return;
  let i = 0;
  const beat = () => {
    music = setTimeout(beat, fast ? 150 : 215);
    if (save.mute || document.hidden || !ac || ac.state !== 'running' || window.gemteSpil?.aaben) return;
    const f = TUNE[i % 32];
    if (f) tone(f, 0, 0.22, { type: 'triangle', vol: 0.035 });
    if (i % 4 === 0) tone(BASS[(i / 4) % 8], 0, 0.4, { vol: 0.06 });
    i++;
  };
  beat();
}
