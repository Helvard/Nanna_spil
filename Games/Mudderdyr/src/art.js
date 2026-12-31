// Al grafik tegnes her i kode og lægges i ét stort billede (et atlas), når spillet starter.
// Hver tegning får sit eget lille felt med (0,0) i midten.
const TAU = Math.PI * 2;
const INK = '#4a3428';

export function shade(hex, f) {          // f < 0 mørkere, f > 0 lysere
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return '#' + c.map((v) => v.toString(16).padStart(2, '0')).join('');
}
function el(c, x, y, rx, ry, fill, stroke, lw = 2.5, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function poly(c, pts, fill, stroke, lw = 2.5) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath();
  c.lineJoin = 'round';
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function line(c, pts, stroke, lw) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y)));
  c.lineCap = c.lineJoin = 'round'; c.strokeStyle = stroke; c.lineWidth = lw; c.stroke();
}
function round(c, x, y, w, h, r, fill, stroke, lw = 3) {
  c.beginPath(); c.roundRect(x, y, w, h, r);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function star(c, x, y, r, fill, stroke, lw = 3, n = 5, inner = 0.5) {
  const p = [];
  for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, q = i % 2 ? r * inner : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); }
  poly(c, p, fill, stroke, lw);
}
function heart(c, x, y, s, fill, stroke) {
  c.beginPath(); c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  c.fillStyle = fill; c.fill(); if (stroke) { c.strokeStyle = stroke; c.lineWidth = 2.5; c.stroke(); }
}
function drop(c, x, y, s, fill, stroke, lw = 2.5) {
  c.beginPath(); c.moveTo(x, y - s * 1.25);
  c.bezierCurveTo(x + s * 0.5, y - s * 0.5, x + s * 0.85, y - s * 0.1, x + s * 0.85, y + s * 0.25);
  c.arc(x, y + s * 0.25, s * 0.85, 0, Math.PI);
  c.bezierCurveTo(x - s * 0.85, y - s * 0.1, x - s * 0.5, y - s * 0.5, x, y - s * 1.25);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.lineJoin = 'round'; c.stroke(); }
}
function eyes(c, o = {}) {
  const { x = 10, y = -10, r = 5, white = false } = o;
  for (const s of [-1, 1]) {
    if (white) el(c, s * x, y, r * 1.6, r * 1.7, '#fff', INK, 1.5);
    el(c, s * x, y, r, r * 1.15, '#2b1d18');
    el(c, s * x + r * 0.3, y - r * 0.4, r * 0.38, r * 0.38, '#fff');
  }
}
function smile(c, y, w = 6, open = false) {
  c.beginPath();
  if (open) { c.arc(0, y, w, 0, Math.PI); c.closePath(); c.fillStyle = '#8c2f39'; c.fill(); }
  else c.arc(0, y, w, 0.15 * Math.PI, 0.85 * Math.PI);
  c.strokeStyle = INK; c.lineWidth = 2; c.lineCap = 'round'; c.stroke();
}
function cheeks(c, y, x = 17, col = 'rgba(255,110,120,.45)') { for (const s of [-1, 1]) el(c, s * x, y, 4.5, 3.2, col); }

// ---------- Mudderdyrene ----------
// Fælles krop og hoved. Hvert dyr er en håndfuld valg plus eventuelle ekstra streger.
const LOOK = {
  mouse:   { c: '#b9b4c4', belly: '#e9e4ee', ear: 'big', inner: '#f3b6c4', nose: '#e8798f', tail: 'thin', whiskers: 1 },
  bunny:   { c: '#f4ebe1', belly: '#ffffff', ear: 'long', inner: '#f7b9c5', nose: '#e8798f', tail: 'puff', teeth: 1 },
  pig:     { c: '#f7a8b8', belly: '#fbc9d3', ear: 'flop', inner: '#ee8aa0', snout: '#f07f98', tail: 'thin' },
  cat:     { c: '#f2a04a', belly: '#fde3bf', ear: 'point', inner: '#f9c7a8', nose: '#d9596a', tail: 'long', stripes: '#cf7a2a', whiskers: 1 },
  dog:     { c: '#d9a066', belly: '#f8e7cf', ear: 'hang', earc: '#8a5a3a', muzzle: '#f8e7cf', nose: '#3b2a24', tail: 'long', patch: '#8a5a3a', tongue: 1 },
  bear:    { c: '#9a6b45', belly: '#d9b58c', ear: 'round', inner: '#d9b58c', muzzle: '#e5c69f', nose: '#3b2a24', tail: null },
  hippo:   { c: '#9d92c9', belly: '#c4bce3', ear: 'tiny', inner: '#e3b5d0', hippo: 1, tail: null },
  panda:   { c: '#ffffff', belly: '#ffffff', ear: 'round', earc: '#3a3540', inner: '#3a3540', muzzle: '#ffffff', nose: '#2b2430', limbs: '#3a3540', eyepatch: '#3a3540' },
  lion:    { c: '#f6c04f', belly: '#fde7b3', ear: 'round', inner: '#fbe0a0', muzzle: '#fff0cf', nose: '#8a4a2a', mane: '#d9772b', tail: 'long' },
  fox:     { c: '#ec7436', belly: '#fff3e6', ear: 'point', inner: '#4a3428', mask: '#fff3e6', nose: '#2b1d18', tail: 'fox' },
  penguin: { c: '#3d4a6b', belly: '#ffffff', ear: null, face: '#ffffff', beak: '#f7a823', limbs: '#f7a823', flippers: 1, scarf: '#e2495b' },
  unicorn: { c: '#fdf7ff', belly: '#ffffff', ear: 'point', inner: '#f9c7e0', muzzle: '#fde4f0', nostrils: 1, horn: 1, rainbow: 1, tail: 'rainbow' },
  dragon:  { c: '#5cc48a', belly: '#fbe9a0', ear: null, muzzle: '#8be0ae', nostrils: 1, spikes: '#f2a93b', wings: '#f7c65a', horns: 1, tail: 'dragon' },
  // Verden 2
  mole:     { c: '#76697f', belly: '#a598ae', ear: null, limbs: '#f3b6c4', claws: 1, muzzle: '#a598ae', bignose: '#f07f98', teeth: 1, tail: null },
  hedgehog: { c: '#f3d8b6', belly: '#fdf0dc', ear: 'tiny', inner: '#e9b78d', quills: '#8a6244', nose: '#3b2a24', tail: null },
  turtle:   { c: '#9ad46f', belly: '#f4e7a6', ear: null, shell: '#4f9a5b', nostrils: 1, tail: null },
  duck:     { c: '#ffffff', belly: '#ffffff', ear: null, beak: '#f7a823', bill: 1, limbs: '#f7a823', flippers: 1, bow: '#ff8fa3', tail: 'puff' },
  duckling: { c: '#ffe06b', belly: '#fff0ab', ear: null, beak: '#f59331', bill: 1, limbs: '#f59331', flippers: 1, tuft: '#ffe06b', tail: null },
  kangaroo: { c: '#cf9159', belly: '#f3d9b5', ear: 'long', inner: '#f7b9a5', muzzle: '#f3d9b5', nose: '#3b2a24', tail: 'long', pouch: 1 },
  joey:     { c: '#dfa56c', belly: '#f8e4c6', ear: 'long', inner: '#f7b9a5', muzzle: '#f8e4c6', nose: '#3b2a24', tail: 'long' },
  zebra:    { c: '#ffffff', belly: '#ffffff', ear: 'point', inner: '#e7b8c4', muzzle: '#4a4350', darkmuzzle: 1, nostrils: 1, zebra: '#3a3540', tail: 'thin' },
  koala:    { c: '#a9b2c2', belly: '#eef1f6', ear: 'big', inner: '#f5e4ea', bignose: '#4a4556', tail: null },
  giraffe:  { c: '#f9cf62', belly: '#fdeab0', ear: 'flop', inner: '#f3b98a', knobs: '#a5653a', dots: '#c98440', muzzle: '#fdeab0', nostrils: 1, tail: 'thin' },
  peacock:  { c: '#3b86d6', belly: '#6fc0ea', ear: null, fan: 1, beak: '#f7a823', limbs: '#f7a823', flippers: 1, crest: '#2fb39a', tail: null },
  dino:     { c: '#6fa3e0', belly: '#e3ecb8', ear: null, muzzle: '#94bdec', nostrils: 1, plates: '#f2805f', fangs: 1, dots: '#5285c4', tail: 'dino' },
  mammoth:  { c: '#9a5f3c', belly: '#c08a5e', ear: 'round', inner: '#c08a5e', trunk: 1, fur: '#7a452a', tail: null },
};
const RAINBOW = ['#ff7b8a', '#ffb45c', '#ffe06b', '#7bd88f', '#6cc5f0', '#b48cf0'];

function animal(c, type) {
  const o = LOOK[type], b = o.c, ink = shade(b, -0.55), limb = o.limbs || shade(b, -0.08);
  c.lineCap = 'round';
  // hale og vinger bagest
  if (o.tail === 'thin') { c.beginPath(); c.moveTo(18, 28); c.bezierCurveTo(34, 32, 28, 10, 39, 14); c.strokeStyle = ink; c.lineWidth = 6; c.stroke(); c.strokeStyle = shade(b, -0.05); c.lineWidth = 2.5; c.stroke(); }
  if (o.tail === 'long') { c.beginPath(); c.moveTo(16, 30); c.bezierCurveTo(38, 32, 34, 14, 38, 6); c.strokeStyle = ink; c.lineWidth = 11; c.stroke(); c.strokeStyle = b; c.lineWidth = 6.5; c.stroke(); if (o.mane) el(c, 38, 4, 6, 7, o.mane, ink, 2); }
  if (o.tail === 'puff') el(c, 21, 28, 8, 8, '#fff', ink, 2);
  if (o.tail === 'fox') { el(c, 30, 18, 10, 19, b, ink, 2.5, 0.5); el(c, 36, 6, 6, 8, '#fff3e6', ink, 2, 0.5); }
  if (o.tail === 'rainbow') RAINBOW.forEach((r, i) => { c.beginPath(); c.moveTo(14, 26); c.bezierCurveTo(30 + i * 1.5, 14 + i * 2, 38, 26 + i * 2, 33 + i, 36 + i * 0.5); c.strokeStyle = r; c.lineWidth = 3.6; c.stroke(); });
  if (o.fan) for (let i = 0; i < 9; i++) { const a = Math.PI * (1.02 + i * 0.12), x = Math.cos(a) * 34, y = 6 + Math.sin(a) * 42; el(c, x, y, 8.5, 17, '#2fb39a', ink, 2, a + Math.PI / 2); el(c, x * 1.1, y - 3, 5, 6, '#ffd95c'); el(c, x * 1.1, y - 3, 2.8, 3.4, '#5a4bc0'); }
  if (o.tail === 'dino') { poly(c, [[8, 38], [28, 33], [42, 16], [37, 36], [16, 43]], b, ink); for (const [x, y] of [[30, 27], [37, 19]]) poly(c, [[x - 4, y + 3], [x + 3, y - 9], [x + 5, y]], o.plates, ink, 1.8); }
  if (o.shell) { el(c, 0, 17, 32, 27, o.shell, ink, 3); for (const [x, y] of [[-22, 6], [22, 6], [-25, 24], [25, 24]]) el(c, x, y, 5, 6, shade(o.shell, 0.25)); }
  if (o.quills) { const p = []; for (let i = 0; i <= 30; i++) { const a = Math.PI * (0.8 + (i / 30) * 1.4), q = i % 2 ? 30 : 41; p.push([Math.cos(a) * q, 2 + Math.sin(a) * q]); } poly(c, p, o.quills, ink, 2.5); }
  if (o.tail === 'dragon') { poly(c, [[10, 38], [30, 32], [40, 20], [36, 36], [16, 42]], b, ink); poly(c, [[34, 22], [44, 10], [45, 26]], o.spikes, ink, 2); }
  if (o.wings) for (const s of [-1, 1]) poly(c, [[s * 14, 14], [s * 36, -4], [s * 41, 12], [s * 33, 13], [s * 32, 23], [s * 24, 20], [s * 16, 28]], o.wings, ink);
  // fødder, krop, mave, arme
  for (const s of [-1, 1]) el(c, s * 10, 39, 9, 5.5, limb, ink);
  el(c, 0, 22, 21, 18, b, ink);
  el(c, 0, 25, 13, 12, o.belly);
  for (const s of [-1, 1]) o.flippers ? el(c, s * 21, 20, 5.5, 13, b, ink, 2.5, s * -0.45) : el(c, s * 18, 19, 5.5, 8.5, limb, ink, 2.5, s * 0.6);
  if (o.shell) { c.beginPath(); for (const y of [19, 27]) { c.moveTo(-11, y); c.lineTo(11, y); } c.moveTo(0, 14); c.lineTo(0, 36); c.strokeStyle = shade(o.belly, -0.2); c.lineWidth = 1.8; c.stroke(); }
  if (o.pouch) { c.beginPath(); c.arc(0, 23, 11, 0, Math.PI); c.closePath(); c.fillStyle = shade(o.belly, -0.12); c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke(); el(c, 0, 21, 6, 5, '#dfa56c', ink, 1.8); for (const q of [-1, 1]) { el(c, q * 3.6, 14.5, 1.8, 4, '#dfa56c', ink, 1.4); el(c, q * 2.2, 20, 1, 1.2, '#2b1d18'); } }
  if (o.claws) for (const s of [-1, 1]) for (const q of [-3, 0, 3]) line(c, [[s * 21 + q, 25], [s * 22 + q * 1.3, 30]], '#fff', 2.2);
  // bag hovedet
  if (o.plates) poly(c, [[-20, -24], [-16, -40], [-8, -31], [0, -47], [8, -31], [16, -40], [20, -24]], o.plates, ink);
  if (o.knobs) for (const s of [-1, 1]) { line(c, [[s * 8, -28], [s * 10, -41]], ink, 7); line(c, [[s * 8, -28], [s * 10, -41]], b, 3.5); el(c, s * 10, -43, 4.6, 4.6, o.knobs, ink, 2); }
  if (o.crest) for (const x of [-7, 0, 7]) { line(c, [[x * 0.4, -30], [x, -42]], ink, 2); el(c, x, -44, 3.4, 3.4, o.crest, ink, 1.8); }
  if (o.tuft) for (const [x, q] of [[-3, -0.5], [3, 0.4]]) el(c, x, -33, 3, 7, o.tuft, ink, 2, q);
  if (o.zebra) poly(c, [[-7, -28], [-8, -42], [-2, -37], [0, -46], [3, -37], [8, -42], [7, -28]], o.zebra, ink, 2);
  if (o.mane) { for (let i = 0; i < 14; i++) { const a = (i / 14) * TAU; el(c, Math.cos(a) * 26, -9 + Math.sin(a) * 23, 9.5, 9.5, o.mane, ink, 2.5); } el(c, 0, -9, 27, 24, o.mane); }
  if (o.spikes) poly(c, [[-14, -26], [-9, -40], [-4, -30], [0, -45], [4, -30], [9, -40], [14, -26]], o.spikes, ink);
  if (o.horns) for (const s of [-1, 1]) poly(c, [[s * 16, -24], [s * 27, -40], [s * 24, -20]], '#fff3d6', ink);
  const ec = o.earc || b, ei = o.inner;
  for (const s of [-1, 1]) {
    if (o.ear === 'big') { el(c, s * 21, -28, 13, 13, ec, ink); el(c, s * 21, -27, 7.5, 7.5, ei); }
    if (o.ear === 'round') { el(c, s * 20, -27, 9.5, 9.5, ec, ink); el(c, s * 20, -26, 5, 5, ei); }
    if (o.ear === 'tiny') { el(c, s * 19, -29, 6, 6.5, ec, ink); el(c, s * 19, -28.5, 3, 3, ei); }
    if (o.ear === 'point') { poly(c, [[s * 7, -27], [s * 24, -42], [s * 26, -15]], ec, ink); poly(c, [[s * 13, -27], [s * 21.5, -35], [s * 22, -20]], ei); }
    if (o.ear === 'long') { el(c, s * 11, -37, 7, 17, ec, ink, 2.5, s * 0.18); el(c, s * 11, -36, 3.2, 11, ei, null, 0, s * 0.18); }
    if (o.ear === 'flop') { el(c, s * 20, -26, 8, 10, ec, ink, 2.5, s * 0.7); el(c, s * 20.5, -25, 4, 6, ei, null, 0, s * 0.7); }
  }
  // hoved
  el(c, 0, -9, 27, 23, b, ink);
  el(c, -9, -21, 9, 5, 'rgba(255,255,255,.35)', null, 0, -0.4);
  if (o.stripes) for (const x of [-7, 0, 7]) line(c, [[x, -30], [x * 0.8, -23]], o.stripes, 3.5);
  if (o.quills) { c.save(); c.beginPath(); c.ellipse(0, -9, 25.7, 21.7, 0, 0, TAU); c.clip(); poly(c, [[-30, -8], [-22, -16], [-17, -13], [-12, -22], [-6, -17], [0, -24], [6, -17], [12, -22], [17, -13], [22, -16], [30, -8], [30, -40], [-30, -40]], o.quills); c.restore(); }
  if (o.zebra) for (const s of [-1, 1]) for (const [x, y, w] of [[26, -14, 11], [26, -5, 9], [13, -29, 5]]) line(c, x > 20 ? [[s * x, y], [s * (x - w), y + 1.5]] : [[s * x, y], [s * (x - 2.5), y + 6]], o.zebra, 3.6);
  if (o.dots) for (const [x, y, q] of [[-18, -20, 4.5], [17, -22, 5], [0, -27, 4], [-23, -7, 3.5], [23, -8, 3.5]]) el(c, x, y, q, q * 0.85, o.dots);
  if (o.fur) { poly(c, [[-20, -22], [-17, -38], [-10, -32], [-3, -44], [3, -34], [11, -40], [13, -30], [20, -22], [9, -17], [2, -21], [-6, -16], [-12, -20]], o.fur, ink, 2); }
  if (o.patch) { c.save(); c.beginPath(); c.ellipse(0, -9, 25.7, 21.7, 0, 0, TAU); c.clip(); el(c, 14, -15, 13, 14, o.patch); c.restore(); }
  if (o.face) { for (const s of [-1, 1]) el(c, s * 8, -7, 11, 13, o.face); el(c, 0, 0, 14, 10, o.face); }
  if (o.mask) { c.save(); c.beginPath(); c.ellipse(0, -9, 25.7, 21.7, 0, 0, TAU); c.clip(); for (const s of [-1, 1]) el(c, s * 17, 5, 17, 12, o.mask); c.restore(); }
  if (o.ear === 'hang') for (const s of [-1, 1]) el(c, s * 26, -8, 7.5, 16, o.earc, ink, 2.5, s * -0.18);
  if (o.eyepatch) for (const s of [-1, 1]) el(c, s * 11, -9, 8, 9, o.eyepatch, null, 0, s * 0.5);
  if (o.rainbow) { RAINBOW.forEach((r, i) => el(c, -17 + i * 5.5, -28 + Math.abs(i - 2.5) * 1.8, 5.5, 7, r, null)); }
  if (o.horn) { poly(c, [[-5, -31], [0, -47], [5, -31]], '#ffd95c', '#b98a1e', 2); line(c, [[-3, -35], [3, -37]], '#b98a1e', 1.5); }
  if (o.hippo) {
    el(c, 0, 5, 27, 15, shade(b, 0.18), ink);
    for (const s of [-1, 1]) { el(c, s * 10, -1, 3, 2.4, ink); poly(c, [[s * 9, 12], [s * 15, 12], [s * 14, 19], [s * 10, 19]], '#fff', ink, 1.5); }
    c.beginPath(); c.arc(0, 2, 15, 0.22 * Math.PI, 0.78 * Math.PI); c.strokeStyle = ink; c.lineWidth = 2.2; c.stroke();
  } else if (o.snout) {
    el(c, 0, -1, 11, 8, o.snout, ink, 2); for (const s of [-1, 1]) el(c, s * 4, -1, 1.9, 2.7, ink);
    smile(c, 5, 6);
  } else if (o.trunk) {
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 8, 3); c.bezierCurveTo(s * 13, 22, s * 27, 22, s * 27, 7); c.strokeStyle = ink; c.lineWidth = 8.5; c.stroke(); c.strokeStyle = '#fff6df'; c.lineWidth = 5; c.stroke(); }
    c.beginPath(); c.moveTo(0, -3); c.bezierCurveTo(-1, 18, 0, 25, 10, 24); c.strokeStyle = ink; c.lineWidth = 14; c.stroke(); c.strokeStyle = b; c.lineWidth = 9.5; c.stroke(); el(c, 0, -4, 7, 5, b);
    for (const y of [6, 12, 18]) line(c, [[-3, y], [3, y]], ink, 1.4);
  } else if (o.bill) {
    el(c, 0, 0, 13, 6.5, o.beak, '#b06f10', 2); line(c, [[-10, 0.5], [0, 2.5], [10, 0.5]], '#b06f10', 1.8);
  } else if (o.beak) {
    poly(c, [[-7, -5], [7, -5], [0, 5]], o.beak, '#b06f10', 2);
  } else {
    if (o.muzzle) el(c, 0, 1, 13, 9.5, o.muzzle);
    if (o.bignose) { el(c, 0, -3, 7, o.claws ? 5.5 : 9, o.bignose, ink, 2); el(c, -2, -6, 2, 1.6, 'rgba(255,255,255,.6)'); smile(c, o.claws ? 2 : 5, 5); if (o.claws) round(c, -3, 6.5, 6, 5, 1, '#fff', INK, 1.2); }
    else if (o.nostrils) { for (const s of [-1, 1]) el(c, s * 5, -2, 1.7, 1.7, o.darkmuzzle ? '#fff' : ink); if (o.darkmuzzle) { c.beginPath(); c.arc(0, 1, 6, 0.15 * Math.PI, 0.85 * Math.PI); c.strokeStyle = '#fff'; c.lineWidth = 2; c.stroke(); } else smile(c, 1, 6.5, type === 'dragon' || type === 'dino'); if (o.fangs) for (const s of [-1, 1]) poly(c, [[s * 5.5, 1], [s * 2, 1], [s * 3.8, 5]], '#fff', INK, 1); }
    else {
      if (o.tongue) el(c, 0, 9, 3.6, 5, '#f07f8f', INK, 1.5);
      el(c, 0, -3, 4.2, 3, o.nose);
      for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 4, 1, 4, 0.1 * Math.PI, 0.9 * Math.PI); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); }
      if (o.teeth) round(c, -3, 4, 6, 5, 1, '#fff', INK, 1.2);
    }
    if (o.whiskers) for (const s of [-1, 1]) { line(c, [[s * 15, -1], [s * 27, -4]], ink, 1.5); line(c, [[s * 15, 3], [s * 27, 4]], ink, 1.5); }
  }
  if (o.scarf) { round(c, -18, 9, 36, 8, 4, o.scarf, shade(o.scarf, -0.4), 2); round(c, 7, 13, 8, 15, 3, o.scarf, shade(o.scarf, -0.4), 2); }
  if (o.bow) { for (const s of [-1, 1]) poly(c, [[s * 1 + 14, -29], [s * 11 + 14, -36], [s * 11 + 14, -23]], o.bow, shade(o.bow, -0.4), 2); el(c, 14, -29.5, 3.4, 3.4, o.bow, shade(o.bow, -0.4), 2); }
  cheeks(c, -1, 19);
}
const eyeOpts = (t) => (t === 'hippo' ? { x: 11, y: -17, r: 4.6 } : t === 'panda' ? { x: 10, y: -10, r: 4, white: true } : t === 'penguin' ? { x: 9, y: -11, r: 4.4 } : { x: 11, y: -11, r: 4.8 });

const MUD = '#7a5233';
// Pletter i faste positioner; flere pletter = mere mudder.
const BLOTS = [[-15, -20, 12], [13, 25, 12], [18, -2, 9], [-12, 20, 11], [6, -26, 9], [-22, -2, 9], [2, 8, 11], [22, -22, 10], [-4, 36, 10], [20, 34, 9]];

function muddy(c, type, stage, S) {      // stage 0 = ren, 3 = helt til i mudder
  animal(c, type);
  if (stage) {
    c.save(); c.globalCompositeOperation = 'source-atop';
    if (stage === 3) {
      const g = c.createLinearGradient(0, -50, 0, 46); g.addColorStop(0, '#94673f'); g.addColorStop(1, '#5f3d25');
      c.fillStyle = g; c.fillRect(-60, -60, 120, 120);
      for (const [x, y, r] of BLOTS) el(c, x, y, r * 0.75, r * 0.6, 'rgba(255,220,170,.13)');
    } else {
      for (const [x, y, r] of BLOTS.slice(0, stage === 2 ? 9 : 4)) {
        const k = stage === 2 ? 1.25 : 0.8;
        el(c, x, y, r * k + 1.6, r * k * 0.86 + 1.6, '#56361f'); el(c, x, y, r * k, r * k * 0.86, MUD); el(c, x - 2, y - 3, r * k * 0.4, r * k * 0.22, 'rgba(255,225,180,.25)');
      }
    }
    c.restore();
    if (stage === 3 && (type === 'pig' || type === 'hippo')) { const h = type === 'hippo'; el(c, 0, h ? 5 : -1, h ? 25 : 11, h ? 13 : 8, '#a87a50', '#56361f', 2); for (const q of [-1, 1]) el(c, q * (h ? 10 : 4), h ? 0 : -1, 2.2, 2.8, '#4a2e1a'); }
    else if (stage === 3) for (const [x, y] of [[-16, 8], [0, 12], [15, 9]]) { el(c, x, y + 3, 3.4, 6, '#6b452a'); }
  }
  eyes(c, stage === 3 ? { ...eyeOpts(type), white: true, r: 4.2 } : eyeOpts(type));
}
function mudBlob(c) {                    // det hemmelige dyr: en stor mudderklump
  const g = c.createLinearGradient(0, -46, 0, 46); g.addColorStop(0, '#9c6d43'); g.addColorStop(1, '#583820');
  c.beginPath(); c.moveTo(-40, 42);
  c.bezierCurveTo(-48, 10, -36, -6, -28, -18); c.bezierCurveTo(-22, -46, 22, -48, 28, -18); c.bezierCurveTo(38, -4, 48, 12, 40, 42);
  c.quadraticCurveTo(28, 36, 20, 43); c.quadraticCurveTo(8, 36, 0, 43); c.quadraticCurveTo(-12, 36, -20, 43); c.quadraticCurveTo(-30, 37, -40, 42);
  c.fillStyle = g; c.fill(); c.strokeStyle = '#442a17'; c.lineWidth = 3; c.stroke();
  el(c, -12, -28, 10, 5, 'rgba(255,225,180,.25)', null, 0, -0.4);
  for (const [x, y, r] of [[-24, 18, 7], [22, 8, 6], [6, 28, 8], [26, 28, 5]]) el(c, x, y, r, r * 0.7, 'rgba(60,35,15,.35)');
  eyes(c, { x: 11, y: -12, r: 5, white: true });
  star(c, 0, 14, 11, '#ffd95c', '#b98a1e', 2.5);
}

// ---------- Vaskedyrene ----------
function base(c) { el(c, 0, 40, 36, 11, 'rgba(50,60,30,.22)'); el(c, 0, 37, 33, 11, '#e9d8b4', '#a88b5c', 2.5); el(c, 0, 35, 28, 8, '#f8ecd2'); }
const HELPERS = {
  frog(c) {
    base(c);
    const g = '#7cc653', ink = '#3f7a2a';
    for (const s of [-1, 1]) { el(c, s * 20, 27, 11, 9, g, ink, 2.5, s * 0.4); el(c, s * 14, 35, 9, 4, g, ink); }
    el(c, 0, 17, 21, 19, g, ink); el(c, 0, 21, 14, 14, '#e4f5c0');
    for (const s of [-1, 1]) { el(c, s * 14, -25, 11, 11, g, ink); }
    el(c, 0, -8, 28, 19, g, ink);
    for (const s of [-1, 1]) { el(c, s * 14, -25, 9.4, 9.4, g); el(c, s * 14, -25, 7, 7.5, '#fff', ink, 1.5); el(c, s * 14, -24, 4, 4.6, '#2b1d18'); el(c, s * 14 + 1.4, -26, 1.5, 1.5, '#fff'); }
    c.beginPath(); c.arc(0, -10, 15, 0.12 * Math.PI, 0.88 * Math.PI); c.strokeStyle = ink; c.lineWidth = 2.5; c.stroke(); cheeks(c, -4, 21);
    // sæbeboblepind
    line(c, [[24, 28], [32, 4]], '#d9596a', 4); el(c, 34, -5, 8, 8, 'rgba(170,225,250,.65)', '#d9596a', 3);
  },
  octo(c) {
    base(c);
    const g = '#ee7fae', ink = '#9c3468';
    for (const [x, r] of [[-26, -0.9], [-15, -0.4], [15, 0.4], [26, 0.9]]) { el(c, x, 25, 7, 13, g, ink, 2.5, r); }
    for (const x of [-7, 7]) el(c, x, 29, 6.5, 11, g, ink);
    el(c, 0, -6, 28, 28, g, ink); c.save(); c.beginPath(); c.rect(-24, 10, 48, 14); c.clip(); el(c, 0, -5, 26, 26, g); c.restore();
    el(c, -10, -23, 9, 6, 'rgba(255,255,255,.4)', null, 0, -0.5);
    for (const [x, y] of [[-28, 31], [28, 31], [-15, 32], [15, 32]]) el(c, x, y, 2.2, 2.2, '#ffd0e2');
    eyes(c, { x: 10, y: -5, r: 5.4 }); smile(c, 3, 6.5, true); cheeks(c, 4, 18);
    // badehætte
    c.beginPath(); c.arc(0, -10, 25, 1.1 * Math.PI, 1.9 * Math.PI); c.closePath(); c.fillStyle = '#6cc5f0'; c.fill(); c.strokeStyle = '#2f7ea8'; c.lineWidth = 2.5; c.stroke();
    for (const [x, y] of [[-10, -25], [3, -29], [13, -23]]) el(c, x, y, 2.6, 2.6, '#fff');
  },
  sheep(c) {
    base(c);
    for (const s of [-1, 1]) round(c, s * 11 - 4.5, 24, 9, 15, 4, '#5b4a50', '#3a2d32', 2);
    const wool = [[-21, 8, 12], [21, 8, 12], [-14, 22, 12], [14, 22, 12], [0, 25, 12], [-22, -4, 10], [22, -4, 10]];
    for (const [x, y, r] of wool) el(c, x, y, r, r, '#fff', '#a9a2b5'); for (const [x, y, r] of wool) el(c, x, y, r - 1.6, r - 1.6, '#fff'); el(c, 0, 8, 22, 18, '#fff');
    for (const s of [-1, 1]) el(c, s * 23, -14, 10, 5.5, '#6d5a61', '#3a2d32', 2.5, s * 0.35);
    el(c, 0, -10, 18, 20, '#7d6970', '#3a2d32');
    for (const [x, y, r] of [[-12, -27, 8], [0, -31, 9.5], [12, -27, 8]]) el(c, x, y, r, r, '#fff', '#a9a2b5', 2); el(c, 0, -26, 13, 7, '#fff');
    eyes(c, { x: 8, y: -11, r: 4.6, white: true }); smile(c, -1, 5); cheeks(c, -2, 12);
    // balje med skum
    round(c, -17, 21, 34, 17, 6, '#6cc5f0', '#2f7ea8', 2.5);
    for (const [x, y, r] of [[-12, 20, 7], [0, 17, 8], [12, 20, 7]]) el(c, x, y, r, r, '#f4fbff', '#a8d3e8', 1.8);
  },
  elephant(c) {
    base(c);
    const g = '#9fb4cf', ink = '#4d6382';
    for (const s of [-1, 1]) round(c, s * 13 - 7, 20, 14, 19, 5, g, ink);
    el(c, 0, 14, 24, 19, g, ink); el(c, 0, 18, 15, 13, '#c6d5e8');
    for (const s of [-1, 1]) { el(c, s * 28, -11, 16, 18, g, ink, 2.5, s * 0.25); el(c, s * 28, -10, 9.5, 11.5, '#f3bccb', null, 0, s * 0.25); }
    el(c, 0, -13, 23, 21, g, ink); el(c, -7, -26, 8, 4.5, 'rgba(255,255,255,.4)', null, 0, -0.3);
    c.beginPath(); c.moveTo(0, -4); c.bezierCurveTo(-1, 18, 22, 20, 23, 0); c.lineTo(23, -4);
    c.strokeStyle = ink; c.lineWidth = 15; c.stroke(); c.strokeStyle = g; c.lineWidth = 10.5; c.stroke();
    el(c, 23, -6, 7.5, 3.6, '#7d93b2', ink, 2); el(c, 0, -5, 7, 5, g);
    eyes(c, { x: 10, y: -15, r: 4.8 }); cheeks(c, -6, 14);
  },
  raccoon(c) {
    base(c);
    const g = '#9aa3b2', ink = '#434a5a', dark = '#4b5364';
    for (const [x, y, r, k] of [[-27, 28, 9, g], [-33, 19, 8.5, dark], [-35, 9, 8, g], [-33, 0, 7, dark]]) el(c, x, y, r, r, k, ink, 2.2);
    for (const s of [-1, 1]) el(c, s * 11, 35, 9, 5, dark, ink);
    el(c, 0, 17, 20, 18, g, ink); el(c, 0, 20, 13, 13, '#e4e8ef');
    for (const s of [-1, 1]) { poly(c, [[s * 8, -25], [s * 23, -40], [s * 26, -14]], g, ink); poly(c, [[s * 14, -25], [s * 21, -33], [s * 22, -20]], '#f3bccb'); }
    el(c, 0, -9, 27, 21, g, ink); el(c, -8, -22, 9, 4, 'rgba(255,255,255,.4)', null, 0, -0.3);
    for (const s of [-1, 1]) { el(c, s * 12, -17, 8, 4, '#fff', null, 0, s * 0.3); el(c, s * 13, -9, 11, 7.5, dark, null, 0, s * 0.35); }
    el(c, 0, 0, 11, 8, '#fff'); eyes(c, { x: 11, y: -10, r: 4.2, white: true }); el(c, 0, -3, 4, 3, '#2b2430'); smile(c, 1, 5);
    line(c, [[18, 16], [27, 12]], ink, 10); line(c, [[18, 16], [27, 12]], g, 6);
    brush(c, 31, 6, 1);
  },
  pelican(c) {
    base(c);
    const ink = '#7d8ca3', w = '#ffffff', o = '#f7a823', oi = '#b06f10';
    for (const s of [-1, 1]) { line(c, [[s * 9, 26], [s * 9, 36]], oi, 5); el(c, s * 11, 37, 8, 3.6, o, oi, 2); }
    el(c, 0, 14, 23, 18, w, ink); for (const s of [-1, 1]) { el(c, s * 23, 12, 8, 15, '#e6edf6', ink, 2.5, s * -0.35); el(c, s * 27, 22, 4, 6, '#5a6a84', null, 0, s * -0.35); }
    for (const [x, q] of [[-5, -0.5], [0, 0], [5, 0.5]]) el(c, x, -37, 2.8, 7, w, ink, 2, q);
    el(c, 0, -17, 20, 18, w, ink); eyes(c, { x: 9, y: -21, r: 4.8 }); cheeks(c, -13, 16);
    c.beginPath(); c.moveTo(-17, -11); c.quadraticCurveTo(-16, 17, 0, 18); c.quadraticCurveTo(16, 17, 17, -11); c.closePath(); c.fillStyle = '#ffd27a'; c.fill(); c.strokeStyle = oi; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke();
    el(c, 0, -11, 19, 5, o, oi, 2.3); el(c, 0, 5, 9, 5, '#8fd8f7'); el(c, -3, 4, 3, 1.6, '#fff');
  },
  beaver(c) {
    base(c);
    const g = '#a9714a', ink = '#5a3521';
    c.save(); c.translate(27, 16); c.rotate(0.35); el(c, 0, 0, 11, 20, '#6d4a3a', '#3b2419', 2.5); for (const y of [-10, -3, 4, 11]) line(c, [[-7, y], [7, y + 3]], '#8d6551', 1.8); for (const x of [-4, 3]) line(c, [[x, -14], [x, 14]], '#8d6551', 1.5); c.restore();
    for (const s of [-1, 1]) el(c, s * 11, 36, 9, 5, '#6d4a3a', ink);
    el(c, 0, 17, 21, 19, g, ink); el(c, 0, 21, 14, 13, '#e0b98f');
    for (const s of [-1, 1]) { el(c, s * 20, -27, 7.5, 7.5, g, ink); el(c, s * 20, -26, 3.8, 3.8, '#e0a48f'); el(c, s * 18, 15, 5, 8, g, ink, 2.5, s * 0.7); }
    el(c, 0, -10, 27, 22, g, ink); el(c, -8, -24, 9, 4, 'rgba(255,255,255,.3)', null, 0, -0.3);
    for (const s of [-1, 1]) el(c, s * 7, -1, 9, 7, '#e0b98f'); round(c, -5, 3, 10, 9, 2, '#fff', INK, 1.8); line(c, [[0, 4], [0, 11]], INK, 1.5);
    el(c, 0, -5, 5, 3.6, '#3b2419'); eyes(c, { x: 11, y: -14, r: 4.7 }); cheeks(c, -4, 20);
    // svømmebriller i panden
    line(c, [[-25, -20], [25, -20]], '#2f7ea8', 4); for (const s of [-1, 1]) el(c, s * 9, -25, 7.5, 5.5, 'rgba(170,225,250,.95)', '#2f7ea8', 2.5);
  },
};
function brush(c, x, y, z = 1, col = '#ff8fa3') { c.save(); c.translate(x, y); c.scale(z, z); c.rotate(0.5); round(c, -4, -2, 8, 22, 4, col, shade(col, -0.45), 2); round(c, -11, -10, 22, 9, 3, col, shade(col, -0.45), 2); for (const q of [-8, -4, 0, 4, 8]) line(c, [[q, -11], [q, -18]], '#fff', 3); round(c, -10.5, -19, 21, 8, 2, null, '#a8b4c4', 1.5); c.restore(); }
function bucket(c, z = 1, x = 0, y = 0) { c.save(); c.translate(x, y); c.scale(z, z); c.beginPath(); c.arc(0, -8, 12, Math.PI, 0); c.strokeStyle = '#8a6a1e'; c.lineWidth = 2.5; c.stroke(); poly(c, [[-14, -8], [14, -8], [10, 14], [-10, 14]], '#ffcf5c', '#8a6a1e', 2.5); el(c, 0, -8, 14, 4.5, '#7fd0f7', '#3b8fc4', 2); c.restore(); }
// De to retninger, et vaskedyr kan gå til sidst. Billedet på kortet viser, hvad den gør.
const FORKS = {
  frog: [(c) => { for (const [x, y] of [[-22, -8], [0, -22], [22, -8], [-10, 12], [14, 14]]) { ICONS.bubble[2](at(c, x, y)); c.restore(); } }, (c) => { ICONS.bubble[2](at(c, 0, 0, 2.5)); c.restore(); }],
  octo: [(c) => { for (const s of [-1, 1]) { line(c, [[s * 6, 4], [s * 20, -8], [s * 38, 0]], '#9c3468', 12); line(c, [[s * 6, 4], [s * 20, -8], [s * 38, 0]], '#ee7fae', 7); for (const q of [22, 31]) el(c, s * q, -4, 2, 2, '#ffd0e2'); } el(c, 0, 4, 11, 11, '#ee7fae', '#9c3468'); }, (c) => { for (const [w, col] of [[11, '#2f7ea8'], [6, '#7fd0f7']]) { c.beginPath(); for (let a = 0; a < 14; a += 0.3) c.lineTo(Math.cos(a) * a * 2.1, Math.sin(a) * a * 1.8); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); } }],
  sheep: [(c) => { round(c, -40, 2, 80, 20, 10, '#ecd9a6', '#c9ae72', 2.5); for (const x of [-24, 0, 24]) { ICONS.foam[2](at(c, x, 6, 0.95)); c.restore(); } }, (c) => { ICONS.foam[2](at(c, 0, 2, 2.1)); c.restore(); }],
  elephant: [(c) => { for (const [w, col] of [[24, '#3b8fc4'], [17, '#7fd0f7'], [6, '#fff']]) line(c, [[-28, 10], [16, -8]], col, w); star(c, 24, -11, 16, '#fff', '#3b8fc4', 2.5, 7, 0.6); }, (c) => { for (const [x, y] of [[-26, -4], [-9, -14], [9, -14], [26, -4], [-18, 14], [0, 8], [18, 14]]) drop(c, x, y, 8, '#7fd0f7', '#3b8fc4', 2.2); }],
  raccoon: [(c) => { brush(c, -18, 0, 1.25); brush(c, 14, 0, 1.25, '#8ecdf0'); }, (c) => { line(c, [[0, -28], [0, 4]], '#8a5a3a', 8); line(c, [[0, -28], [0, 4]], '#d9a066', 4); poly(c, [[-32, 22], [-26, 4], [26, 4], [32, 22]], '#ffd95c', '#a8741a', 3); for (const x of [-20, -10, 0, 10, 20]) line(c, [[x * 0.95, 8], [x * 1.2, 20]], '#a8741a', 2); }],
  pelican: [(c) => { for (const [x, y] of [[-24, -10], [0, -14], [24, -10], [0, 14]]) bucket(c, 0.75, x, y); }, (c) => bucket(c, 1.9)],
  beaver: [(c) => { for (const [x, y] of [[-20, -9], [20, -5], [-2, 13]]) { ICONS.puddle[2](at(c, x, y, 0.42)); c.restore(); } }, (c) => { ICONS.puddle[2](at(c, 0, 2, 0.85)); c.restore(); el(c, 0, 4, 20, 9, '#2f7ea8'); el(c, 0, 5, 11, 5, '#1f5f88'); }],
};
function at(c, x, y, z = 1) { c.save(); c.translate(x, y); c.scale(z, z); return c; }
function forkIcon(c, type, f) { at(c, 0, 26, 0.62); HELPERS[type](c); c.restore(); at(c, 0, -22, 0.92); FORKS[type][f](c); c.restore(); }
function hat(c, level) {
  if (level === 1) { for (const [x, col] of [[-12, '#ff8fa3'], [0, '#ffd95c'], [12, '#b48cf0']]) { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; el(c, x + Math.cos(a) * 4.4, Math.sin(a) * 4.4, 3.7, 3.7, col); } el(c, x, 0, 3, 3, '#fff'); } }
  else if (level === 3) { for (const [a, col] of [[-1, '#6cc5f0'], [0, '#ff8fa3'], [1, '#6fd67e']]) { c.beginPath(); c.moveTo(0, -13); c.quadraticCurveTo(a * 9 - 9, 0, a * 13 - 6, 10); c.lineTo(a * 13 + 6, 10); c.quadraticCurveTo(a * 9 + 9, 0, 0, -13); c.fillStyle = col; c.fill(); } c.beginPath(); c.moveTo(-20, 10); c.quadraticCurveTo(-15, -12, 0, -13); c.quadraticCurveTo(15, -12, 20, 10); c.closePath(); c.strokeStyle = '#5a4bc0'; c.lineWidth = 2.5; c.lineJoin = 'round'; c.stroke(); el(c, 0, -15, 4.5, 4.5, '#ffd95c', '#a8741a', 2); }
  else { poly(c, [[-17, 9], [-20, -10], [-9, -1], [0, -14], [9, -1], [20, -10], [17, 9]], '#ffcf3f', '#a8741a'); el(c, 0, 2, 3.2, 3.2, '#e2495b'); for (const s of [-1, 1]) el(c, s * 10, 4, 2.4, 2.4, '#6cc5f0'); }
}

// ---------- Vasketøjet, skyen og knapperne ----------
const SHEET = ['#ffffff', '#ffe9ef', '#e6f4ff', '#fff6da', '#e9f9e6'];
function sheet(c, i, dirty) {
  c.beginPath(); c.moveTo(-15, -22); c.lineTo(15, -22); c.lineTo(16, 20); c.quadraticCurveTo(8, 25, 0, 20); c.quadraticCurveTo(-8, 16, -16, 21); c.closePath();
  c.fillStyle = SHEET[i % 5]; c.fill();
  if (dirty) { c.save(); c.clip(); for (const [x, y, r] of [[-5, 4, 10], [8, -8, 7], [8, 15, 7], [-10, -14, 5]]) el(c, x, y, r, r * 0.9, '#8a5d3a'); for (const [x, y] of [[-10, -7], [-4, -9], [2, -7]]) el(c, x, y, 2.4, 3, '#8a5d3a'); c.restore(); }
  c.strokeStyle = dirty ? '#6b452a' : '#8fa3b8'; c.lineWidth = 2; c.stroke();
  for (const s of [-1, 1]) round(c, s * 11 - 2, -27, 4, 9, 1.5, '#e8a04a', '#8a5a1e', 1.2);
}
function cloud(c, lit) {
  const col = lit ? '#ffffff' : '#d5dbe3', ink = lit ? '#4a90c2' : '#98a3b0';
  const b = [[-24, 6, 15], [24, 6, 15], [-10, -8, 18], [12, -6, 16], [0, 8, 18]];
  for (const [x, y, r] of b) el(c, x, y, r, r, col, ink, 3); for (const [x, y, r] of b) el(c, x, y, r - 1.7, r - 1.7, col);
  if (lit) { eyes(c, { x: 9, y: -2, r: 4 }); smile(c, 5, 6); cheeks(c, 5, 17); } else { for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 9, -2, 4, 0, Math.PI); c.strokeStyle = '#7b8794'; c.lineWidth = 2; c.stroke(); } }
}
function windCloud(c, lit) {              // en sky med runde kinder, der puster
  const col = lit ? '#e9f8ef' : '#d5dbe3', ink = lit ? '#3f9a8a' : '#98a3b0', b = [[-22, 7, 14], [15, 7, 14], [-10, -8, 17], [9, -6, 15], [-2, 8, 17]];
  for (const [x, y, r] of b) el(c, x, y, r, r, col, ink, 3); for (const [x, y, r] of b) el(c, x, y, r - 1.7, r - 1.7, col);
  if (lit) { eyes(c, { x: 8, y: -4, r: 3.6 }); cheeks(c, 5, 15, 'rgba(255,110,120,.7)'); el(c, 0, 8, 4, 4.5, '#8c2f39', INK, 2); } else for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 8, -4, 4, 0, Math.PI); c.strokeStyle = '#7b8794'; c.lineWidth = 2; c.stroke(); }
  for (const [y, w] of [[-4, 9], [5, 13], [14, 8]]) line(c, [[30, y], [30 + w, y]], lit ? '#3f9a8a' : '#98a3b0', 3.5);
}
function button(c, w, h, col) { round(c, -w / 2, -h / 2 + 4, w, h, 18, shade(col, -0.35)); round(c, -w / 2, -h / 2, w, h - 2, 18, col, shade(col, -0.45), 3); round(c, -w / 2 + 7, -h / 2 + 5, w - 14, h * 0.28, 10, 'rgba(255,255,255,.28)'); }

const ICONS = {
  play: [84, 84, (c) => { el(c, 0, 4, 37, 37, '#2f7d3a'); el(c, 0, 0, 37, 37, '#5cc46a', '#2b6b34', 3); el(c, -8, -20, 17, 8, 'rgba(255,255,255,.35)', null, 0, -0.3); poly(c, [[-11, -18], [20, 0], [-11, 18]], '#fff', '#2b6b34', 3); }],
  home: [60, 60, (c) => { button(c, 52, 52, '#f7b955'); poly(c, [[-16, -1], [0, -16], [16, -1]], '#e2495b', INK, 2.5); round(c, -11, -2, 22, 16, 2, '#fff', INK, 2.5); round(c, -4, 4, 8, 10, 1, '#8a5a3a'); }],
  sound: [60, 60, (c) => { button(c, 52, 52, '#8ecdf0'); poly(c, [[-15, -6], [-7, -6], [2, -14], [2, 13], [-7, 5], [-15, 5]], '#fff', INK, 2.5); for (const r of [7, 13]) { c.beginPath(); c.arc(4, 0, r, -0.8, 0.8); c.strokeStyle = INK; c.lineWidth = 2.5; c.stroke(); } }],
  mute: [60, 60, (c) => { button(c, 52, 52, '#c9ced6'); poly(c, [[-15, -6], [-7, -6], [2, -14], [2, 13], [-7, 5], [-15, 5]], '#fff', INK, 2.5); line(c, [[7, -6], [17, 6]], '#d9404f', 4); line(c, [[17, -6], [7, 6]], '#d9404f', 4); }],
  up: [70, 70, (c) => { poly(c, [[0, -28], [27, 2], [12, 2], [12, 26], [-12, 26], [-12, 2], [-27, 2]], '#5cc46a', '#2b6b34', 3.5); star(c, 0, 1, 11, '#ffd95c', '#a8741a', 2); }],
  max: [70, 70, (c) => { star(c, 0, 2, 30, '#ffd95c', '#a8741a', 3.5); eyes(c, { x: 7, y: 0, r: 3.4 }); smile(c, 5, 5); }],
  bin: [70, 70, (c) => { c.beginPath(); c.arc(2, 2, 19, -0.3, 1.35 * Math.PI); c.strokeStyle = '#a3552b'; c.lineWidth = 13; c.lineCap = 'round'; c.stroke(); c.strokeStyle = '#f2924a'; c.lineWidth = 7.5; c.stroke(); poly(c, [[-22, -14], [8, -32], [6, -4]], '#f2924a', '#a3552b', 3); }],
  yes: [70, 70, (c) => { line(c, [[-20, 2], [-5, 17], [22, -16]], '#2b6b34', 15); line(c, [[-20, 2], [-5, 17], [22, -16]], '#6fd67e', 9); }],
  star: [64, 64, (c) => star(c, 0, 2, 27, '#ffd95c', '#a8741a', 3.5)],
  starEmpty: [64, 64, (c) => star(c, 0, 2, 27, 'rgba(255,255,255,.35)', 'rgba(90,70,50,.45)', 3)],
  starSmall: [26, 26, (c) => star(c, 0, 1, 11, '#ffd95c', '#a8741a', 2)],
  starSmallEmpty: [26, 26, (c) => star(c, 0, 1, 11, 'rgba(255,255,255,.45)', 'rgba(90,70,50,.5)', 2)],
  drop: [44, 48, (c) => { drop(c, 0, 3, 16, '#5cb8ee', '#2f6f9c', 3); el(c, -5, 2, 3.5, 6, 'rgba(255,255,255,.7)', null, 0, 0.4); }],
  pip: [22, 24, (c) => { drop(c, 0, 1.5, 7.6, '#5cb8ee', '#2f6f9c', 2); el(c, -2, 1, 1.7, 3, 'rgba(255,255,255,.7)'); }],
  pipEmpty: [22, 24, (c) => drop(c, 0, 1.5, 7.6, 'rgba(120,130,140,.18)', '#a7aeb6', 2)],
  bubble: [34, 34, (c) => { el(c, 0, 0, 13, 13, 'rgba(190,232,252,.55)', '#7cc3ea', 2); el(c, -4.5, -5, 3.6, 2.6, '#fff', null, 0, -0.6); c.beginPath(); c.arc(0, 0, 9, 0.1, 1.1); c.strokeStyle = 'rgba(255,190,230,.9)'; c.lineWidth = 2; c.stroke(); }],
  bigBubble: [130, 130, (c) => { el(c, 0, 0, 60, 60, 'rgba(200,236,255,.35)', '#8fd0f2', 3); el(c, -22, -28, 15, 9, 'rgba(255,255,255,.9)', null, 0, -0.7); c.beginPath(); c.arc(0, 0, 51, 0.2, 1.2); c.strokeStyle = 'rgba(255,180,225,.8)'; c.lineWidth = 4; c.stroke(); c.beginPath(); c.arc(0, 0, 51, 2.2, 2.8); c.strokeStyle = 'rgba(180,240,190,.8)'; c.stroke(); }],
  foam: [46, 40, (c) => { const b = [[-10, 3, 9], [9, 4, 9], [0, -4, 11]]; for (const [x, y, r] of b) el(c, x, y, r, r, '#fff', '#a8d3e8', 2); for (const [x, y, r] of b) el(c, x, y, r - 1, r - 1, '#fff'); }],
  water: [40, 40, (c) => { drop(c, 0, 2, 13, '#7fd0f7', '#3b8fc4', 2.5); el(c, -4, 2, 3, 5, 'rgba(255,255,255,.8)'); }],
  ring: [230, 230, (c) => { el(c, 0, 0, 108, 108, 'rgba(120,205,245,.25)', 'rgba(255,255,255,.95)', 8); }],
  sparkle: [30, 30, (c) => star(c, 0, 0, 13, '#fff6c2', '#ffd95c', 1.5, 4, 0.32)],
  heart: [34, 34, (c) => heart(c, 0, 0, 11, '#ff6b81', '#b5324a')],
  mud: [22, 22, (c) => el(c, 0, 0, 7, 6, MUD, '#56361f', 1.5)],
  rain: [10, 26, (c) => line(c, [[1.5, -9], [-1.5, 9]], 'rgba(110,190,240,.85)', 3)],
  shadow: [80, 28, (c) => el(c, 0, 0, 34, 10, 'rgba(40,40,20,.22)')],
  spot: [96, 76, (c) => { el(c, 0, 6, 40, 25, 'rgba(60,50,20,.25)'); el(c, 0, 0, 40, 25, '#e9d8b4', '#a88b5c', 3); el(c, 0, -2, 32, 18, '#f8ecd2'); line(c, [[-10, -2], [10, -2]], '#c9ad78', 5); line(c, [[0, -11], [0, 7]], '#c9ad78', 5); }],
  focus: [130, 110, (c) => { el(c, 0, 0, 56, 45, null, '#ffffff', 10); el(c, 0, 0, 56, 45, null, '#ff9f1c', 5); }],
  focusRound: [120, 120, (c) => { el(c, 0, 0, 50, 50, null, '#ffffff', 10); el(c, 0, 0, 50, 50, null, '#ff9f1c', 5); }],
  card: [150, 170, (c) => { round(c, -68, -74, 136, 154, 20, 'rgba(40,30,20,.25)'); round(c, -68, -78, 136, 154, 20, '#fffaf0', '#c9a96e', 4); }],
  cardOff: [150, 170, (c) => { round(c, -68, -74, 136, 154, 20, 'rgba(40,30,20,.25)'); round(c, -68, -78, 136, 154, 20, '#dcd9d2', '#a8a294', 4); }],
  cardFocus: [170, 190, (c) => { round(c, -76, -86, 152, 170, 26, null, '#ffffff', 13); round(c, -76, -86, 152, 170, 26, null, '#ff9f1c', 7); }],
  pill: [170, 64, (c) => { round(c, -80, -24, 160, 52, 26, 'rgba(40,30,20,.25)'); round(c, -80, -28, 160, 52, 26, '#fffaf0', '#c9a96e', 4); }],
  waves: [290, 56, (c) => { round(c, -138, -21, 276, 46, 23, 'rgba(40,30,20,.25)'); round(c, -138, -25, 276, 46, 23, '#fffaf0', '#c9a96e', 4); }],
  thought: [200, 90, (c) => { round(c, -94, -38, 188, 66, 30, '#fffaf0', '#c9a96e', 3.5); }],
  space: [130, 50, (c) => { round(c, -58, -16, 116, 38, 9, '#8d97a5'); round(c, -58, -21, 116, 36, 9, '#fff', '#8d97a5', 3); line(c, [[-16, -3], [-16, 3], [16, 3], [16, -3]], '#8d97a5', 3.5); }],
  arrows: [130, 90, (c) => { for (const [x, y, r] of [[0, -20, 0], [0, 19, 2], [-39, 19, 3], [39, 19, 1]]) { round(c, x - 17, y - 14, 34, 34, 8, '#8d97a5'); round(c, x - 17, y - 18, 34, 33, 8, '#fff', '#8d97a5', 3); c.save(); c.translate(x, y - 2); c.rotate((r * Math.PI) / 2); poly(c, [[0, -8], [8, 5], [-8, 5]], '#5b6675'); c.restore(); } }],
  ctrlButton: [130, 50, (c) => { el(c, 0, 6, 40, 17, '#5b6675'); el(c, 0, 2, 30, 14, '#2f8a45'); el(c, 0, -5, 30, 14, '#5cc46f', '#2f8a45', 3); el(c, -9, -9, 9, 3, '#c4f0c4'); }],
  ctrlStick: [130, 90, (c) => { el(c, 0, 24, 40, 17, '#8d97a5'); el(c, 0, 20, 40, 17, '#fff', '#8d97a5', 3); line(c, [[0, 18], [0, -6]], '#5b6675', 8); el(c, 0, -10, 15, 14, '#5b6675'); el(c, -5, -15, 4, 3, '#aab3c0'); for (const [x, y, r] of [[0, -35, 0], [54, 6, 1], [-54, 6, 3]]) { c.save(); c.translate(x, y); c.rotate((r * Math.PI) / 2); poly(c, [[0, -7], [9, 6], [-9, 6]], '#ff9f1c'); c.restore(); } }],
  hand: [60, 70, (c) => { for (const [col, lw] of [[INK, 19], ['#ffe0c2', 13]]) { line(c, [[0, -24], [0, 4]], col, lw); el(c, 3, 14, lw === 19 ? 19 : 16, lw === 19 ? 17 : 14, col); } }],
  paw: [26, 26, (c) => { el(c, 0, 4, 6.5, 5.5, '#fff'); for (const [x, y] of [[-8, -2], [-3, -7], [3, -7], [8, -2]]) el(c, x, y, 2.7, 3.2, '#fff'); }],
  lock: [44, 50, (c) => { c.beginPath(); c.arc(0, -6, 10, Math.PI, 0); c.lineTo(10, 2); c.moveTo(-10, -6); c.lineTo(-10, 2); c.strokeStyle = '#7b6a55'; c.lineWidth = 5; c.stroke(); round(c, -16, 0, 32, 23, 6, '#ffcf5c', '#8a6a1e', 3); el(c, 0, 10, 3.5, 3.5, '#8a6a1e'); }],
  node: [100, 84, (c) => { el(c, 0, 8, 42, 29, 'rgba(50,60,30,.3)'); el(c, 0, 0, 42, 30, '#fffaf0', '#c9a96e', 4); el(c, 0, -2, 33, 21, '#ffe2a0'); }],
  nodeOff: [100, 84, (c) => { el(c, 0, 8, 42, 29, 'rgba(50,60,30,.3)'); el(c, 0, 0, 42, 30, '#d8d6cf', '#a8a294', 4); el(c, 0, -2, 33, 21, '#c6c3ba'); }],
  puddle: [110, 70, (c) => { for (const [k, col] of [[1, '#3b8fc4'], [0.92, '#7fd0f7'], [0.6, '#a8e2fb']]) { el(c, -4 * k, 2, 44 * k, 22 * k, col); el(c, 24 * k, -8 * k, 22 * k, 14 * k, col); el(c, -28 * k, 12 * k, 20 * k, 11 * k, col); } el(c, -14, -6, 10, 3.5, 'rgba(255,255,255,.8)'); }],
  bucket: [36, 40, (c) => bucket(c, 1, 0, 3)],
  scrub: [50, 50, (c) => brush(c, 0, 0, 1.1)],
  gust: [90, 40, (c) => { for (const [y, w] of [[-10, 24], [0, 38], [10, 18]]) { line(c, [[-w, y], [w, y]], 'rgba(255,255,255,.95)', 4.5); } c.beginPath(); c.arc(-38, -7, 7, 0.5 * Math.PI, 1.9 * Math.PI); c.strokeStyle = 'rgba(255,255,255,.95)'; c.lineWidth = 4.5; c.stroke(); }],
  hill: [70, 40, (c) => { el(c, 0, 8, 28, 9, '#6b452a'); c.beginPath(); c.arc(0, 8, 20, Math.PI, 0); c.closePath(); c.fillStyle = '#8a5d3a'; c.fill(); c.strokeStyle = '#56361f'; c.lineWidth = 2.5; c.stroke(); for (const [x, y] of [[-8, 0], [5, -5], [9, 3]]) el(c, x, y, 2.5, 2, '#b28257'); }],
  gate0: [110, 120, (c) => gate(c, false)],
  gate1: [110, 120, (c) => gate(c, true)],
  endless: [110, 96, (c) => { el(c, 0, 10, 46, 32, 'rgba(50,60,30,.3)'); el(c, 0, 2, 46, 33, '#fffaf0', '#c9a96e', 4); for (const [w, col] of [[13, '#a8741a'], [7.5, '#ffd95c']]) { c.beginPath(); for (let a = 0; a <= 6.4; a += 0.1) { const d = 1 + Math.sin(a) ** 2; c.lineTo((30 * Math.cos(a)) / d, (34 * Math.sin(a) * Math.cos(a)) / d); } c.strokeStyle = col; c.lineWidth = w; c.lineCap = c.lineJoin = 'round'; c.stroke(); } }],
  gift: [130, 130, (c) => { round(c, -46, -22, 92, 74, 8, '#ff8fa3', '#a83a55', 4); round(c, -54, -36, 108, 26, 8, '#ffabba', '#a83a55', 4); round(c, -9, -36, 18, 88, 2, '#ffe06b', '#b98a1e', 2.5); for (const s of [-1, 1]) el(c, s * 17, -46, 18, 10, '#ffe06b', '#b98a1e', 3, s * -0.45); el(c, 0, -42, 8, 8, '#ffe06b', '#b98a1e', 3); }],
};

function gate(c, open) {                   // porten mellem to verdener
  el(c, 0, 46, 46, 11, 'rgba(50,60,30,.3)');
  const st = '#c9bfd6', ink = '#6b5f80';
  c.beginPath(); c.moveTo(-28, 46); c.lineTo(-28, -4); c.arc(0, -4, 28, Math.PI, 0); c.lineTo(28, 46); c.closePath(); c.save();
  if (open) {
    const g = c.createLinearGradient(0, -30, 0, 46); g.addColorStop(0, '#8fdcf7'); g.addColorStop(1, '#fff3b0'); c.fillStyle = g; c.fill(); c.clip();
    RAINBOW.forEach((col, i) => { c.beginPath(); c.arc(0, 38, 36 - i * 4.5, Math.PI, 0); c.strokeStyle = col; c.lineWidth = 5; c.stroke(); }); star(c, 0, 30, 9, '#fff', '#ffd95c', 2);
  } else { c.fillStyle = '#a5764c'; c.fill(); c.clip(); for (const x of [-14, 0, 14]) line(c, [[x, -34], [x, 46]], '#7a5230', 2.5); }
  c.restore();
  for (const [w, col] of [[17, ink], [11, st]]) { c.beginPath(); c.moveTo(-34, 44); c.lineTo(-34, -4); c.arc(0, -4, 34, Math.PI, 0); c.lineTo(34, 44); c.strokeStyle = col; c.lineWidth = w; c.lineCap = 'round'; c.stroke(); }
  star(c, 0, -39, 10, open ? '#ffd95c' : '#d8d6cf', open ? '#a8741a' : '#a8a294', 2);
  if (!open) { at(c, 0, 14, 0.8); ICONS.lock[2](c); c.restore(); }
}

// ---------- Atlasset ----------
// S = hvor mange rigtige pixels en spil-pixel fylder. sizes = hvor store dyrene skal være.
export function buildAtlas(scene, S, sizes) {
  const jobs = [];
  for (const [k, [w, h, draw]] of Object.entries(ICONS)) jobs.push({ k, w, h, draw });
  for (const k of Object.keys(HELPERS)) jobs.push({ k, w: 100, h: 100, draw: HELPERS[k] });
  for (const k of Object.keys(FORKS)) for (const f of [0, 1]) jobs.push({ k: k + 'Fork' + f, w: 108, h: 124, draw: (c) => forkIcon(c, k, f) });
  for (const l of [1, 2, 3]) jobs.push({ k: 'hat' + l, w: 50, h: 40, draw: (c) => hat(c, l) });
  for (let i = 0; i < 5; i++) for (const d of [0, 1]) jobs.push({ k: `sheet${i}${d}`, w: 40, h: 58, draw: (c) => sheet(c, i, d) });
  for (const l of [0, 1]) jobs.push({ k: 'cloud' + l, w: 90, h: 64, draw: (c) => cloud(c, l) }, { k: 'wind' + l, w: 96, h: 64, draw: (c) => windCloud(c, l) });
  for (const k of Object.keys(LOOK)) for (let s = 0; s < 4; s++) {
    const z = sizes[k].size, blob = sizes[k].secret && s === 3;
    jobs.push({ k: `${k}${s}`, w: 98 * z, h: 106 * z, draw: (c) => { c.scale(z, z); c.translate(0, 4); blob ? mudBlob(c) : muddy(c, k, s); } });
  }
  jobs.sort((a, b) => b.h - a.h);
  const max = 1024 * Math.ceil(S), pad = 2;
  let x = 0, y = 0, rowH = 0;
  for (const j of jobs) {
    j.W = Math.ceil(j.w * S); j.H = Math.ceil(j.h * S);
    if (x + j.W + pad > max * 2) { x = 0; y += rowH + pad; rowH = 0; }
    j.x = x; j.y = y; x += j.W + pad; rowH = Math.max(rowH, j.H);
  }
  const canvas = document.createElement('canvas');
  canvas.width = max * 2; canvas.height = y + rowH;
  const ctx = canvas.getContext('2d'), tmp = document.createElement('canvas'), t = tmp.getContext('2d');
  for (const j of jobs) {                // eget lærred pr. tegning, så mudderet kun rammer dyret selv
    tmp.width = j.W; tmp.height = j.H;
    t.setTransform(S, 0, 0, S, j.W / 2, j.H / 2);
    j.draw(t);
    ctx.drawImage(tmp, j.x, j.y);
  }
  const tex = scene.textures.addCanvas('art', canvas);
  for (const j of jobs) tex.add(j.k, 0, j.x, j.y, j.W, j.H);
  return { w: canvas.width, h: canvas.height };
}

// Forsiden (Games/Verden) låner dyrene.
export { animal, muddy, HELPERS };
