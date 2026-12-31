// Bilen, traileren, de ting folk skal hente, pynt og det, der står på skærmen. Midten er (0,0).
import { el, rr, path, line, poly, at, arc, clip, heart, pen, shade, INK, TAU } from './pen.js';

// ---------- Bilen, set fra oven med fronten mod højre ----------
export const CAR_COLORS = { blue: '#4a9ae8', red: '#f0604a', green: '#5cbf62', yellow: '#f7c83c' };
export const PARKED_COLORS = { purple: '#a873d8', white: '#f1f0ea', orange: '#f7994a' };

export function car(p, bigWheels = false) {
  const k = shade(p, -0.52), l = shade(p, 0.42);
  for (const x of [-31, 31]) for (const s of [-1, 1]) {
    const w = bigWheels ? 32 : 24, h = bigWheels ? 19 : 14, y = s * (bigWheels ? 35 : 33);
    rr(x - w / 2, y - h / 2, w, h, 5.5, '#4d4856', '#2a2630');
    if (bigWheels) for (let i = -1; i < 2; i++) line([[x + i * 9, y - 6], [x + i * 9, y + 6]], '#2a2630', 3.5);
  }
  rr(-54, -32, 108, 64, 25, p, k, 3);
  clip((c) => c.roundRect(-52.5, -30.5, 105, 61, 24), () => {
    for (const s of [-1, 1]) rr(-60, s * 27 - 7, 120, 14, 0, 'rgba(20,30,70,.12)');
    rr(26, -20, 22, 40, 10, 'rgba(255,255,255,.2)');
  });
  for (const s of [-1, 1]) { el(48, s * 19, 5, 7.5, '#fff3b0', '#a07a28', 2.2); rr(-54, s * 19 - 6, 6, 12, 3, '#ff6b6b', '#96303a', 2); }
  line([[41, -9], [41, 9]], k, 2); line([[44.5, -7], [44.5, 7]], k, 2);
  rr(-37, -25, 64, 50, 17, '#3f5674', k, 2.6);
  path('M12 -22 Q27 -19 27 0 Q27 19 12 22 L10 18 L10 -18Z', '#bfe8fa'); path('M14 -14 L22 -10 L20 6 L12 8Z', 'rgba(255,255,255,.55)');
  path('M-27 -20 Q-35 -14 -35 0 Q-35 14 -27 20Z', '#9fd0ea');
  rr(-27, -21.5, 38, 43, 11, l, k, 2.4);
  heart(-8, 0, 8, '#fff', null);
  for (const s of [-1, 1]) el(20, s * 33.5, 4.5, 3.4, p, k, 2);
}
export function carShadow(bigWheels) { const g = bigWheels ? 44 : 39; rr(-54, -g, 108, g * 2, 24, 'rgba(50,40,15,.27)'); }
export function headlamps() {
  for (const s of [-1, 1]) { el(50, s * 19, 12, 13, 'rgba(255,240,140,.45)'); el(49, s * 19, 6.5, 9, '#fffbd0', '#c9971e', 2.4); }
}
// Trailer set fra oven med trækstangen mod højre.
export function trailer() {
  line([[14, 0], [34, 0]], '#3a3444', 8); line([[14, 0], [34, 0]], '#8e94a6', 4);
  for (const s of [-1, 1]) rr(-20, s * 27 - 6, 22, 12, 5, '#4d4856', '#2a2630');
  rr(-34, -26, 52, 52, 8, '#d39a5c', '#6e452a', 3);
  for (const y of [-13, 0, 13]) line([[-31, y], [15, y]], '#a9713d', 2.2);
  rr(-34, -26, 52, 52, 8, null, '#6e452a', 3);
}
export const trailerShadow = () => rr(-34, -32, 52, 64, 8, 'rgba(50,40,15,.27)');

// ---------- Ting, folk skal hen efter ----------
export const ITEMS = {
  ice() {
    at(0, -2, 0.86, () => {
      const cone = [[-13, 2], [13, 2], [0, 32]];
      poly(cone, '#f0bd74', '#8a5a2c');
      clip((c) => { c.moveTo(-13, 2); c.lineTo(13, 2); c.lineTo(0, 32); }, () => {
        for (let i = -3; i < 4; i++) { line([[i * 8 - 14, 0], [i * 8 + 8, 32]], '#cf9147', 1.6); line([[i * 8 + 14, 0], [i * 8 - 8, 32]], '#cf9147', 1.6); }
      });
      poly(cone, null, '#8a5a2c');
      path('M-19 1 C-24 -26 24 -26 19 1 Q14 8 9 3 Q4 9 -1 3 Q-7 9 -11 3 Q-16 7 -19 1Z', '#ff9cc2', '#a83f6d');
      el(-8, -11, 5, 3.2, 'rgba(255,255,255,.65)', null, 0, -0.5);
      for (const [x, y, k] of [[3, -6, '#fff'], [10, -9, '#ffe06b'], [-3, -1, '#7bc8f0'], [12, 0, '#fff']]) el(x, y, 1.6, 1.6, k);
      el(1, -22, 5.5, 5.5, '#e8384f', '#8c1c30', 2); el(-1, -24, 1.5, 1.5, '#fff');
    });
  },
  cake() {
    el(0, 17, 24, 5, '#fff', '#8a7a86', 2);
    rr(-18, -6, 36, 22, 5, '#a96a40', '#5e3520'); rr(-16.5, 4, 33, 4.5, 0, '#ffd3e2');
    path('M-19 -4 Q-20 -13 -11 -13 L11 -13 Q20 -13 19 -4 Q15 3 11 -2 Q7 4 2 -2 Q-3 4 -7 -2 Q-13 4 -19 -4Z', '#fff3f7', '#a8627e', 2);
    el(0, -18, 5.5, 5.5, '#e8384f', '#8c1c30', 2); el(-1.6, -20, 1.5, 1.5, '#fff'); for (const x of [-11, 11]) el(x, -8, 2, 2, '#ff9cc2');
  },
  book() {
    rr(-17, -21, 36, 42, 5, '#fffaf0', '#8a7a6a', 2.2); for (const x of [13, 16]) line([[x, -17], [x, 17]], '#cbbfa8', 1.3);
    rr(-19, -22, 31, 44, 5, '#5b8def', '#2d4f9c'); line([[-13, -20], [-13, 20]], '#2d4f9c', 2);
    const c = pen(); c.beginPath();
    for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 4.5 : 9.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r - 1); }
    c.closePath(); c.fillStyle = '#ffe06b'; c.fill(); c.strokeStyle = '#a8781e'; c.lineWidth = 1.8; c.stroke();
  },
  bread() {
    path('M-22 14 Q-26 -14 -10 -14 L10 -14 Q26 -14 22 14 Q0 20 -22 14Z', '#e6a95c', '#8a5426');
    el(-6, -8, 12, 4, 'rgba(255,255,255,.35)');
    for (const x of [-11, 0, 11]) line([[x - 4, 3], [x + 4, -8]], '#fbe0b0', 4.5);
  },
  carrot() {
    at(0, 1, 1, () => {
      for (const [r, k] of [[-0.5, '#62b35a'], [0.5, '#62b35a'], [0, '#7ccf6a']]) at(0, -9, 1, () => el(0, -8, 4, 9, k, '#2f7038', 2), r);
      path('M-10 -8 Q0 -14 10 -8 Q9 10 0 24 Q-9 10 -10 -8Z', '#ff9a3c', '#b3551a');
      for (const [a, b, y] of [[-8, -1, -1], [2, 8, 4], [-5, 0, 10]]) line([[a, y], [b, y]], '#cf6a1e', 2);
    }, 0.55);
  },
  fish() {
    poly([[-11, 0], [-24, -11], [-21, 0], [-24, 11]], '#5aa9d8', '#2a6590');
    path('M0 -11 Q6 -20 13 -10Z', '#5aa9d8', '#2a6590', 2);
    el(3, 0, 19, 12, '#86cdf2', '#2a6590'); el(4, 5, 12, 5, '#d8f2fd');
    arc(-2, 0, 6, -1, 1, '#4a94c4', 2); arc(-8, 0, 6, -1, 1, '#4a94c4', 2);
    el(13, -3, 3, 3.6, '#2b1d18'); el(14, -4.3, 1.1, 1.1, '#fff'); arc(17, 3, 3, 1.4, 2.8, '#2a6590', 1.8);
  },
  honey() {
    path('M-15 -10 Q-24 4 -14 19 L14 19 Q24 4 15 -10Z', '#ffc23c', '#9c6414');
    path('M-17 -11 L17 -11 Q19 -5 14 -4 Q11 6 7 -3 Q2 -2 -3 -3 Q-6 1 -9 -3 Q-19 -4 -17 -11Z', '#ffdf7a', '#9c6414', 2);
    rr(-15, -21, 30, 9, 4, '#d98a4a', '#7a4420', 2.2);
    el(1, 9, 7, 5.5, '#ffe36b', INK, 1.8); line([[0, 4], [0, 14]], INK, 2.2); line([[4, 5], [4, 13]], INK, 1.8);
    for (const s of [-0.5, 0.5]) el(1 + s * 5, 2.5, 3, 4, '#fff', INK, 1.3, s);
  },
  box() {
    rr(-20, -14, 40, 33, 4, '#d9a868', '#7d5328'); rr(-22, -18, 44, 11, 4, '#e8bd80', '#7d5328');
    rr(-4.5, -17, 9, 20, 1, '#fff0c9', '#b98a52', 1.6); heart(11, 10, 4.5, '#c4844a', null);
  },
};

// ---------- Fragt (foden ved y = 0) ----------
export const CARGO_ART = {
  fridge() {
    rr(-18, -56, 36, 55, 7, '#f4f9fc', '#6f8494', 2.8); line([[-17, -36], [17, -36]], '#6f8494', 2.2);
    line([[-11, -49], [-11, -42]], '#8ea2b2', 3.5); line([[-11, -30], [-11, -18]], '#8ea2b2', 3.5);
    rr(9, -52, 6, 47, 3, 'rgba(120,160,190,.25)'); heart(4, -22, 5, '#ff8fa3', null);
  },
  sofa() {
    for (const s of [-1, 1]) rr(s * 20 - 3, -7, 6, 7, 2, '#7a5230', INK, 1.8);
    rr(-24, -37, 48, 24, 10, '#f07a8c', '#8c2f42', 2.6); line([[0, -35], [0, -19]], '#c9566a', 2);
    rr(-24, -21, 48, 16, 5, '#ff9cab', '#8c2f42', 2.4); line([[0, -20], [0, -7]], '#c9566a', 2);
    for (const s of [-1, 1]) rr(s * 24 - 6, -26, 12, 22, 6, '#f07a8c', '#8c2f42', 2.4);
  },
  crate() {
    rr(-23, -40, 46, 39, 4, '#dba464', '#6e452a', 2.8); line([[-18, -6], [18, -35]], '#a9713d', 6);
    for (const y of [-34, -7]) line([[-20, y], [20, y]], '#b98350', 2); rr(-23, -40, 46, 39, 4, null, '#6e452a', 2.8);
  },
  barrel() {
    path('M-17 -50 Q-26 -26 -17 -2 L17 -2 Q26 -26 17 -50Z', '#cf9150', '#6e452a', 2.8);
    for (const x of [-8, 8]) path(`M${x} -48 Q${x * 1.5} -26 ${x} -3`, null, '#a9713d', 2);
    for (const y of [-38, -14]) path(`M-21 ${y} Q0 ${y + 6} 21 ${y}`, null, '#7c8798', 5);
    el(0, -50, 17, 6, '#e6b478', '#6e452a', 2.4);
  },
};

// ---------- Planter og pynt (foden ved y = 0) ----------
const trunk = (h = 22, col = '#9a6b45') => rr(-5, -h, 10, h, 3, col, '#5c4030', 2);
function crown(col, ink) {
  const b = [[-15, -30, 15], [15, -30, 15], [0, -44, 18], [0, -28, 16]];
  for (const [x, y, r] of b) el(x, y, r, r, col, ink, 4);
  for (const [x, y, r] of b) el(x, y, r - 0.5, r - 0.5, col);
  el(-7, -49, 8, 5, 'rgba(255,255,255,.3)');
}
const petals = (x, y, r, col, ink, n = 5) => { for (let i = 0; i < n; i++) el(x + Math.cos((i / n) * TAU) * r, y + Math.sin((i / n) * TAU) * r, r * 0.8, r * 0.8, col, ink, 1.4); };
const stem = (h) => { line([[0, -1], [0, -h]], '#4f9a45', 3.5); el(-6, -8, 6, 3, '#6fb84e', '#3f7a35', 1.5, 0.5); el(6, -11, 6, 3, '#6fb84e', '#3f7a35', 1.5, -0.5); };
function flag(col, k) {
  line([[-12, -1], [-12, -84]], '#6e452a', 7); line([[-12, -1], [-12, -84]], '#d39a5c', 3.5); el(-12, -87, 5, 5, '#ffd95c', '#a8781e', 2);
  path('M-9 -80 Q6 -88 26 -78 Q20 -68 26 -56 Q6 -64 -9 -54Z', col, k); heart(7, -69, 7, '#fff', null);
}
export const PLANTS = {
  tree_round() { at(0, 0, 1.4, () => { trunk(); crown('#6fb84e', '#3f7a35'); }); },
  tree_pine() {
    at(0, 0, 1.45, () => {
      trunk(12, '#8a5f3f');
      for (const [y, w, h] of [[-8, 24, 26], [-23, 20, 24], [-37, 15, 22]]) path(`M${-w} ${y} L0 ${y - h} L${w} ${y} Q0 ${y + 6} ${-w} ${y}Z`, '#4f9a5b', '#2c6139', 2.2);
    });
  },
  tree_pink() { at(0, 0, 1.6, () => { trunk(); crown('#ffb0cf', '#b3557f'); for (const [x, y] of [[-14, -31], [12, -29], [3, -45], [-2, -24], [16, -38]]) petals(x, y, 2.4, '#fff', null); }); },
  tree_orange() { at(0, 0, 1.6, () => { trunk(); crown('#6fb84e', '#3f7a35'); for (const [x, y] of [[-15, -30], [12, -25], [4, -44], [-4, -22], [18, -36]]) { el(x, y, 4.6, 4.6, '#ff9f3c', '#b3551a', 1.6); el(x - 1.4, y - 1.6, 1.2, 1.2, '#fff'); } }); },
  bush() { bushShape('#7cc05a', '#ff8fb0', 2.6); },
  berry_bush() { at(0, 0, 1.45, () => bushShape('#7cc05a', '#e8384f', 3.6)); },
  sunflower() { stem(34); petals(0, -38, 9, '#ffd23c', '#b3801a', 9); el(0, -38, 7, 7, '#8a5a34', '#5a3820', 2); },
  heart_flower() { stem(24); heart(0, -31, 9); },
  daisy() { at(-10, 0, 0.8, () => { stem(18); petals(0, -24, 7, '#fff', '#a9a2b5', 7); el(0, -24, 5, 5, '#ffc93c', '#b3801a', 1.5); }); at(10, 2, 0.8, () => { stem(24); petals(0, -30, 7, '#fff', '#a9a2b5', 7); el(0, -30, 5, 5, '#ffc93c', '#b3801a', 1.5); }); },
  banner_red() { flag('#ff6b7a', '#9c2f40'); },
  banner_green() { flag('#6cc56a', '#2f7038'); },
};
function bushShape(col, berry, r) {
  const b = [[-14, -11, 12], [14, -11, 12], [0, -17, 14]];
  for (const [x, y, q] of b) el(x, y, q, q, col, '#3f7a35', 4);
  for (const [x, y, q] of b) el(x, y, q - 0.5, q - 0.5, col);
  el(0, -7, 19, 6.5, col);
  for (const [x, y] of [[-13, -12], [3, -21], [13, -9], [-2, -9]]) el(x, y, r, r, berry);
}

// ---------- Ikoner og skærm ----------
export function wheelIcon() {
  el(0, 0, 24, 24, '#55505c', '#2e2a34', 3);
  for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line([[Math.cos(a) * 18, Math.sin(a) * 18], [Math.cos(a) * 22, Math.sin(a) * 22]], '#2e2a34', 4); }
  el(0, 0, 13, 13, '#e6e9f0', '#2e2a34');
  for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU - 0.3; el(Math.cos(a) * 7.5, Math.sin(a) * 7.5, 2, 2, '#8e94a6'); }
  el(0, 0, 3.4, 3.4, '#8e94a6'); arc(0, 0, 20, -2.6, -1.7, 'rgba(255,255,255,.35)', 3);
}
export function trailerIcon() {        // traileren set fra siden
  line([[14, 8], [34, 8]], '#3a3444', 8); line([[14, 8], [34, 8]], '#8e94a6', 4);
  rr(-34, -14, 52, 26, 5, '#d39a5c', '#6e452a', 3); for (const y of [-5, 4]) line([[-30, y], [14, y]], '#a9713d', 2);
  at(-8, 14, 0.5, wheelIcon);
}
export function lightsIcon() {
  for (const [x, y, a, b] of [[14, 0, 34, 0], [13, -11, 31, -20], [13, 11, 31, 20]]) line([[x, y], [a, b]], '#ffc93c', 6);
  path('M4 -18 Q-32 -18 -32 0 Q-32 18 4 18Z', '#8e94a6', '#3a3444', 3); el(3, 0, 8, 18, '#fff6b0', '#a07a28', 2.6); el(1, -7, 3, 5, '#fff');
}
export function arrow() {
  path('M-25 -9 Q-25 -11 -22 -11 L2 -11 L2 -21 Q2 -26 7 -23 L31 -4 Q35 0 31 4 L7 23 Q2 26 2 21 L2 11 L-22 11 Q-25 11 -25 9Z', '#ffc93c', '#a8661a', 3.2);
  line([[-18, -5], [4, -5]], 'rgba(255,255,255,.65)', 3.5);
}
export function ring() {
  el(0, 0, 57, 28, null, 'rgba(255,255,255,.95)', 6); el(0, 0, 49, 22, 'rgba(255,190,60,.22)', '#ff9f1c', 4);
}
export const bubble = () => path('M-34 -14 Q-34 -34 -14 -34 L14 -34 Q34 -34 34 -14 L34 10 Q34 30 14 30 L9 30 L0 42 L-9 30 L-14 30 Q-34 30 -34 10Z', '#fffaf0', '#c9a06a', 3);
export function panel(w, h) { rr(-w / 2, -h / 2 + 4, w, h, 17, 'rgba(90,65,35,.35)'); rr(-w / 2, -h / 2, w, h, 17, '#fffaf0', '#c9a06a', 3.5); }
export const tile = (fill, stroke) => rr(-32, -32, 64, 64, 14, fill, stroke, 2);
export function signBoard() {
  for (const s of [-1, 1]) line([[s * 20, -31], [s * 20, -24]], INK, 2.5);
  rr(-31, -26, 62, 54, 11, '#c48a52', '#6e452a', 2.8); rr(-25, -20, 50, 42, 7, '#fffaee', '#a8794a', 1.8);
}
const finger = () => path('M-7 4 V-24 Q-7 -31 0 -31 Q7 -31 7 -24 V-3 Q22 -4 26 3 Q29 8 27 20 Q24 36 8 37 Q-6 38 -13 26 L-23 12 Q-26 5 -20 3 Q-14 2 -7 10Z', '#fff', '#5b6675', 3.5);
export const KEYS = {
  key_space() { rr(-58, -16, 116, 38, 9, '#8d97a5'); rr(-58, -21, 116, 36, 9, '#fff', '#8d97a5', 3); line([[-16, -3], [-16, 3], [16, 3], [16, -3]], '#8d97a5', 3.5); },
  key_arrows() {
    for (const [x, y, r] of [[0, -20, 0], [0, 19, 2], [-39, 19, 3], [39, 19, 1]]) {
      rr(x - 17, y - 14, 34, 34, 8, '#8d97a5'); rr(x - 17, y - 18, 34, 33, 8, '#fff', '#8d97a5', 3);
      at(x, y - 2, 1, () => poly([[0, -8], [8, 5], [-8, 5]], '#5b6675'), (r * Math.PI) / 2);
    }
  },
  // Fingeren på iPad: et tryk, og et træk i alle retninger.
  touch_tap() { el(0, -25, 21, 19, 'rgba(255,159,28,.45)', '#ff9f1c', 4); finger(); },
  touch_drag() {
    for (const [x, y, r] of [[0, -39, 0], [47, 4, 1], [-47, 4, 3]]) at(x, y, 1, () => poly([[0, -6], [10, 7], [-10, 7]], '#ff9f1c', '#fff', 2), (r * Math.PI) / 2);
    at(0, 6, 0.95, finger);
  },
  ctrl_button() { el(0, 6, 40, 17, '#5b6675'); el(0, 2, 30, 14, '#2f8a45'); el(0, -5, 30, 14, '#5cc46f', '#2f8a45', 3); el(-9, -9, 9, 3, '#c4f0c4'); },
  ctrl_stick() {
    el(0, 24, 40, 17, '#8d97a5'); el(0, 20, 40, 17, '#fff', '#8d97a5', 3); line([[0, 18], [0, -6]], '#5b6675', 8); el(0, -10, 15, 14, '#5b6675'); el(-5, -15, 4, 3, '#aab3c0');
    for (const [x, y, r] of [[0, -35, 0], [54, 6, 1], [-54, 6, 3]]) at(x, y, 1, () => poly([[0, -7], [9, 6], [-9, 6]], '#ff9f1c'), (r * Math.PI) / 2);
  },
};
export function bigHeart(empty) { heart(0, 0, 15, ...(empty ? ['#e3d9c8', '#bcae98'] : [])); }

// Små stykker til støv, blade, konfetti og sommerfugle. De hvide farves i spillet.
export const BITS = {
  puff() { el(0, 0, 9, 8.5, '#ffffff'); },
  leaf() { path('M-9 0 Q0 -8 9 0 Q0 8 -9 0Z', '#6fb84e', '#3f7a35', 1.6); },
  confetti() { rr(-5, -3.5, 10, 7, 2, '#ffffff'); },
  wing() { el(5, -3, 6.5, 7.5, '#ffffff', 'rgba(70,50,90,.75)', 1.8, 0.5); el(4, 6, 4.5, 5, '#ffffff', 'rgba(70,50,90,.75)', 1.6, 0.3); },
  wing_body() { line([[0, -6], [0, 8]], INK, 3); },
  crumb() { el(0, 0, 3.5, 3, '#f0c98a', '#b3834a', 1); },
  honk() { rr(-9, -3.5, 18, 7, 3.5, '#ffffff', '#c9a06a', 1.8); },
};
