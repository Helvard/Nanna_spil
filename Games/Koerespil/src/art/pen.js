// Penslen: små tegnehjælpere, som alle tegningerne i mappen bruger.
// Alt tegnes i "streger", hvor 3 streger er 1 px i byen (en flise på 16 px er altså 48 streger).
export const U = 3;
export const TAU = Math.PI * 2;
export const INK = '#4a3428';

let c = null;
// Vælger det lærred, der tegnes på.
export function setPen(ctx) {
  c = ctx;
  c.lineJoin = c.lineCap = 'round';
}
export const pen = () => c;

export function shade(hex, f) {          // f < 0 mørkere, f > 0 lysere
  const n = parseInt(hex.slice(1), 16);
  const q = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.round(f < 0 ? v * (1 + f) : v + (255 - v) * f));
  return '#' + q.map((v) => v.toString(16).padStart(2, '0')).join('');
}
function paint(fill, stroke, lw = 2.5) {
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
export function el(x, y, rx, ry, fill, stroke, lw, rot = 0) {
  c.beginPath(); c.ellipse(x, y, rx, ry, rot, 0, TAU); paint(fill, stroke, lw);
}
export function rr(x, y, w, h, r, fill, stroke, lw) {
  c.beginPath(); c.roundRect(x, y, w, h, r); paint(fill, stroke, lw);
}
export function poly(pts, fill, stroke, lw) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); c.closePath(); paint(fill, stroke, lw);
}
export function line(pts, stroke, lw) {
  c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); paint(null, stroke, lw);
}
export function arc(x, y, r, a, b, stroke, lw) {
  c.beginPath(); c.arc(x, y, r, a, b); paint(null, stroke, lw);
}
export function path(d, fill, stroke, lw = 2.5) {
  const p = new Path2D(d);
  if (fill) { c.fillStyle = fill; c.fill(p); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(p); }
}
export function at(x, y, s, fn, rot = 0) {
  c.save(); c.translate(x, y); c.rotate(rot); c.scale(s, s); fn(); c.restore();
}
// Tegner kun inden for en form (en funktion, der lægger en sti, eller en sti som tekst).
export function clip(shape, fn) {
  c.save();
  if (typeof shape === 'string') c.clip(new Path2D(shape));
  else { c.beginPath(); shape(c); c.clip(); }
  fn(); c.restore();
}
export const shadow = (x, y, rx, ry) => el(x, y, rx, ry, 'rgba(40,55,20,.2)');
export function heart(x, y, s, fill = '#ff5f74', stroke = '#a8283c') {
  c.beginPath(); c.moveTo(x, y + s * 0.9);
  c.bezierCurveTo(x - s * 1.5, y - s * 0.1, x - s * 0.8, y - s * 1.1, x, y - s * 0.35);
  c.bezierCurveTo(x + s * 0.8, y - s * 1.1, x + s * 1.5, y - s * 0.1, x, y + s * 0.9);
  paint(fill, stroke);
  if (stroke) el(x - s * 0.5, y - s * 0.35, s * 0.2, s * 0.13, 'rgba(255,255,255,.75)', null, 0, -0.6);
}
// Faste "tilfældige" tal, så byen ser ens ud hver gang.
export function rng(seed) { let s = seed * 7919 + 17; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
