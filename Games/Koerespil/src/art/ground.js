// Jorden: græs, veje, mudder, sø, blomster og husenes skygger tegnes én gang i store stykker,
// når spillet starter. Så koster det næsten ingenting at vise den, mens bilen kører.
import { el, line, path, at, setPen, shadow, rng, rr, U, TAU } from './pen.js';
import { worldFrame } from './atlas.js';

const TILE = 48; // en flise i streger
const GRASS = { base: '#a5d66f', blot: ['#97cb60', '#b3df80'] };
const FOREST = { base: '#7dbb6a', blot: ['#70ad5e', '#8bc878'] };
const ROAD = '#ecd9a6', EDGE = '#c9ae72';

// Vejenes omrids som lukkede kurver med runde hjørner, fundet ud fra flisekortet.
function roadShape(grid) {
  const H = grid.length, W = grid[0].length;
  const on = (x, y) => y >= 0 && x >= 0 && y < H && x < W && grid[y][x];
  const next = new Map();
  const edge = (x1, y1, x2, y2) => next.set(`${x1},${y1}`, [x2, y2]);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!on(x, y)) continue;
    if (!on(x, y - 1)) edge(x, y, x + 1, y);
    if (!on(x + 1, y)) edge(x + 1, y, x + 1, y + 1);
    if (!on(x, y + 1)) edge(x + 1, y + 1, x, y + 1);
    if (!on(x - 1, y)) edge(x, y + 1, x, y);
  }
  const shape = new Path2D();
  while (next.size) {
    const pts = [];
    let key = next.keys().next().value;
    while (next.has(key)) { const p = next.get(key); next.delete(key); pts.push(p); key = p.join(); }
    const n = pts.length, dir = (i) => [pts[(i + 1) % n][0] - pts[i][0], pts[(i + 1) % n][1] - pts[i][1]];
    const corners = pts.filter((_, i) => dir((i + n - 1) % n).join() !== dir(i).join()).map(([x, y]) => [x * TILE, y * TILE]);
    const m = corners.length, between = (a, b) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
    shape.moveTo(...between(corners[m - 1], corners[0]));
    corners.forEach((p, i) => shape.arcTo(...p, ...between(p, corners[(i + 1) % m]), 26));
    shape.closePath();
  }
  return shape;
}

const FLOWERS = ['#ff8fa3', '#ffd95c', '#ffffff', '#b48cf0', '#ff9f6b'];
const DECO = {
  flower(n) { const k = FLOWERS[n % 5]; for (let i = 0; i < 5; i++) el(Math.cos((i / 5) * TAU) * 5, Math.sin((i / 5) * TAU) * 5 - 6, 4, 4, k); el(0, -6, 3.2, 3.2, k === '#ffd95c' ? '#e8893a' : '#ffc93c'); },
  tuft() { for (const x of [-5, 0, 5]) path(`M${x} 0 Q${x} -6 ${x * 1.7} -10`, null, 'rgba(60,110,40,.5)', 2.5); },
  mushroom(n) { shadow(0, 0, 11, 4); rr(-4, -12, 8, 13, 3, '#fff3dc', '#6b4a3a', 2); path('M-12 -11 A12 12 0 0 1 12 -11Z', n % 2 ? '#e2495b' : '#f2924a', '#6b4a3a', 2); for (const [x, y] of [[-5, -16], [3, -19], [7, -14]]) el(x, y, 2, 2, '#fff'); },
};

// `t`: byens kort (se town.js): grid, mud [x0, x1], darkY, pond, shadows, busy(x, y).
function drawGround(c, t, W, H) {
  const rand = rng(11), darkY = t.darkY * TILE;
  setPen(c);
  c.fillStyle = GRASS.base; c.fillRect(0, 0, W, H);
  const g = c.createLinearGradient(0, darkY - 90, 0, darkY + 60);
  g.addColorStop(0, 'rgba(125,187,106,0)'); g.addColorStop(1, FOREST.base);
  c.fillStyle = g; c.fillRect(0, darkY - 90, W, H - darkY + 90);
  c.globalAlpha = 0.6;
  for (let i = 0; i < 560; i++) { const x = rand() * W, y = rand() * H; el(x, y, 40 + rand() * 90, 22 + rand() * 45, (y > darkY ? FOREST : GRASS).blot[i % 2]); }
  c.globalAlpha = 1;

  // Vejen
  const road = t.road || (t.road = roadShape(t.grid));
  for (const [w, col] of [[16, 'rgba(60,50,20,.13)'], [8, EDGE]]) { c.strokeStyle = col; c.lineWidth = w; c.stroke(road); }
  c.fillStyle = ROAD; c.fill(road, 'evenodd');
  t.grid.forEach((row, ty) => row.forEach((on, tx) => {
    if (!on) return;
    for (let i = 0; i < 2; i++) if (rand() < 0.42) el((tx + 0.2 + rand() * 0.6) * TILE, (ty + 0.2 + rand() * 0.6) * TILE, 2 + rand() * 3, 1.5 + rand() * 2, EDGE);
  }));

  // Mudderet: et bredt bælte med bølget kant, der går hen over vejene.
  const x0 = t.mud[0] * TILE, x1 = (t.mud[1] + 1) * TILE;
  const wave = (x, s, grow) => { let d = ''; for (let y = -20, i = 0; y <= H + 20; y += 40, i++) d += ` Q${x + s * (grow + (i % 2 ? 14 : -8))} ${y + 20} ${x + s * grow} ${y + 40}`; return d; };
  const mid = (x0 + x1) / 2;
  // Venstre og højre halvdel hver for sig, med lidt overlap på midten.
  const belt = (grow, col) => {
    c.fillStyle = col;
    c.fill(new Path2D(`M${x0 - grow} -20${wave(x0, -1, grow)} L${mid + 9} ${H + 60} L${mid + 9} -20Z`));
    c.fill(new Path2D(`M${x1 + grow} -20${wave(x1, 1, grow)} L${mid - 9} ${H + 60} L${mid - 9} -20Z`));
  };
  belt(5, '#6f4a2d'); belt(0, '#94683f');
  for (let y = 20; y < H; y += 46) {
    const x = x0 + 14 + rand() * (x1 - x0 - 28);
    el(x, y, 14 + rand() * 14, 5 + rand() * 4, 'rgba(95,60,32,.45)'); el(x0 + rand() * (x1 - x0), y + 22, 9, 3, 'rgba(255,225,180,.22)');
  }
  for (const [tx, ty] of t.puddles) { const x = (tx + 0.5) * TILE, y = (ty + 0.5) * TILE; el(x, y, 31, 16, '#7a5233', '#5f3d25', 2.5); el(x - 8, y - 5, 12, 3.5, 'rgba(255,235,200,.4)'); }

  // Søen
  const p = t.pond, px = p.x * U, py = (p.y + 2) * U, rx = (p.w / 2) * U, ry = (p.h / 2) * U;
  el(px, py + 3, rx + 13, ry + 12, 'rgba(50,70,30,.25)'); el(px, py, rx + 8, ry + 8, '#e2cf9a', '#b99c62', 2.5); el(px, py + 2, rx, ry, '#6cc5ea', '#3a8ab5', 2.5);
  el(px, py + 6, rx * 0.78, ry * 0.7, '#7fd2f2'); for (const [x, y, w] of [[-32, -20, 17], [22, 14, 13], [-14, 24, 10]]) line([[px + x - w, py + y], [px + x + w, py + y]], 'rgba(255,255,255,.7)', 3);
  el(px + 40, py - 13, 14, 8, '#6fb84e', '#3f7a35', 2); el(px + 40, py - 17, 5, 4, '#ffb0cf', '#b3557f', 1.4);
  for (const x of [-92, -84, -77]) { line([[px + x, py + 20], [px + x + 1, py - 14 + (x % 3) * 4]], '#4f9a45', 3); el(px + x + 1, py - 16 + (x % 3) * 4, 3.4, 8, '#8a5a34', '#5a3820', 1.4); }

  // Blomster og græstotter, hvor der er plads
  const put = [];
  for (let i = 0; i < 2600 && put.length < 520; i++) {
    const x = 14 + rand() * (W - 28), y = 20 + rand() * (H - 26), n = Math.floor(rand() * 100);
    if (t.busy(x / U, y / U) || put.some((q) => Math.hypot(q[0] - x, q[1] - y) < 58)) continue;
    put.push([x, y, y > darkY && n < 22 ? 'mushroom' : n < 52 ? 'flower' : 'tuft', n]);
  }
  put.sort((a, b) => a[1] - b[1]);
  for (const [x, y, name, n] of put) at(x, y, 1, () => DECO[name](n));
  for (const [x, y, w, h] of t.shadows) shadow(x * U, y * U, w * U, h * U);
}

// Tegner jorden i stykker, der hver er små nok til Raspberry Pi'ens grafikkort (højst 2048 px).
export function buildGround(scene, town, worldW, worldH, density) {
  const D = Math.min(density, 4), CW = 352, CH = 368, O = 1; // O = lidt overlap, så der ikke kan ses sprækker
  for (let y = 0, i = 0; y < worldH; y += CH) for (let x = 0; x < worldW; x += CW, i++) {
    const w = Math.min(CW, worldW - x) + O, h = Math.min(CH, worldH - y) + O;
    const tex = scene.textures.createCanvas(`ground${i}`, Math.ceil(w * D), Math.ceil(h * D)), c = tex.getContext();
    c.setTransform(D / U, 0, 0, D / U, -x * D, -y * D);
    drawGround(c, town, worldW * U, worldH * U);
    tex.refresh();
    worldFrame(scene, tex.get(), w, h, 0, 0, D);
    scene.add.image(x, y, `ground${i}`).setDepth(-10);
  }
}
