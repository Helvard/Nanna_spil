// Alle lyde laves i browseren, så der er ingen lydfiler at hente.
const KEY = 'verden-v1';
let ac, out, stille = false;
try { stille = localStorage.getItem(KEY) === 'stille'; } catch { /* ingen lagring */ }
function tone(f, at, len, { type = 'triangle', vol = 0.14, to = f } = {}) {
  const o = ac.createOscillator(), g = ac.createGain(), t = ac.currentTime + at;
  o.type = type; o.frequency.setValueAtTime(f, t); o.frequency.exponentialRampToValueAtTime(to, t + len);
  g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + len);
  o.connect(g).connect(out); o.start(t); o.stop(t + len + 0.02);
}
const S = {
  trin: () => tone(170 + Math.random() * 40, 0, 0.05, { vol: 0.035, to: 110 }),
  plask: () => tone(300 + Math.random() * 120, 0, 0.12, { type: 'sine', vol: 0.12, to: 90 }),
  ring: () => { tone(659, 0, 0.14); tone(988, 0.08, 0.2); },
  ind: () => [523, 659, 784, 1047].forEach((f, i) => tone(f, i * 0.08, 0.25)),
  hop: () => tone(320, 0, 0.18, { to: 760 }),
  aeble: () => { tone(500, 0, 0.12, { to: 180 }); tone(150, 0.14, 0.08); },
  hjem: () => [784, 988, 1175].forEach((f, i) => tone(f, i * 0.1, 0.3, { type: 'sine' })),
  gris: () => { tone(190, 0, 0.09, { type: 'sawtooth', vol: 0.06, to: 260 }); tone(200, 0.13, 0.12, { type: 'sawtooth', vol: 0.06, to: 150 }); },
  kanin: () => { tone(1100, 0, 0.07, { type: 'sine', to: 1500 }); tone(1200, 0.1, 0.08, { type: 'sine', to: 1650 }); },
  hund: () => { tone(420, 0, 0.09, { type: 'square', vol: 0.05, to: 240 }); tone(420, 0.17, 0.1, { type: 'square', vol: 0.05, to: 230 }); },
  froe: () => { for (const i of [0, 1, 2]) tone(150, i * 0.06, 0.05, { type: 'square', vol: 0.05, to: 220 }); },
  kat: () => { tone(560, 0, 0.14, { type: 'sine', to: 900 }); tone(900, 0.13, 0.25, { type: 'sine', to: 480 }); },
  dreng: () => { tone(523, 0, 0.12); tone(659, 0.12, 0.16); },
};
// Browseren tillader først lyd, når hun har trykket på noget. Indtil da er der bare stille.
export function vaek() {
  try { if (!ac) { ac = new AudioContext(); out = ac.createGain(); out.gain.value = 0.6; out.connect(ac.destination); } if (ac.state === 'suspended') ac.resume(); } catch { ac = null; }
}
export function lyd(navn) { if (!stille && ac && ac.state === 'running') S[navn](); }
export function skiftLyd() { stille = !stille; try { localStorage.setItem(KEY, stille ? 'stille' : 'lyd'); } catch { /* samme */ } lyd('ring'); }
