// Al grafik tegnes i kode, når spillet starter. Penslen lånes fra Kørespil, dyrene og pynten fra Mudderdyr og Nanna fra forsiden.
import { el, rr, path, line, poly, at, arc, clip, heart, setPen, pen, shade, INK, TAU } from '../../Koerespil/src/art/pen.js';
import { THEMES, DECO } from '../../Mudderdyr/src/ground.js';
import { billede, FIGUR, FELT } from '../../Verden/src/tegn.js';
import { TRACKS } from './data.js';

// ---------- Bilen set fra oven med fronten mod højre. motor, daek og turbo (0-3) kan ses på den ----------
export const CAR = { w: 150, h: 104 };           // feltet, den tegnes i
export function raceCar(p, { motor = 0, daek = 0, turbo = 0 } = {}) {
  const k = shade(p, -0.55), l = shade(p, 0.4);
  // raketter bagpå
  const tubes = [[], [0], [-13, 13], [-17, 0, 17]][turbo];
  for (const y of tubes) { rr(-69, y - 7, 24, 14, 5, '#dfe5ee', '#5c6679', 2.5); rr(-71, y - 8, 7, 16, 3, '#ff9f1c', '#a3541b', 2.2); }
  // hjul: større og med mønster for hvert trin
  const ww = 24 + daek * 3.5, wh = 14 + daek * 2.6;
  for (const x of [-31, 32]) for (const s of [-1, 1]) {
    const y = s * (33 + daek);
    rr(x - ww / 2, y - wh / 2, ww, wh, 5.5, '#4d4856', '#2a2630');
    if (daek) for (let i = -1; i < 2; i++) line([[x + i * ww * 0.28, y - wh * 0.3], [x + i * ww * 0.28, y + wh * 0.3]], daek === 3 ? '#ffd23e' : '#2a2630', 3);
  }
  path('M-52 -20 Q-54 -31 -38 -31 L16 -31 Q34 -31 46 -19 Q56 -9 56 0 Q56 9 46 19 Q34 31 16 31 L-38 31 Q-54 31 -52 20Z', p, k, 3);
  clip('M-52 -20 Q-54 -31 -38 -31 L16 -31 Q34 -31 46 -19 Q56 -9 56 0 Q56 9 46 19 Q34 31 16 31 L-38 31 Q-54 31 -52 20Z', () => {
    rr(-60, -5.5, 130, 11, 0, '#fff'); rr(-60, -31, 130, 8, 0, 'rgba(255,255,255,.28)'); rr(-60, 23, 130, 9, 0, 'rgba(20,20,60,.16)');
  });
  for (const s of [-1, 1]) { el(45, s * 15, 4.5, 6.5, '#fff3b0', '#a07a28', 2.2, s * 0.5); }
  // motoren: rør på siden og så et stort indsug foran
  if (motor > 0) for (const s of [-1, 1]) for (let i = 0; i < motor; i++) line([[4 - i * 9, s * 26], [-2 - i * 9, s * 36]], '#5c6679', 6.5), line([[4 - i * 9, s * 26], [-2 - i * 9, s * 36]], '#e6ebf2', 3.2);
  if (motor > 1) { rr(24, -10, 17, 20, 5, '#59606f', '#2a2630', 2.4); for (const y of [-4.5, 0, 4.5]) line([[28, y], [37, y]], '#c9d2de', 2.2); }
  if (motor > 2) { rr(-60, -35, 13, 70, 5, l, k, 2.8); for (const s of [-1, 1]) heart(-53.5, s * 23, 4.5, '#fff', null); }
  // sædet
  rr(-33, -19, 42, 38, 15, '#5b4636', k, 2.8); rr(-31, -15, 12, 30, 6, '#8a6b52');
  path('M7 -17 Q16 0 7 17', null, '#bfe8fa', 5);
}
const carShadow = (d = 0) => rr(-54, -36 - d, 110, 72 + d * 2, 24, 'rgba(40,35,20,.26)');

// ---------- Småting ----------
function star(x, y, r, fill, stroke, lw = 3) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, q = i % 2 ? r * 0.5 : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } poly(p, fill, stroke, lw); }
function cup(fill, ink) {
  for (const s of [-1, 1]) { const c = pen(); c.beginPath(); c.ellipse(s * 19, -11, 9, 10, 0, 0, TAU); c.strokeStyle = ink; c.lineWidth = 8; c.stroke(); c.strokeStyle = fill; c.lineWidth = 3.5; c.stroke(); }
  rr(-5, 8, 10, 14, 2, shade(fill, -0.15), ink, 2.5); rr(-17, 19, 34, 10, 4, '#8a5a3a', '#4a3428', 2.5);
  path('M-20 -27 L20 -27 Q20 12 0 12 Q-20 12 -20 -27Z', fill, ink, 3); path('M-14 -22 Q-14 -2 -7 5', null, 'rgba(255,255,255,.7)', 4); star(3, -10, 8, '#fff', null);
}
const coin = (s = 1) => at(0, 0, s, () => { el(0, 2, 17, 17, '#b5761a'); el(0, 0, 17, 17, '#ffd23e', '#a8741a', 3); el(0, 0, 11.5, 11.5, '#ffe582', '#e0a52a', 2); star(0, 0.5, 7.5, '#f2a93b', null); });
const rocket = () => at(0, 0, 1, () => {
  path('M-20 -7 Q-34 0 -20 7 Q-24 0 -20 -7Z', '#ff9f1c', '#c9541b', 2); for (const s of [-1, 1]) poly([[-10, s * 9], [-22, s * 18], [-21, s * 5]], '#ef4b55', '#8c1c30', 2.4);
  path('M-20 -10 L6 -10 Q22 -8 27 0 Q22 8 6 10 L-20 10Z', '#fff', '#5c6679', 2.8); path('M11 -9 Q23 -7 27 0 Q23 7 11 9Z', '#ef4b55', '#8c1c30', 2.2); el(0, 0, 5, 5, '#6cc5f0', '#2f5f8a', 2.2);
});
function tyre(lv = 1) { el(0, 0, 27, 27, '#4d4856', '#2a2630', 3); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; line([[Math.cos(a) * 21, Math.sin(a) * 21], [Math.cos(a) * 26, Math.sin(a) * 26]], lv ? '#ffd23e' : '#2a2630', 3.5); } el(0, 0, 14, 14, '#e6e9f0', '#2a2630', 2.5); for (let i = 0; i < 5; i++) el(Math.cos(i * 1.257) * 8, Math.sin(i * 1.257) * 8, 2.2, 2.2, '#8e94a6'); el(0, 0, 3.5, 3.5, '#8e94a6'); }
function motor() {
  rr(-24, -10, 48, 32, 7, '#8d97a8', '#3f4656', 3); for (const x of [-15, 0, 15]) { rr(x - 7, -25, 14, 18, 4, '#ef4b55', '#8c1c30', 2.5); line([[x - 4, -19], [x + 4, -19]], '#ffb3b8', 2.2); }
  for (const y of [-1, 6, 13]) line([[-16, y], [6, y]], '#5c6679', 3); el(16, 9, 6, 6, '#ffd23e', '#8a6a1e', 2.2); for (const s of [-1, 1]) rr(s * 27 - 4, 0, 8, 14, 3, '#5c6679', '#3f4656', 2);
}
function bucket(col) { at(0, 2, 1, () => { arc(0, -10, 17, Math.PI * 1.05, Math.PI * 1.95, '#7b8596', 3.5); path('M-19 -9 L19 -9 L15 23 Q0 28 -15 23Z', '#e6ebf2', '#5c6679', 2.8); el(0, -9, 19, 6.5, col, shade(col, -0.45), 2.5); path('M6 -5 L16 -6 L15 8 Q11 13 9 7 Q7 2 6 -5Z', col, null); }); }
const play = () => { el(0, 3, 37, 37, '#2f7a3c'); el(0, 0, 37, 37, '#57bf62', '#2f7a3c', 3.5); poly([[-10, -18], [-10, 18], [20, 0]], '#fff', '#fff', 5); };
const key = (w, fn) => { rr(-w / 2, -17, w, 38, 9, '#b9ae9c', INK, 2.5); rr(-w / 2, -21, w, 36, 9, '#fff', INK, 2.5); fn(); };
function startFlag() {                            // ternet flag ved startlinjen, foden i (0,0)
  line([[0, 0], [0, -84]], INK, 9); line([[0, 0], [0, -84]], '#fff6e0', 4.5); rr(0, -84, 56, 38, 4, '#fff', INK, 3);
  clip((c) => c.roundRect(1.5, -82.5, 53, 35, 3), () => { for (let i = 0; i < 5; i++) for (let j = 0; j < 3; j++) if ((i + j) % 2) rr(1.5 + i * 10.7, -83 + j * 12, 10.7, 12, 0, '#3a3444'); });
}
const BIG = new Set(['tree', 'palm', 'pine', 'snowpine', 'snowman', 'rock', 'lolly', 'cupcake', 'hay', 'cactus', 'redrock', 'planet', 'rocket', 'mushroom', 'pumpkin', 'sunflower', 'ball', 'bush']);   // står op, så bilerne kan køre bagved
export const isBig = (n) => BIG.has(n);

// Navn -> [bredde, højde, x og y for (0,0) i feltet, tegning]
function drawings() {
  const A = {}, mid = (n, w, h, f) => { A[n] = [w, h, w / 2, h / 2, f]; };
  for (const t of TRACKS) for (const n of THEMES[t.theme].deco) if (BIG.has(n)) for (const i of [0, 1, 2]) A[`${n}${i}`] = [104, 106, 52, 92, () => DECO[n].draw(pen(), i)];
  for (const [n, f, i] of [['cup1', '#ffd23e', '#a8741a'], ['cup2', '#dfe6ee', '#6f7c92'], ['cup3', '#e59a5c', '#8a4a22']]) mid(n, 66, 66, () => cup(f, i));
  mid('cup0', 66, 66, () => { pen().globalAlpha = 0.35; cup('#cfc8ba', '#9a9283'); pen().globalAlpha = 1; });
  mid('coin', 42, 42, () => coin()); mid('coinBig', 62, 62, () => coin(1.5));
  mid('rocket', 68, 44, rocket); mid('rocketOff', 68, 44, () => { pen().globalAlpha = 0.3; rocket(); pen().globalAlpha = 1; });
  mid('motor', 70, 62, motor); mid('daek', 62, 62, () => tyre()); mid('turbo', 68, 62, () => at(0, 0, 1.05, rocket, -0.6));
  mid('play', 84, 84, play);
  mid('flagLap', 36, 42, () => { line([[-11, 18], [-11, -17]], INK, 5); poly([[-9, -17], [15, -10], [-9, 1]], '#57bf62', '#2f7a3c', 2.5); });
  mid('flagLapOff', 36, 42, () => { line([[-11, 18], [-11, -17]], '#b8ae9c', 5); poly([[-9, -17], [15, -10], [-9, 1]], '#e6dfd0', '#b8ae9c', 2.5); });
  mid('pipOn', 26, 20, () => rr(-10, -7, 20, 14, 5, '#57bf62', '#2f7a3c', 2.5)); mid('pipOff', 26, 20, () => rr(-10, -7, 20, 14, 5, '#e6dfd0', '#b8ae9c', 2.5));
  mid('lock', 50, 56, () => { arc(0, -6, 11, Math.PI, 0, '#7b6a55', 6); rr(-18, -4, 36, 27, 7, '#ffcf5c', '#8a6a2a', 3); el(0, 7, 4, 4, '#8a6a2a'); line([[0, 8], [0, 15]], '#8a6a2a', 4); });
  mid('check', 44, 40, () => { line([[-13, 0], [-4, 10], [14, -11]], '#2f7a3c', 12); line([[-13, 0], [-4, 10], [14, -11]], '#7bd88f', 7); });
  for (const [n, off] of [['lampOff', 1], ['lampRed', '#ff4b55'], ['lampGreen', '#54d665']]) mid(n, 84, 84, () => { if (off !== 1) el(0, 0, 40, 40, off + '55'); el(0, 0, 29, 29, off === 1 ? '#5b5566' : off, '#2a2630', 4); el(-9, -11, 9, 5.5, `rgba(255,255,255,${off === 1 ? 0.18 : 0.7})`, null, 0, -0.5); });
  mid('arrow', 76, 66, () => poly([[-30, -11], [2, -11], [2, -26], [32, 0], [2, 26], [2, 11], [-30, 11]], '#ffc93c', '#a8661a', 4));
  mid('space', 130, 52, () => key(108, () => line([[-22, -4], [-22, 4], [22, 4], [22, -4]], INK, 3.5)));
  mid('button', 70, 62, () => { el(0, 10, 29, 19, '#8c1c30'); el(0, 0, 29, 21, '#ef4b55', '#8c1c30', 3.5); el(-10, -8, 9, 5, 'rgba(255,255,255,.65)'); });
  const k1 = (x, y, r) => at(x, y, 1, () => key(40, () => at(0, -3, 1, () => poly([[-7, 6], [7, 6], [0, -7]], INK, INK, 3), r)));
  mid('keys', 140, 100, () => { k1(0, -24, 0); k1(-44, 20, -Math.PI / 2); k1(0, 20, Math.PI); k1(44, 20, Math.PI / 2); });
  mid('stick', 110, 100, () => { el(0, 30, 36, 15, '#8d97a5', '#5b6675', 3); line([[0, 26], [0, -6]], '#5b6675', 10); el(0, -14, 18, 17, '#ef4b55', '#8c1c30', 3); el(-6, -21, 6, 4, 'rgba(255,255,255,.65)'); for (const s of [-1, 1]) poly([[s * 42, -14], [s * 31, -23], [s * 31, -5]], '#ffc93c', '#a8661a', 2.5); });
  mid('finger', 90, 100, () => { arc(0, -8, 32, 0, TAU, 'rgba(255,255,255,.9)', 6); for (const [c, w] of [[INK, 25], ['#ffe0c2', 18]]) line([[0, -8], [6, 40]], c, w); });
  mid('sound', 52, 48, () => { path('M-18 -7 L-9 -7 L3 -17 L3 17 L-9 7 L-18 7Z', '#fff', INK, 3); arc(5, 0, 9, -0.9, 0.9, INK, 3.5); arc(5, 0, 17, -0.9, 0.9, INK, 3.5); });
  mid('mute', 52, 48, () => { path('M-18 -7 L-9 -7 L3 -17 L3 17 L-9 7 L-18 7Z', '#fff', INK, 3); line([[10, -7], [22, 7]], '#e2495b', 5); line([[22, -7], [10, 7]], '#e2495b', 5); });
  A.startFlag = [80, 100, 24, 94, startFlag];
  // det, der flyver
  mid('star', 26, 26, () => star(0, 0, 11, '#ffd95c', '#b98a1e', 2)); mid('dust', 24, 24, () => el(0, 0, 10, 10, 'rgba(255,250,235,.75)'));
  mid('leaf', 18, 14, () => el(0, 0, 7, 4.5, '#6fb84e', '#3f7a35', 1.6, 0.4)); mid('flame', 34, 22, () => { path('M14 -8 Q-14 -10 -16 0 Q-14 10 14 8Z', '#ff9f1c'); path('M14 -5 Q-4 -5 -6 0 Q-4 5 14 5Z', '#fff0a0'); });
  mid('drop', 14, 14, () => el(0, 0, 5, 5, '#fff', 'rgba(70,60,60,.45)', 1.5));
  ['#ff5f74', '#ffd23e', '#57bf62', '#4a9ae8', '#b48cf0'].forEach((f, i) => mid('conf' + i, 14, 18, () => rr(-5, -7, 10, 14, 2, f)));
  mid('carShadow', CAR.w, CAR.h, () => carShadow(2));
  return A;
}

// Hovederne (i bilerne og på skærmen) og hele figurer (på skamlen). Klippes ud af figurerne.
const who = (name, mood) => (name === 'nanna' ? FIGUR.person('nanna', { mood }) : FIGUR.dyr(name, mood));
export const HEAD = [-32, -72, 64, 53];
function figures() {
  const names = ['nanna', ...new Set(TRACKS.flatMap((t) => t.rivals))], F = {};
  for (const n of names) for (const m of ['', 'glad']) {
    F[`head_${n}${m}`] = [HEAD, who(n, m), true];
    F[`body_${n}${m}`] = [FELT, who(n, m)];
  }
  return F;
}

// Samler alt i ét billede. S = rigtige pixels pr. spil-pixel.
export function buildAtlas(scene, S) {
  const jobs = [], tmp = document.createElement('canvas'), t = tmp.getContext('2d');
  for (const [name, [w, h, ox, oy, draw]] of Object.entries(drawings())) jobs.push({ name, w, h, paint(c, x, y) {
    tmp.width = Math.ceil(w * S); tmp.height = Math.ceil(h * S); t.setTransform(S, 0, 0, S, ox * S, oy * S); setPen(t); draw(); c.drawImage(tmp, x, y);
  } });
  for (const [name, [box, draw, round]] of Object.entries(figures())) jobs.push({ name, w: box[2] * 1.3, h: box[3] * 1.3, paint(c, x, y) {
    const b = billede(S * 1.3, box, draw, true);
    if (round) { const q = b.getContext('2d'); q.globalCompositeOperation = 'destination-in'; q.beginPath(); q.roundRect(box[0], box[1], box[2], box[3], [0, 0, 20, 20]); q.fill(); }        // rund forneden, så de sidder pænt i bilen
    c.drawImage(b, x, y);
  } });
  jobs.sort((a, b) => b.h - a.h);
  const max = S > 1 ? 2048 * Math.ceil(S / 2) : 2048; let x = 0, y = 0, row = 0;
  for (const j of jobs) { j.W = Math.ceil(j.w * S); j.H = Math.ceil(j.h * S); if (x + j.W + 2 > max) { x = 0; y += row + 2; row = 0; } j.x = x; j.y = y; x += j.W + 2; row = Math.max(row, j.H); }
  const canvas = document.createElement('canvas'); canvas.width = max; canvas.height = y + row;
  const c = canvas.getContext('2d');
  for (const j of jobs) j.paint(c, j.x, j.y);
  const tex = scene.textures.addCanvas('art', canvas);
  for (const j of jobs) tex.add(j.name, 0, j.x, j.y, j.W, j.H);
}
// Et billede af en bestemt bil. Størrelsen er z gange den, der køres med.
export function carTexture(scene, S, color, parts, z = 1) {
  const key = `bil-${color}-${parts.motor || 0}${parts.daek || 0}${parts.turbo || 0}-${z}`;
  if (!scene.textures.exists(key)) {
    const k = S * z, tex = scene.textures.createCanvas(key, Math.ceil(CAR.w * k), Math.ceil(CAR.h * k)), c = tex.getContext();
    c.setTransform(k, 0, 0, k, (CAR.w * k) / 2, (CAR.h * k) / 2); setPen(c); raceCar(color, parts); tex.refresh();
  }
  return key;
}
export { bucket, rocket };
