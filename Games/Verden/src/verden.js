// Hvor alting er, og hvor man kan gå. Ingen grafik her. Verdenen er 960 x 540.
export const W = 960, H = 540;

// Stederne, hun kan gå ind. (x, y) er ringen foran døren. Et nyt spil kræver en linje her og en tegning i tegn.js.
export const STEDER = [
  { id: 'regne', x: 166, y: 252, url: '../Regnespil/index.html' },
  { id: 'raes', x: 336, y: 252, url: '../Dyreraes/index.html' },
  { id: 'stave', x: 796, y: 252, url: '../Regnespil/index.html?verden=stave' },
  { id: 'mudder', x: 122, y: 482, url: '../Mudderdyr/index.html' },
  { id: 'koere', x: 322, y: 482, url: '../Koerespil/index.html' },
  { id: 'vende', x: 606, y: 484, url: '../Vendespil/vendespil_ipad.html' },
  { id: 'kalaha', x: 826, y: 482, url: '../Kalaha/index.html' },
];
export const RING = { rx: 44, ry: 26 };          // så tæt på skal hun være
export const START = { x: 480, y: 250 };         // foran sit eget hus

// Steder, hvor fødderne ikke kan være: [x, y, bredde, højde]. Husene går langt op, så hun ikke kan gemme sig bag dem.
const FAST = [
  [84, 60, 166, 166], [284, 108, 104, 118], [418, 92, 124, 134], [682, 80, 254, 142],
  [280, 275, 168, 166], [390, 424, 72, 44], [520, 292, 172, 152], [728, 322, 232, 130],
  [34, 300, 6, 94], [201, 300, 6, 94],
  // dyrene
  [254, 216, 28, 14], [910, 218, 30, 14], [74, 420, 30, 14], [136, 422, 30, 14], [196, 440, 32, 14], [758, 426, 36, 14],
  // træer, buske og svamp
  ...[[28, 70], [640, 80], [936, 78], [606, 200], [478, 414], [54, 204]].map(([x, y]) => [x - 12, y - 8, 24, 11]),
  ...[[30, 236], [22, 520], [484, 532], [938, 524]].map(([x, y]) => [x - 22, y - 9, 44, 12]),
  [260, 525, 16, 8],
];
const BRED = 10, DYB = 3;                        // hvor meget plads hendes fødder fylder
export function fri(x, y, luft = 0) {          // luft = ekstra afstand til tingene
  if (x < 16 || x > W - 16 || y < 46 || y > H - 6) return false;
  return !FAST.some(([a, b, w, h]) => x > a - BRED - luft && x < a + w + BRED + luft && y > b - DYB - luft && y < b + h + DYB + luft);
}
export const iMudder = (x, y) => ((x - 120) / 74) ** 2 + ((y - 424) / 25) ** 2 < 1;
export const stedVed = (x, y) => STEDER.find((s) => ((x - s.x) / RING.rx) ** 2 + ((y - s.y) / RING.ry) ** 2 < 1) || null;

// Et skridt. Går hun skråt ind i noget, glider hun langs kanten i stedet for at sidde fast.
export function skridt(p, dx, dy) {
  const d = Math.hypot(dx, dy); if (!d) return false;
  const a = Math.atan2(dy, dx);
  for (const r of [0, 0.5, -0.5, 1, -1, 1.35, -1.35]) {
    const k = d * Math.cos(r), x = p.x + Math.cos(a + r) * k, y = p.y + Math.sin(a + r) * k;
    if (fri(x, y)) { p.x = x; p.y = y; return true; }
  }
  return false;
}

// ---------- Vej til musen ----------
const F = 12, GX = W / F, GY = H / F, midt = (i) => [(i % GX) * F + F / 2, Math.floor(i / GX) * F + F / 2];
let net = null;
// Kan hun gå lige fra a til b? Vejen holder lidt afstand til hjørnerne, så hun ikke hænger fast i dem.
const lig = (a, b) => {
  const l = Math.hypot(b.x - a.x, b.y - a.y), n = Math.ceil(l / 4);
  for (let i = 1; i <= n; i++) { const d = (i / n) * l; if (!fri(a.x + ((b.x - a.x) * i) / n, a.y + ((b.y - a.y) * i) / n, d < 9 || l - d < 9 ? 0 : 3)) return false; }
  return true;
};
// Punkterne fra a til b uden om husene. Kan b ikke nås, går hun så tæt på som muligt.
export function vej(a, b) {
  if (fri(b.x, b.y) && lig(a, b)) return [b];
  net ||= Array.from({ length: GX * GY }, (_, i) => fri(...midt(i), 3));
  const naer = (p, ok) => { let best = -1, bd = 1e9; for (let i = 0; i < net.length; i++) if (ok(i)) { const [x, y] = midt(i), d = (x - p.x) ** 2 + (y - p.y) ** 2; if (d < bd) { bd = d; best = i; } } return best; };
  const start = naer(a, (i) => net[i]), fra = new Int32Array(net.length).fill(-1), koe = [start]; fra[start] = start;
  for (let q = 0; q < koe.length; q++) {
    const i = koe[q], x = i % GX;
    for (const [n, ok] of [[i - 1, x > 0], [i + 1, x < GX - 1], [i - GX, true], [i + GX, true]]) if (ok && net[n] && fra[n] < 0) { fra[n] = i; koe.push(n); }
  }
  let i = naer(b, (k) => fra[k] >= 0); const celler = [];
  while (i !== start) { const [x, y] = midt(i); celler.unshift({ x, y }); i = fra[i]; }
  if (fri(b.x, b.y)) celler.push(b);
  // ret vejen ud, så hun ikke går i trapper
  const ud = []; let p = a;
  for (let k = 0; k < celler.length;) { let j = k; for (let m = celler.length - 1; m > k; m--) if (lig(p, celler[m])) { j = m; break; } ud.push(celler[j]); p = celler[j]; k = j + 1; }
  return ud;
}
