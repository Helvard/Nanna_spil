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
  if (o.tail === 'dragon') { poly(c, [[10, 38], [30, 32], [40, 20], [36, 36], [16, 42]], b, ink); poly(c, [[34, 22], [44, 10], [45, 26]], o.spikes, ink, 2); }
  if (o.wings) for (const s of [-1, 1]) poly(c, [[s * 14, 14], [s * 36, -4], [s * 41, 12], [s * 33, 13], [s * 32, 23], [s * 24, 20], [s * 16, 28]], o.wings, ink);
  // fødder, krop, mave, arme
  for (const s of [-1, 1]) el(c, s * 10, 39, 9, 5.5, limb, ink);
  el(c, 0, 22, 21, 18, b, ink);
  el(c, 0, 25, 13, 12, o.belly);
  for (const s of [-1, 1]) o.flippers ? el(c, s * 21, 20, 5.5, 13, b, ink, 2.5, s * -0.45) : el(c, s * 18, 19, 5.5, 8.5, limb, ink, 2.5, s * 0.6);
  // bag hovedet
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
  } else if (o.beak) {
    poly(c, [[-7, -5], [7, -5], [0, 5]], o.beak, '#b06f10', 2);
  } else {
    if (o.muzzle) el(c, 0, 1, 13, 9.5, o.muzzle);
    if (o.nostrils) { for (const s of [-1, 1]) el(c, s * 5, -2, 1.7, 1.7, ink); smile(c, 1, 6.5, type === 'dragon'); }
    else {
      if (o.tongue) el(c, 0, 9, 3.6, 5, '#f07f8f', INK, 1.5);
      el(c, 0, -3, 4.2, 3, o.nose);
      for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 4, 1, 4, 0.1 * Math.PI, 0.9 * Math.PI); c.strokeStyle = INK; c.lineWidth = 1.8; c.stroke(); }
      if (o.teeth) round(c, -3, 4, 6, 5, 1, '#fff', INK, 1.2);
    }
    if (o.whiskers) for (const s of [-1, 1]) { line(c, [[s * 15, -1], [s * 27, -4]], ink, 1.5); line(c, [[s * 15, 3], [s * 27, 4]], ink, 1.5); }
  }
  if (o.scarf) { round(c, -18, 9, 36, 8, 4, o.scarf, shade(o.scarf, -0.4), 2); round(c, 7, 13, 8, 15, 3, o.scarf, shade(o.scarf, -0.4), 2); }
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
};
function hat(c, level) {
  if (level === 1) { for (const [x, col] of [[-12, '#ff8fa3'], [0, '#ffd95c'], [12, '#b48cf0']]) { for (let i = 0; i < 5; i++) { const a = (i / 5) * TAU; el(c, x + Math.cos(a) * 4.4, Math.sin(a) * 4.4, 3.7, 3.7, col); } el(c, x, 0, 3, 3, '#fff'); } }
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
  gift: [130, 130, (c) => { round(c, -46, -22, 92, 74, 8, '#ff8fa3', '#a83a55', 4); round(c, -54, -36, 108, 26, 8, '#ffabba', '#a83a55', 4); round(c, -9, -36, 18, 88, 2, '#ffe06b', '#b98a1e', 2.5); for (const s of [-1, 1]) el(c, s * 17, -46, 18, 10, '#ffe06b', '#b98a1e', 3, s * -0.45); el(c, 0, -42, 8, 8, '#ffe06b', '#b98a1e', 3); }],
};

export const ANIMAL_LIST = Object.keys(LOOK);

// ---------- Atlasset ----------
// S = hvor mange rigtige pixels en spil-pixel fylder. sizes = hvor store dyrene skal være.
export function buildAtlas(scene, S, sizes) {
  const jobs = [];
  for (const [k, [w, h, draw]] of Object.entries(ICONS)) jobs.push({ k, w, h, draw });
  for (const k of Object.keys(HELPERS)) jobs.push({ k, w: 100, h: 100, draw: HELPERS[k] });
  for (const l of [1, 2]) jobs.push({ k: 'hat' + l, w: 50, h: 40, draw: (c) => hat(c, l) });
  for (let i = 0; i < 5; i++) for (const d of [0, 1]) jobs.push({ k: `sheet${i}${d}`, w: 40, h: 58, draw: (c) => sheet(c, i, d) });
  for (const l of [0, 1]) jobs.push({ k: 'cloud' + l, w: 90, h: 64, draw: (c) => cloud(c, l) });
  for (const k of ANIMAL_LIST) for (let s = 0; s < 4; s++) {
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
