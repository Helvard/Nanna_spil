// Lærredet: skalering, billeder og hvor alting ligger. Spillets egne mål er 1280 x 720.
import * as A from './art.js';
export const X0 = 280, GAP = 144;                  // første hul og afstanden mellem hullerne
const STORE = { rx: 61, ry: 142 }, PIT = { rx: 62, ry: 60 };
// Plads 0-13 (se rules.js): x, y og størrelse
export const SPOTS = Array.from({ length: 14 }, (_, i) => {
  if (i === 6) return { x: 1147, y: 387, ...STORE };
  if (i === 13) return { x: 133, y: 387, ...STORE };
  return i < 6 ? { x: X0 + i * GAP, y: 480, ...PIT } : { x: X0 + (12 - i) * GAP, y: 294, ...PIT };
});
export const BADGE = SPOTS.map((s, i) => (i === 6 || i === 13 ? { x: s.x, y: s.y + 176 } : i < 6 ? { x: s.x, y: 566 } : { x: s.x, y: 208 }));
export const MEDAL = [{ x: 640, y: 654 }, { x: 640, y: 92 }];

const back = document.getElementById('bag'), front = document.getElementById('spil');
export const view = { scale: 1, ox: 0, oy: 0, w: 0, h: 0, pic: {}, g: null };
const forced = +new URLSearchParams(location.search).get('skala') || 0;
const slow = /arm|aarch64/i.test(navigator.platform) && navigator.hardwareConcurrency <= 4;   // Raspberry Pi

export function resize() {
  const cw = innerWidth, ch = innerHeight, dpr = forced || (slow ? 1 : Math.min(devicePixelRatio || 1, 2));
  view.css = Math.min(cw / A.W, ch / A.H); view.ox = (cw - A.W * view.css) / 2; view.oy = (ch - A.H * view.css) / 2;
  view.scale = view.css * dpr; view.w = cw / view.css; view.h = ch / view.css; view.x0 = -view.ox / view.css; view.y0 = -view.oy / view.css;
  for (const c of [back, front]) { c.width = Math.round(cw * dpr); c.height = Math.round(ch * dpr); }
  view.g = front.getContext('2d'); view.back = back.getContext('2d');
  for (const g of [view.g, view.back]) g.setTransform(view.scale, 0, 0, view.scale, view.ox * dpr, view.oy * dpr);
  view.pic = {};
  backdrop(view.last);
}
// Baggrunden tegnes kun, når den ændrer sig. Med colors er brættet med
export function backdrop(colors) {
  view.last = colors;
  A.scenery(view.back, view.x0, view.y0, view.w, view.h);
  if (colors) A.board(view.back, SPOTS, colors);
}
// Laver et billede første gang, det skal bruges, og gemmer det
export function pic(name, ...a) {
  const k = name + a.join();
  return (view.pic[k] ||= A[name](view.scale, ...a));
}
export const toGame = (e) => ({ x: (e.clientX - view.ox) / view.css, y: (e.clientY - view.oy) / view.css });

// Stenene i en skål ligger i en bunke fra bunden og op. Er der mange, rykker de tættere sammen
const heaps = {};
function heap(n) {
  if (heaps[n]) return heaps[n];
  for (let dx = 29; ; dx -= 1) {
    const dy = dx * 0.82, l = [];
    for (let y = 118; y > -118 && l.length < n; y -= dy) {
      const half = 43 * Math.sqrt(1 - (y / 126) ** 2), m = Math.min(Math.floor((2 * half) / dx) + 1, n - l.length);
      for (let i = 0; i < m; i++) l.push({ x: (i - (m - 1) / 2) * dx, y });
    }
    if (l.length >= n) return (heaps[n] = l);
  }
}
// Faste pladser til stenene. I hullerne ligger de i ringe, så de er nemme at tælle
export function seat(spot, k, n) {
  const s = SPOTS[spot];
  if (spot === 6 || spot === 13) {
    const p = heap(n)[k];
    return { x: s.x + p.x, y: s.y + p.y };
  }
  if (n === 1) return { x: s.x, y: s.y };
  if (n > 14) { const r = 44 * Math.sqrt((k + 0.5) / n), a = k * 2.39996; return { x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r * 0.92 }; }
  const inner = n <= 5 ? 0 : n <= 8 ? 1 : n <= 11 ? 3 : 4, outer = n - inner, ring = k >= inner;
  const m = ring ? outer : inner, r = ring ? (n <= 2 ? 16 : n <= 4 ? 22 : n <= 5 ? 26 : n <= 7 ? 33 : 41) : inner === 1 ? 0 : 17, a = ((ring ? k - inner : k) / m) * Math.PI * 2 - Math.PI / 2 + (m === 4 ? Math.PI / 4 : m === 2 ? Math.PI / 2 : 0);
  return { x: s.x + Math.cos(a) * r, y: s.y + Math.sin(a) * r * 0.95 };
}
