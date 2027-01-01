// Tegner en hel bane (jord, vej, kantsten, startlinje, pytter og småt pynt) én gang, så den er gratis at vise bagefter.
import { THEMES, DECO, rng, trace } from '../../Mudderdyr/src/ground.js';
import { WW, WH, HALF } from './data.js';
import { isBig } from './art.js';

const CURB = { meadow: '#f0604a', beach: '#4a9ae8', farm: '#57a84e', forest: '#f2924a', desert: '#37b3a8', snow: '#5b8def', candy: '#ff6f9c', space: '#ffd23e' };
const PUDDLE = { farm: ['#7a5233', '#5f3d25', '#a37a52'], forest: ['#7a5233', '#5f3d25', '#a37a52'], desert: ['#5cb9dd', '#3a8ab5', '#a8e2fb'], snow: ['#a9dcf5', '#6fb0d8', '#e9f8ff'], candy: ['#a9633c', '#6e3a20', '#cf8f63'], space: ['#54e0a8', '#2a9a70', '#b8ffe0'] };
const TAU = Math.PI * 2;
function el(c, x, y, rx, ry, fill, stroke, lw = 2.5) { c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU); if (fill) { c.fillStyle = fill; c.fill(); } if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); } }

// Hvor pynten står. De store ting kommer i løbet som billeder for sig, så bilerne kan køre bag om dem.
export function placeDeco(track, def, seed) {
  const th = THEMES[def.theme], rand = rng(seed + 3), put = [];
  const clear = (x, y, r) => track.points.every(([a, b]) => (a - x) ** 2 + (b - y) ** 2 > r * r);
  for (let i = 0; i < 2600 && put.length < 190; i++) {
    const name = th.deco[Math.floor(rand() * th.deco.length)], big = isBig(name), r = DECO[name].r, x = 10 + rand() * (WW - 20), y = 24 + rand() * (WH - 30);
    if (!clear(x, y, HALF + (big ? 30 : 18)) || (big && !clear(x, y - 34, HALF + 24))) continue;
    if (put.some((p) => Math.hypot(p.x - x, p.y - y) < (p.r + r) * 1.1)) continue;
    put.push({ name, big, r, x, y, n: Math.floor(rand() * 99) });
  }
  return put.sort((a, b) => a.y - b.y);
}

function road(c, track, def, th, z = 1) {
  const closed = [...track.points, track.points[0], track.points[1]], go = (w, col, dash = []) => { trace(c, closed); c.setLineDash(dash); c.lineWidth = w * z; c.strokeStyle = col; c.stroke(); c.setLineDash([]); };
  c.lineJoin = 'round'; c.lineCap = 'butt';
  go(HALF * 2 + 36, 'rgba(40,40,20,.13)'); go(HALF * 2 + 22, 'rgba(50,40,40,.75)'); go(HALF * 2 + 16, '#fff');
  const q = track.length / (Math.round(track.length / 68) * 2);                // hele antal felter, så mønstret går op
  go(HALF * 2 + 16, CURB[def.theme], [q, q]); go(HALF * 2, th.edge); go(HALF * 2 - 7, th.path);
}
function checker(c, track, z = 1) {
  const p = track.at(0), s = 11 * z;
  c.save(); c.translate(p.x, p.y); c.rotate(p.a);
  const n = Math.round((HALF * 2) / 11);
  for (let i = 0; i < 3; i++) for (let j = 0; j < n; j++) { c.fillStyle = (i + j) % 2 ? '#3a3444' : '#fff'; c.fillRect(-16 + i * s, -HALF + j * 11, s + 0.3, 11.3); }
  c.restore();
}

export function drawTrack(c, race, def, deco, seed) {
  const th = THEMES[def.theme], rand = rng(seed + 11), T = race.track;
  c.fillStyle = th.base; c.fillRect(0, 0, WW, WH);
  for (let i = 0; i < 130; i++) { c.globalAlpha = 0.6; el(c, rand() * WW, rand() * WH, 45 + rand() * 100, 25 + rand() * 50, th.blot[i % 2]); }
  c.globalAlpha = 1;
  road(c, T, def, th);
  for (let i = 0; i < T.length / 16; i++) { const p = T.at(rand() * T.length, (rand() - 0.5) * HALF * 1.8); el(c, p.x, p.y, 2 + rand() * 3, 1.5 + rand() * 2, th.edge); }
  // hvide vinkler på vejen viser, hvilken vej man skal køre
  for (let d = 190; d < T.length - 150; d += 260) {
    if ([...race.pads, ...race.slips].some((q) => Math.abs(q.d - d) < 90)) continue;
    const p = T.at(d); c.save(); c.translate(p.x, p.y); c.rotate(p.a); c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 10; c.lineCap = c.lineJoin = 'round';
    for (const x of [-12, 12]) { c.beginPath(); c.moveTo(x - 9, -17); c.lineTo(x + 7, 0); c.lineTo(x - 9, 17); c.stroke(); } c.restore();
  }
  checker(c, T);
  for (const q of race.slips) {
    const [a, b, hi] = PUDDLE[def.theme] || PUDDLE.farm; c.save(); c.translate(q.x, q.y);
    for (const [k, col] of [[1.1, b], [1, a]]) for (const [x, y, rx, ry] of [[-4, 0, 34, 23], [20, -9, 18, 13], [-22, 11, 17, 12], [14, 13, 16, 10]]) el(c, x, y, rx * k, ry * k, col);
    el(c, -10, -7, 13, 4.5, hi); el(c, 18, -12, 6, 2.5, hi); c.restore();
  }
  for (const q of race.pads) {
    c.save(); c.translate(q.x, q.y); c.rotate(q.a); c.beginPath(); c.roundRect(-40, -28, 80, 56, 12); c.fillStyle = '#ff9f1c'; c.fill(); c.strokeStyle = '#a3541b'; c.lineWidth = 3.5; c.stroke();
    c.strokeStyle = '#fff6c9'; c.lineWidth = 9; c.lineCap = c.lineJoin = 'round'; for (const x of [-20, 0, 20]) { c.beginPath(); c.moveTo(x - 6, -15); c.lineTo(x + 8, 0); c.lineTo(x - 6, 15); c.stroke(); } c.restore();
  }
  for (const p of deco) if (!p.big) { c.save(); c.translate(p.x, p.y); DECO[p.name].draw(c, p.n); c.restore(); }
}
// En lille tegning af banen til kortet, w x h med (0,0) i midten.
export function drawThumb(c, track, def, w, h) {
  const th = THEMES[def.theme], s = Math.min(w / (WW - 120), h / (WH - 120));
  c.save(); c.scale(s, s); c.translate(-WW / 2, -WH / 2); road(c, track, def, th); checker(c, track, 2.4); c.restore();
}
export const themeOf = (def) => THEMES[def.theme];
