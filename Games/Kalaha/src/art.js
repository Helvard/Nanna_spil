// Al grafik tegnes i kode. Figurer, sten og baggrund laves til billeder én gang, så hvert billede på skærmen er billigt.
export const W = 1280, H = 720, INK = '#4a2c1d';
export const FACES = ['kat', 'frø', 'falk', 'sjakal', 'flodhest', 'krokodille'];
export const COLOR = { kat: '#f08a3c', frø: '#5cb85a', falk: '#3f9fd8', sjakal: '#7d5bbe', flodhest: '#e8729a', krokodille: '#2fa79b' };
const GEMS = [['#7fe9e0', '#1fa8a0', '#0b625f'], ['#8db8ff', '#2f62d0', '#17337c'], ['#ffb199', '#e2502f', '#8a2413'],
  ['#fff0a0', '#f2b51d', '#96640a'], ['#e2b6ff', '#9a4fd0', '#55217c'], ['#c6f59a', '#58ad35', '#2b6315']];
export const GEM_COUNT = GEMS.length;

export function sprite(w, h, scale, paint) {
  const c = document.createElement('canvas');
  c.width = Math.ceil(w * scale); c.height = Math.ceil(h * scale);
  const g = c.getContext('2d'); g.scale(scale, scale); g.translate(w / 2, h / 2); g.lineJoin = g.lineCap = 'round';
  paint(g);
  c.w = w; c.h = h;
  return c;
}
export const put = (g, s, x, y, k = 1, rot = 0) => {
  if (!rot) { g.drawImage(s, x - (s.w * k) / 2, y - (s.h * k) / 2, s.w * k, s.h * k); return; }
  g.save(); g.translate(x, y); g.rotate(rot); g.drawImage(s, (-s.w * k) / 2, (-s.h * k) / 2, s.w * k, s.h * k); g.restore();
};
const oval = (g, x, y, rx, ry, rot = 0) => { g.beginPath(); g.ellipse(x, y, rx, ry, rot, 0, 7); };
const shape = (g, d, fill, lw = 5, ink = INK) => { const p = new Path2D(d); if (fill) { g.fillStyle = fill; g.fill(p); } if (lw) { g.lineWidth = lw; g.strokeStyle = ink; g.stroke(p); } return p; };
const ball = (g, x, y, rx, ry, fill, lw = 5) => { oval(g, x, y, rx, ry); g.fillStyle = fill; g.fill(); if (lw) { g.lineWidth = lw; g.strokeStyle = INK; g.stroke(); } };
const twice = (g, f) => { f(); g.save(); g.scale(-1, 1); f(); g.restore(); };
export const box = (g, x, y, w, h, r) => { g.beginPath(); g.roundRect(x, y, w, h, r); };

// ---------- Sten ----------
export function gem(scale, i) {
  const [light, mid, dark] = GEMS[i];
  return sprite(36, 36, scale, (g) => {
    ball(g, 1, 4, 14, 12, 'rgba(50,20,5,.35)', 0);
    const f = g.createRadialGradient(-5, -6, 1, 0, 0, 16);
    f.addColorStop(0, light); f.addColorStop(0.5, mid); f.addColorStop(1, dark);
    oval(g, 0, 0, 14, 13); g.fillStyle = f; g.fill(); g.lineWidth = 1.6; g.strokeStyle = dark; g.stroke();
    ball(g, -4.5, -5.5, 4.6, 2.9, 'rgba(255,255,255,.85)', 0); ball(g, 5, 6, 2.6, 1.5, 'rgba(255,255,255,.35)', 0);
  });
}

// ---------- Figurer ----------
// mood: 'open', 'blink' eller 'happy'
export function face(scale, who, mood) { return sprite(220, 220, scale, (g) => { g.translate(0, 8); DRAW[who](g, mood); }); }
function eyes(g, mood, x, y, r = 12, kohl = true) {
  twice(g, () => {
    if (kohl) { g.lineWidth = 6; g.strokeStyle = '#1f3f77'; g.beginPath(); g.moveTo(x + r - 2, y + 3); g.quadraticCurveTo(x + r + 10, y + 5, x + r + 17, y - 2); g.stroke(); }
    if (mood === 'open') {
      ball(g, x, y, r + 3, r + 5, '#fff', 4); ball(g, x - 1, y + 1, r - 3, r - 1, '#2a1a14', 0);
    } else {
      g.lineWidth = 6; g.strokeStyle = INK; g.beginPath();
      if (mood === 'blink') { g.moveTo(x - r, y + 2); g.quadraticCurveTo(x, y + 9, x + r, y + 2); } else { g.moveTo(x - r, y + 6); g.quadraticCurveTo(x, y - 14, x + r, y + 6); }
      g.stroke();
    }
  });
  if (mood === 'open') for (const s of [-1, 1]) ball(g, s * x - 3, y - 5, 4, 4.5, '#fff', 0);
}
const cheeks = (g, x, y, c = 'rgba(255,110,110,.45)') => twice(g, () => ball(g, x, y, 11, 7, c, 0));
function smile(g, y, w, mood) {
  g.lineWidth = 5; g.strokeStyle = INK;
  if (mood === 'happy') { shape(g, `M${-w} ${y} Q0 ${y + 6} ${w} ${y} Q${w * 0.8} ${y + w * 1.25} 0 ${y + w * 1.25} Q${-w * 0.8} ${y + w * 1.25} ${-w} ${y}Z`, '#a8324a', 5); ball(g, 0, y + w * 0.92, w * 0.42, w * 0.22, '#ff8fa0', 0); } else { g.beginPath(); g.moveTo(-w, y); g.quadraticCurveTo(0, y + w * 0.9, w, y); g.stroke(); }
}
// Det stribede egyptiske hovedklæde bag hovedet
function nemes(g, a, b = '#f6c945') {
  const p = shape(g, 'M0 -86 C52 -88 80 -52 84 -6 C88 36 98 62 92 92 L48 92 C54 60 40 40 0 40 C-40 40 -54 60 -48 92 L-92 92 C-98 62 -88 36 -84 -6 C-80 -52 -52 -88 0 -86Z', b);
  g.save(); g.clip(p); g.strokeStyle = a; g.lineWidth = 9;
  for (let i = 0; i < 9; i++) { g.beginPath(); g.ellipse(0, 128 - i * 5, 112, 26 + i * 23, 0, Math.PI, 0); g.stroke(); }
  g.restore(); shape(g, 'M0 -86 C52 -88 80 -52 84 -6 C88 36 98 62 92 92 L48 92 C54 60 40 40 0 40 C-40 40 -54 60 -48 92 L-92 92 C-98 62 -88 36 -84 -6 C-80 -52 -52 -88 0 -86Z', null);
}
const band = (g, y, jewel) => { shape(g, `M-58 ${y + 12} Q0 ${y - 16} 58 ${y + 12} L56 ${y + 24} Q0 ${y - 4} -56 ${y + 24}Z`, '#f6c945', 4); ball(g, 0, y + 3, 9, 9, jewel, 4); };
const DRAW = {
  kat(g, m) {
    twice(g, () => { shape(g, 'M22 -52 L62 -98 L76 -22Z', '#f3a05a'); shape(g, 'M38 -54 L60 -80 L66 -38Z', '#ffc9b0', 0); ball(g, 74, -40, 6, 6, '#f6c945', 3); });
    ball(g, 0, 8, 80, 68, '#f7ac66'); twice(g, () => { g.strokeStyle = '#d97a30'; g.lineWidth = 7; g.beginPath(); g.moveTo(78, 6); g.lineTo(58, 8); g.moveTo(74, 28); g.lineTo(56, 24); g.stroke(); });
    ball(g, 0, 38, 36, 24, '#fff1df', 0); band(g, -50, '#2fa7a0'); eyes(g, m, 31, 4); cheeks(g, 50, 32); shape(g, 'M-8 22 L8 22 L0 31Z', '#d9566b', 4); smile(g, 37, 15, m);
  },
  frø(g, m) {
    nemes(g, '#2f7f4c'); ball(g, 0, 20, 78, 56, '#7ccf62'); ball(g, 0, 46, 52, 26, '#d4f2a8', 0);
    twice(g, () => ball(g, 38, -26, 27, 27, '#7ccf62')); g.fillStyle = '#7ccf62'; g.fillRect(-52, -14, 104, 24);
    eyes(g, m, 38, -26, 13, false); twice(g, () => ball(g, 9, 14, 2.5, 2.5, INK, 0)); cheeks(g, 58, 26); smile(g, 30, 30, m); ball(g, 0, -62, 9, 9, '#e2502f', 4);
  },
  falk(g, m) {
    nemes(g, '#2f62d0'); ball(g, 0, 6, 68, 66, '#f8eedb');
    shape(g, 'M0 -60 C50 -62 74 -22 66 16 C52 -2 40 -26 0 -22 C-40 -26 -52 -2 -66 16 C-74 -22 -50 -62 0 -60Z', '#a8703f');
    twice(g, () => shape(g, 'M30 24 Q38 48 28 58 Q18 48 18 28Z', '#7a4a26', 0)); eyes(g, m, 31, 8);
    shape(g, m === 'happy' ? 'M-17 24 Q0 10 17 24 Q14 40 2 44 Q-14 40 -17 24Z M-10 42 Q0 60 10 42Z' : 'M-17 24 Q0 10 17 24 Q16 44 2 54 Q-14 44 -17 24Z', '#f6b52c'); cheeks(g, 50, 38); band(g, -58, '#e2502f');
  },
  sjakal(g, m) {
    twice(g, () => { shape(g, 'M18 -48 L42 -112 L68 -28Z', '#6b5f95'); shape(g, 'M33 -52 L43 -90 L56 -38Z', '#d9a5c4', 0); });
    nemes(g, '#7d5bbe'); ball(g, 0, 4, 66, 60, '#7d70a8'); ball(g, 0, 38, 32, 28, '#a196c8', 5); g.fillStyle = '#7d70a8'; oval(g, 0, 4, 40, 18); g.fill();
    eyes(g, m, 29, 0); ball(g, 0, 23, 12, 8, '#2a1a2c', 4); smile(g, 40, 14, m); cheeks(g, 50, 26, 'rgba(255,130,170,.5)'); band(g, -52, '#1fa8a0');
  },
  flodhest(g, m) {
    twice(g, () => { ball(g, 54, -52, 17, 17, '#c993c9'); ball(g, 54, -50, 8, 8, '#ffb9cc', 0); });
    ball(g, 0, -8, 68, 60, '#c993c9'); ball(g, 0, 40, 74, 42, '#dfb0dd'); eyes(g, m, 29, -16); twice(g, () => ball(g, 24, 24, 6, 8, '#8d5590', 0));
    cheeks(g, 56, 40); smile(g, 48, 27, m); if (m !== 'happy') twice(g, () => shape(g, 'M12 58 L24 56 L20 68Z', '#fff', 3)); band(g, -62, '#e8729a');
    twice(g, () => { shape(g, 'M0 -64 Q10 -92 0 -104 Q-10 -92 0 -64Z', '#ff9dbb', 4); shape(g, 'M4 -64 Q28 -82 26 -98 Q8 -90 4 -64Z', '#ffc4d5', 4); });
  },
  krokodille(g, m) {
    nemes(g, '#e2502f'); ball(g, 0, -4, 62, 52, '#3fb39c'); twice(g, () => ball(g, 34, -34, 23, 23, '#3fb39c')); g.fillStyle = '#3fb39c'; g.fillRect(-50, -26, 100, 26);
    ball(g, 0, 38, 56, 40, '#5cc9b2'); eyes(g, m, 34, -34, 11, false); twice(g, () => ball(g, 15, 14, 5, 6, '#1d6f62', 0)); cheeks(g, 48, 20);
    smile(g, 36, 38, m); if (m !== 'happy') twice(g, () => { shape(g, 'M10 53 L22 50 L17 63Z', '#fff', 3); shape(g, 'M27 47 L37 40 L34 54Z', '#fff', 3); }); ball(g, 0, -62, 9, 9, '#2f62d0', 4);
  },
};
// Børn og computer på det første billede
function child(g, skin, hair, long, shirt) {
  shape(g, 'M-62 100 Q-56 56 0 56 Q56 56 62 100Z', shirt);
  if (long) shape(g, 'M0 -78 C70 -80 74 -10 72 56 L-72 56 C-74 -10 -70 -80 0 -78Z', hair);
  ball(g, 0, 4, 58, 56, skin); shape(g, 'M-60 0 C-66 -58 -34 -76 0 -76 C34 -76 66 -58 60 0 C48 -14 38 -30 30 -38 C6 -20 -34 -18 -60 0Z', hair);
  eyes(g, 'open', 23, 10, 8, false); cheeks(g, 38, 28); smile(g, 30, 14, 'open');
}
export const kid = (scale, n) => sprite(200, 220, scale, (g) => (n === 1 ? child(g, '#ffd9b8', '#a8632c', true, '#ff9dbb') : child(g, '#f0b98c', '#3b2620', false, '#7cc7f0')));
export const robot = (scale) => sprite(200, 220, scale, (g) => {
  g.lineWidth = 6; g.strokeStyle = INK; g.beginPath(); g.moveTo(0, -60); g.lineTo(0, -88); g.stroke(); ball(g, 0, -92, 10, 10, '#e2502f');
  g.fillStyle = '#b9c7d6'; box(g, -24, 62, 48, 26, 4); g.fill(); g.stroke(); box(g, -52, 84, 104, 14, 7); g.fill(); g.stroke();
  g.fillStyle = '#d8e2ec'; box(g, -78, -62, 156, 126, 22); g.fill(); g.stroke(); g.fillStyle = '#24506e'; box(g, -60, -45, 120, 92, 12); g.fill(); g.stroke();
  g.strokeStyle = '#7ff0dc'; g.lineWidth = 7; g.beginPath(); g.moveTo(-18, 20); g.quadraticCurveTo(0, 34, 18, 20); g.stroke(); twice(g, () => ball(g, 25, -8, 9, 12, '#7ff0dc', 0));
});

// ---------- Små ting ----------
export const star = (scale) => sprite(64, 64, scale, (g) => { let d = ''; for (let i = 0; i < 10; i++) { const r = i % 2 ? 12.5 : 27, a = (i * Math.PI) / 5 - Math.PI / 2; d += `${i ? 'L' : 'M'}${Math.cos(a) * r} ${Math.sin(a) * r}`; } shape(g, d + 'Z', '#ffd23e', 4.5); ball(g, -6, -8, 4, 3, '#fff6c8', 0); });
export const crown = (scale) => sprite(130, 90, scale, (g) => { shape(g, 'M-50 32 L-56 -20 L-28 4 L0 -34 L28 4 L56 -20 L50 32Z', '#ffd23e'); for (const [x, y] of [[-56, -22], [0, -36], [56, -22]]) ball(g, x, y, 7, 7, '#e2502f', 4); ball(g, 0, 18, 7, 7, '#2f62d0', 3); });
export const pyramid = (scale, on) => sprite(34, 30, scale, (g) => { shape(g, 'M0 -11 L14 11 L-14 11Z', on ? '#ffd23e' : 'rgba(255,255,255,.35)', 3, on ? INK : 'rgba(74,44,29,.45)'); if (on) shape(g, 'M0 -9 L12 10 L3 10Z', '#e8a41c', 0); });
const ICON = {
  igen(g) { g.lineWidth = 11; g.beginPath(); g.arc(0, 2, 22, -0.9, 4.1); g.stroke(); shape(g, 'M2 -34 L26 -18 L4 -4Z', '#fff', 5, '#fff'); },
  hjem(g) { shape(g, 'M0 -32 L36 0 L24 0 L24 30 L-24 30 L-24 0 L-36 0Z', '#fff', 5, '#fff'); g.fillStyle = '#e8744f'; g.fillRect(-7, 8, 14, 22); },
  videre(g) { shape(g, 'M-16 -26 L28 0 L-16 26Z', '#fff', 9, '#fff'); },
  menu(g) { g.lineWidth = 13; g.beginPath(); g.moveTo(-13, -20); g.lineTo(-13, 20); g.moveTo(13, -20); g.lineTo(13, 20); g.stroke(); },
  lyd(g) { shape(g, 'M-30 -11 L-15 -11 L4 -27 L4 27 L-15 11 L-30 11Z', '#fff', 5, '#fff'); g.lineWidth = 7; g.beginPath(); g.arc(8, 0, 13, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(8, 0, 26, -0.9, 0.9); g.stroke(); },
  stille(g) { shape(g, 'M-30 -11 L-15 -11 L4 -27 L4 27 L-15 11 L-30 11Z', '#fff', 5, '#fff'); g.lineWidth = 7; g.beginPath(); g.moveTo(14, -10); g.lineTo(33, 10); g.moveTo(33, -10); g.lineTo(14, 10); g.stroke(); },
};
export const button = (scale, name, color) => sprite(110, 110, scale, (g) => {
  ball(g, 0, 5, 49, 47, INK, 0); const f = g.createLinearGradient(0, -46, 0, 46); f.addColorStop(0, color); f.addColorStop(1, shade(color, -35)); ball(g, 0, 0, 47, 46, f, 5);
  g.lineWidth = 5; g.strokeStyle = 'rgba(255,255,255,.4)'; g.beginPath(); g.arc(0, 0, 39, 3.7, 5.7); g.stroke(); g.strokeStyle = '#fff'; ICON[name](g);
});
const shade = (hex, d) => '#' + [1, 3, 5].map((i) => Math.max(0, Math.min(255, parseInt(hex.slice(i, i + 2), 16) + d)).toString(16).padStart(2, '0')).join('');
// Rund ramme med en figur i. Farven er spillerens farve
export const medal = (scale, who, mood) => sprite(170, 170, scale, (g) => {
  ball(g, 0, 4, 74, 74, 'rgba(60,25,5,.35)', 0); const f = g.createRadialGradient(0, -20, 10, 0, 0, 74); f.addColorStop(0, '#fff8e2'); f.addColorStop(1, '#f3d79a');
  ball(g, 0, 0, 72, 72, COLOR[who], 4); ball(g, 0, 0, 62, 62, f, 3); g.save(); oval(g, 0, 0, 61, 61); g.clip(); g.scale(0.62, 0.62); g.translate(0, 14); DRAW[who](g, mood); g.restore();
});

// ---------- Baggrund ----------
// Dækker hele skærmen. (x0, y0, w, h) er det synlige område i spillets egne mål
export function scenery(g, x0, y0, w, h) {
  const r = random(5), x1 = x0 + w, y1 = y0 + h; g.lineJoin = g.lineCap = 'round';
  let f = g.createLinearGradient(0, Math.min(y0, 0), 0, 190); f.addColorStop(0, '#58b7e0'); f.addColorStop(0.65, '#bfe6e4'); f.addColorStop(1, '#ffe3a6'); g.fillStyle = f; g.fillRect(x0, y0, w, h);
  g.fillStyle = 'rgba(255,240,170,.35)'; oval(g, 1000, 62, 74, 74); g.fill(); g.fillStyle = '#fff0a8'; oval(g, 1000, 62, 46, 46); g.fill();
  g.fillStyle = 'rgba(255,255,255,.75)'; for (const [x, y, s] of [[170, 50, 1], [860, 34, 0.7], [440, 38, 0.6], [-160, 80, 1], [1420, 60, 1]]) for (const [a, b, c] of [[0, 0, 26], [28, -9, 30], [58, 0, 24], [28, 6, 34]]) { oval(g, x + a * s, y + b * s, c * s, c * s * 0.6); g.fill(); }
  const pyr = (x, y, s) => { shape(g, `M${x} ${y - s} L${x + s} ${y} L${x - s} ${y}Z`, '#f2c46d', 0); shape(g, `M${x} ${y - s} L${x + s} ${y} L${x + s * 0.28} ${y}Z`, '#d59b48', 0); g.strokeStyle = 'rgba(140,85,30,.25)'; g.lineWidth = 2; for (let i = 1; i < 6; i++) { const k = i / 6; g.beginPath(); g.moveTo(x - s * k, y - s + s * k); g.lineTo(x + s * k, y - s + s * k); g.stroke(); } shape(g, `M${x} ${y - s} L${x + s} ${y} L${x - s} ${y}Z`, null, 3.5, '#a56a2b'); };
  pyr(-190, 168, 110); pyr(330, 168, 122); pyr(210, 168, 74); pyr(1120, 168, 96); pyr(1450, 168, 100);
  // Nilen og sandet
  g.fillStyle = '#4fb3cf'; g.fillRect(x0, 142, w, 26); g.fillStyle = 'rgba(255,255,255,.5)'; for (let i = 0; i < 40; i++) g.fillRect(x0 + r() * w, 146 + r() * 16, 16 + r() * 26, 2);
  f = g.createLinearGradient(0, 160, 0, y1); f.addColorStop(0, '#f7dc98'); f.addColorStop(0.5, '#efc87a'); f.addColorStop(1, '#dfae5c'); g.fillStyle = f; g.beginPath(); g.moveTo(x0, 164); for (let x = x0; x <= x1 + 40; x += 40) g.lineTo(x, 163 + Math.sin(x / 90) * 5); g.lineTo(x1, y1); g.lineTo(x0, y1); g.fill();
  g.strokeStyle = 'rgba(180,120,50,.28)'; g.lineWidth = 4; for (let y = 200; y < y1; y += 34) { g.beginPath(); for (let x = x0; x <= x1 + 20; x += 20) g.lineTo(x, y + Math.sin(x / 70 + y) * 7); g.stroke(); }
  for (let i = 0; i < 90; i++) { g.fillStyle = r() < 0.5 ? 'rgba(160,100,40,.3)' : 'rgba(255,245,210,.6)'; oval(g, x0 + r() * w, 190 + r() * (y1 - 190), 2 + r() * 3, 2); g.fill(); }
  const palm = (x, y, s) => { g.save(); g.translate(x, y); g.scale(s, s); shape(g, 'M-9 0 Q-2 -60 10 -112 L22 -110 Q14 -50 12 0Z', '#b97a3c', 4.5); g.lineWidth = 3; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(-6 + i * 3, -i * 18); g.lineTo(11 + i * 1.6, -i * 18 - 4); g.stroke(); } for (const [a, b, c, d] of [[-60, -28, -66, 14], [-46, -58, -86, -28], [-10, -62, -34, -70], [40, -62, 66, -56], [62, -34, 92, -14], [50, -10, 62, 26]]) shape(g, `M16 -112 Q${16 + a} ${-112 + b} ${16 + c} ${-112 + d} Q${16 + a * 0.6} ${-112 + b * 0.35} 16 -106Z`, '#4fae52', 4); ball(g, 8, -102, 7, 7, '#8a4f22', 3); ball(g, 22, -100, 7, 7, '#8a4f22', 3); g.restore(); };
  palm(60, 178, 1.05); palm(1215, 180, 0.98); palm(-120, 190, 1.2); palm(1390, 190, 1.2);
  for (const [x, y] of [[70, 660], [250, 690], [930, 672], [1210, 668]]) { g.fillStyle = 'rgba(110,60,20,.2)'; oval(g, x, y + 9, 26, 8); g.fill(); g.strokeStyle = '#6f9b3d'; g.lineWidth = 5; for (const d of [-16, -7, 3, 13]) { g.beginPath(); g.moveTo(x + d * 0.4, y + 9); g.quadraticCurveTo(x + d * 0.5, y - 8, x + d, y - 17 + Math.abs(d) * 0.4); g.stroke(); } }
}
export function board(g, spots, colors) {
  const x = 34, y = 172, w = 1212, h = 430, r = 150;
  g.fillStyle = 'rgba(90,45,10,.3)'; box(g, x + 4, y + 22, w - 8, h, r); g.fill();
  g.fillStyle = '#6d3d1c'; box(g, x, y + 13, w, h, r); g.fill(); g.lineWidth = 5; g.strokeStyle = INK; g.stroke();
  let f = g.createLinearGradient(0, y, 0, y + h); f.addColorStop(0, '#d8934d'); f.addColorStop(0.5, '#c67c39'); f.addColorStop(1, '#b0692c'); g.fillStyle = f; box(g, x, y, w, h, r); g.fill();
  g.save(); g.clip(); const n = random(9); for (let i = 0; i < 46; i++) { g.strokeStyle = n() < 0.5 ? 'rgba(110,58,20,.2)' : 'rgba(255,205,135,.2)'; g.lineWidth = 1.5 + n() * 3; const yy = y + n() * h, a = n() * 9, xx = x + n() * w * 0.7, l = 200 + n() * 600; g.beginPath(); for (let k = 0; k <= l; k += 30) g.lineTo(xx + k, yy + Math.sin(k / 120 + a) * 6); g.stroke(); } g.restore();
  g.lineWidth = 5; g.strokeStyle = INK; box(g, x, y, w, h, r); g.stroke();
  g.lineWidth = 6; g.strokeStyle = '#f3c14a'; box(g, x + 12, y + 12, w - 24, h - 24, r - 12); g.stroke(); g.lineWidth = 2; g.strokeStyle = 'rgba(90,45,10,.5)'; box(g, x + 17, y + 17, w - 34, h - 34, r - 17); g.stroke();
  spots.forEach((s, i) => {
    const c = colors[i < 7 ? 0 : 1];
    oval(g, s.x, s.y, s.rx + 9, s.ry + 9); g.fillStyle = c; g.fill(); g.lineWidth = 4; g.strokeStyle = INK; g.stroke();
    f = g.createLinearGradient(0, s.y - s.ry, 0, s.y + s.ry); f.addColorStop(0, '#5f3315'); f.addColorStop(0.45, '#8a5226'); f.addColorStop(1, '#b67a40'); oval(g, s.x, s.y, s.rx, s.ry); g.fillStyle = f; g.fill(); g.lineWidth = 3.5; g.stroke();
    g.save(); oval(g, s.x, s.y, s.rx - 2, s.ry - 2); g.clip(); g.strokeStyle = 'rgba(40,15,0,.3)'; g.lineWidth = 16; oval(g, s.x, s.y + 11, s.rx + 4, s.ry + 4); g.stroke(); g.restore();
  });
}
export function random(s) { return () => { s = (s * 16807) % 2147483647; return s / 2147483647; }; }
