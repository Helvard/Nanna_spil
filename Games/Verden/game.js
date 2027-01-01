// Nannas verden: forsiden. Hun går rundt og går ind i spillene.
import { W, H, STEDER, START, fri, iMudder, stedVed, skridt, vej } from './src/verden.js';
import { TING, jord, billede, FELT, FIGUR, SMAAT } from './src/tegn.js';
import { lyd, vaek, skiftLyd } from './src/lyd.js';

const FART = 165;                                // hendes fart, i verdenens mål pr. sekund
const HUSK = 'verden-sidst';                     // hvilket spil hun kom fra
const DOER = { regne: 222, raes: 222, stave: 222, mudder: 452, koere: 446, vende: 446, kalaha: 446 };

// ---------- Lærredet: jord og huse bagest, alt levende forrest ----------
const bag = document.getElementById('bag'), spil = document.getElementById('spil');
const langsom = /arm|aarch64/i.test(navigator.platform) && navigator.hardwareConcurrency <= 4;   // Raspberry Pi
const tvunget = +new URLSearchParams(location.search).get('skala') || 0;
const view = {};
let g, gb, grund, gemt = {}, beskidt = [], loeftet = '';
function resize() {
  const cw = innerWidth, ch = innerHeight, dpr = tvunget || (langsom ? 1 : Math.min(devicePixelRatio || 1, 2));
  view.css = Math.min(cw / W, ch / H); view.ox = (cw - W * view.css) / 2; view.oy = (ch - H * view.css) / 2;
  view.s = view.css * dpr; view.x0 = -view.ox / view.css; view.y0 = -view.oy / view.css; view.w = cw / view.css; view.h = ch / view.css;
  for (const k of [bag, spil]) { k.width = Math.round(cw * dpr); k.height = Math.round(ch * dpr); }
  g = spil.getContext('2d'); gb = bag.getContext('2d');
  grund = document.createElement('canvas'); grund.width = bag.width; grund.height = bag.height;
  const j = grund.getContext('2d');
  for (const k of [g, gb, j]) k.setTransform(view.s, 0, 0, view.s, view.ox * dpr, view.oy * dpr);
  gemt = {}; beskidt = [[view.x0, view.y0, view.w, view.h]];
  jord(j, view.x0, view.y0, view.w, view.h);
  baggrund([view.x0, view.y0, view.w, view.h]);
}
const pic = (navn, felt, tegn, uden) => (gemt[navn] ||= billede(view.s, felt, tegn, uden));
const ting = (t) => pic('ting' + TING.indexOf(t), t.box, t.tegn, true);
const lille = (n) => pic(n, ...SMAAT[n]);
const hel = (k) => Math.round(k * view.s) / view.s;      // hele pixels, så billederne ikke bliver slørede
const rammer = (a, b) => a[0] < b[0] + b[2] && a[0] + a[2] > b[0] && a[1] < b[1] + b[3] && a[1] + a[3] > b[1];
// Tegner et felt af baggrunden. Det hus, der hopper lige nu (loeftet), er på det forreste lærred og springes over her.
function baggrund(r) {
  gb.save(); gb.beginPath(); gb.rect(...r); gb.clip();
  gb.save(); gb.setTransform(1, 0, 0, 1, 0, 0); gb.drawImage(grund, 0, 0); gb.restore();
  for (const t of TING) if (t.id !== loeftet && rammer(t.box, r)) gb.drawImage(ting(t), t.box[0], t.box[1], ting(t).width / view.s, ting(t).height / view.s);
  gb.restore();
}
function loeft(id) {
  if (id === loeftet) return;
  const gl = loeftet; loeftet = id;
  for (const t of TING) if (t.id === gl || t.id === id) baggrund(t.box);
}

// ---------- Hvem er her ----------
const st = { mode: 'aaben', t: 0, tid: 0, aktiv: null, vil: null };
const nanna = { x: START.x, y: START.y, dir: 'ned', gang: 0, gaar: false, hop: 0, mudder: 0, glad: 0, stille: 0, rykket: false };
const venner = [
  { id: 'gris', x: 268, y: 226, tegn: (m) => FIGUR.dyr('pig', m) },
  { id: 'kanin', x: 925, y: 228, tegn: (m) => FIGUR.dyr('bunny', m) },
  { id: 'hund', x: 89, y: 427, tegn: () => FIGUR.mudder('dog', 1) },
  { id: 'gris', x: 151, y: 430, navn: 'mudder', tegn: (m) => FIGUR.mudder('pig', m ? 2 : 3) },
  { id: 'froe', x: 212, y: 450, tegn: () => FIGUR.froe() },
  { id: 'kat', x: 776, y: 437, tegn: (m) => FIGUR.kat(m) },
  { id: 'dreng', x: 590, y: 264, person: 'dreng', dir: 'højre', gang: 0, pause: 2 },
];
for (const v of venner) Object.assign(v, { hop: 0, naer: false, glad: 0 });
const smaat = [];                                // hjerter, stænk og røg, der flyver
function drys(n, x, y, antal, o = {}) {
  for (let i = 0; i < antal; i++) { const a = -Math.PI / 2 + (Math.random() - 0.5) * (o.spred ?? 2.2), f = (o.fart ?? 90) * (0.6 + Math.random() * 0.6); smaat.push({ n, x, y, vx: Math.cos(a) * f, vy: Math.sin(a) * f, tyngde: o.tyngde ?? 160, t: 0, liv: o.liv ?? 0.9, bag: y + (o.lag ?? 40) }); }
}

// ---------- Styring ----------
const ned = {}, mus = { maal: null, rute: [], sidst: null, ny: false };
let pind = false;                                // joysticket er set som gamepad: så styrer det hende direkte
const PILE = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const slipMus = () => { mus.maal = null; mus.rute = []; st.vil = null; };
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  vaek();
  if (PILE[e.key]) { ned[e.key] = true; slipMus(); e.preventDefault(); return; }
  if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) handling(); }
  if (e.key.toLowerCase() === 'h') { e.preventDefault(); if (!e.repeat) fest(); }
  if (e.key.toLowerCase() === 'm' && !e.repeat) skiftLyd();
});
addEventListener('keyup', (e) => { delete ned[e.key]; });
addEventListener('blur', () => { for (const k in ned) delete ned[k]; });
const iVerden = (e) => ({ x: (e.clientX - view.ox) / view.css, y: (e.clientY - view.oy) / view.css });
// Peger hun på et hus, er det ringen foran døren, hun mener
function peger(p) {
  return stedVed(p.x, p.y) || STEDER.find((s) => { const [x, y, w, h] = TING.find((t) => t.id === s.id).box; return p.x > x + 6 && p.x < x + w - 6 && p.y > y + 10 && p.y < s.y + 20; }) || null;
}
function sigt(p) { const s = peger(p); mus.maal = s ? { x: s.x, y: s.y } : { x: Math.max(17, Math.min(W - 17, p.x)), y: Math.max(47, Math.min(H - 7, p.y)) }; mus.ny = true; return s; }
addEventListener('pointermove', (e) => {
  const p = { x: e.clientX, y: e.clientY }, foer = mus.sidst; mus.sidst ||= p;
  // Browseren melder også om musen, uden at den er flyttet. Det må ikke få hende til at gå.
  if (pind || !foer || Math.hypot(p.x - foer.x, p.y - foer.y) < 4) return;
  mus.sidst = p; if (st.mode === 'gaa') { st.vil = null; sigt(iVerden(e)); }
});
addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  vaek(); mus.sidst = { x: e.clientX, y: e.clientY };
  if (st.mode !== 'gaa') return;
  if (pind) { handling(); return; }
  const s = peger(iVerden(e));
  if (st.aktiv && (!s || s === st.aktiv)) { handling(); return; }
  sigt(iVerden(e)); st.vil = s;
  if (!s && Math.hypot(mus.maal.x - nanna.x, mus.maal.y - nanna.y) < 60) handling();
});
function handling() {
  if (st.mode !== 'gaa') return;
  if (st.aktiv) { gaaInd(st.aktiv); return; }
  if (nanna.hop) return;
  nanna.hop = 0.001;
  if (Math.hypot(nanna.x - START.x, nanna.y - START.y) < 55) { nanna.dir = 'ned'; lyd('hjem'); drys('hjerte', 516, 84, 7, { fart: 60, tyngde: -20, spred: 1.6, liv: 1.6, lag: 200 }); } else lyd('hop');
}
function fest() {
  if (st.mode !== 'gaa') return;
  lyd('hjem'); nanna.hop = nanna.hop || 0.001; nanna.glad = 1.2; nanna.dir = 'ned';
  for (const v of venner) { v.hop = v.hop || 0.001; v.glad = 1.4; }
  drys('stjerne', nanna.x, nanna.y - 50, 6); drys('hjerte', nanna.x, nanna.y - 50, 5);
}
function gaaInd(s) { st.mode = 'ind'; st.t = 0; st.sted = s; slipMus(); nanna.gaar = false; nanna.hop = 0; nanna.dir = 'op'; lyd('ind'); try { sessionStorage.setItem(HUSK, s.id); } catch { /* så starter hun derhjemme */ } }

// ---------- Hvert øjeblik ----------
function retning(dt) {
  let x = 0, y = 0;
  for (const k in ned) { x += PILE[k]?.[0] || 0; y += PILE[k]?.[1] || 0; }
  const p = window.controller.stick;
  if (p.x || p.y) { if (!pind) { pind = true; slipMus(); document.body.classList.add('pind'); } if (!x && !y) { x = p.x; y = p.y; } }
  const l = Math.hypot(x, y); if (l > 1) { x /= l; y /= l; }
  if (l) return [x, y];
  // musen
  mus.vent = (mus.vent || 0) - dt;
  if (mus.maal && mus.ny && mus.vent <= 0) { mus.ny = false; mus.vent = 0.1; mus.rute = Math.hypot(mus.maal.x - nanna.x, mus.maal.y - nanna.y) < 8 ? [] : vej(nanna, mus.maal); }
  while (mus.rute.length && Math.hypot(mus.rute[0].x - nanna.x, mus.rute[0].y - nanna.y) < 4) mus.rute.shift();
  if (!mus.rute.length) return [0, 0];
  const dx = mus.rute[0].x - nanna.x, dy = mus.rute[0].y - nanna.y, d = Math.hypot(dx, dy);
  return [dx / d, dy / d];
}
const vend = (v, dx, dy) => { if (Math.abs(dx) > Math.abs(dy) * 0.9) v.dir = dx < 0 ? 'venstre' : 'højre'; else v.dir = dy < 0 ? 'op' : 'ned'; };
function gaa(dt) {
  const [rx, ry] = retning(dt), iMud = iMudder(nanna.x, nanna.y), f = FART * dt * (iMud ? 0.6 : 1), foer = Math.floor(nanna.gang / 26);
  nanna.gaar = false;
  if (rx || ry) {
    vend(nanna, rx, ry); const x = nanna.x, y = nanna.y;
    if (skridt(nanna, rx * f, ry * f)) { nanna.gaar = true; nanna.rykket = true; nanna.gang += Math.hypot(nanna.x - x, nanna.y - y); } else if (mus.rute.length) mus.rute = [];
  }
  nanna.stille = nanna.gaar ? 0 : nanna.stille + dt;
  if (Math.floor(nanna.gang / 26) !== foer) { if (iMud) { nanna.mudder = 7; lyd('plask'); drys('mudder', nanna.x, nanna.y, 5, { fart: 110, tyngde: 420, liv: 0.45 }); } else lyd('trin'); }
  const s = stedVed(nanna.x, nanna.y);
  if (s !== st.aktiv) { st.aktiv = s; if (s) lyd('ring'); }
  if (s && s === st.vil && Math.hypot(s.x - nanna.x, s.y - nanna.y) < 12) gaaInd(s);
}
function hoppe(v, dt) { if (v.hop) { v.hop += dt / 0.42; if (v.hop >= 1) v.hop = 0; } v.glad = Math.max(0, v.glad - dt); }
const trae = { ryst: 0, naer: true };
function levende(dt) {
  nanna.mudder = Math.max(0, nanna.mudder - dt); hoppe(nanna, dt);
  for (const v of venner) {
    hoppe(v, dt);
    const naer = Math.hypot(v.x - nanna.x, (v.y - nanna.y) * 1.3) < 62;
    if (naer) v.glad = Math.max(v.glad, 0.3);
    if (naer && !v.naer && st.mode === 'gaa') { v.hop = 0.001; v.glad = 1.4; lyd(v.id); drys('hjerte', v.x, v.y - 50, 2, { fart: 50, tyngde: -10, liv: 1.1 }); }
    v.naer = naer;
    if (v.person) {                              // drengen går tur på vejen og stopper op, når hun er tæt på
      v.gaar = false;
      if (naer) { v.dir = 'ned'; v.pause = 1; } else if (v.pause > 0) v.pause -= dt;
      else { const til = v.mod === 1 ? 700 : 560; v.x += Math.sign(til - v.x) * 48 * dt; v.gang += 48 * dt; v.gaar = true; v.dir = til > v.x ? 'højre' : 'venstre'; if (Math.abs(til - v.x) < 2) { v.mod = v.mod === 1 ? 0 : 1; v.pause = 2.5; v.dir = 'ned'; } }
    }
  }
  // æbletræet ryster, og et æble falder ned
  const ved = Math.hypot(54 - nanna.x, 204 - nanna.y) < 48;
  if (ved && !trae.naer && !trae.ryst && st.mode === 'gaa') { trae.ryst = 0.001; lyd('aeble'); smaat.push({ n: 'aeble', x: 70, y: 168, vx: 14, vy: -20, tyngde: 420, t: 0, liv: 2.4, bund: 218, bag: 218 }); }
  trae.naer = ved; if (trae.ryst) { trae.ryst += dt / 0.6; if (trae.ryst >= 1) trae.ryst = 0; }
  if (Math.random() < dt * 0.9) smaat.push({ n: 'roeg', x: 516, y: 82, vx: 7, vy: -16, tyngde: 0, t: 0, liv: 2.2, bag: 230, voks: true });
  for (let i = smaat.length; i--;) { const p = smaat[i]; p.t += dt; p.vy += p.tyngde * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.bund && p.y > p.bund) { p.y = p.bund; p.vy *= -0.4; p.vx *= 0.6; } if (p.t > p.liv) smaat.splice(i, 1); }
}

// ---------- Tegning ----------
function person(hvem, v, o = {}) {
  const step = v.gaar ? [0, 1, 0, -1][Math.floor(v.gang / 13) % 4] : 0, blink = !v.gaar && (st.tid + v.x * 0.01) % 3.7 < 0.13;
  const p = { dir: v.dir, step, mood: v.glad > 0 ? 'glad' : blink ? 'blink' : '', wave: false, mud: false, ...o };
  return pic(hvem + JSON.stringify(p), FELT, FIGUR.person(hvem, p));
}
const lift = (v, h = 22) => (v.hop ? Math.sin(v.hop * Math.PI) * h : 0);
function scene() {
  const l = [], put = (k, x, y, lag, o = {}) => l.push({ k, x, y, lag, s: 1, a: 1, ...o });
  if (st.aktiv && st.mode === 'gaa') loeft(st.aktiv.id); else if (trae.ryst && st.mode === 'gaa') loeft('aebletrae'); else if (st.mode !== 'ind') loeft('');
  const t = TING.find((q) => q.id === loeftet);
  if (t) {                                       // huset vipper op og ned, eller træet ryster
    const x = t.box[0] + t.box[2] / 2, k = t.id === 'aebletrae' ? 1 : 1 + 0.035 * Math.abs(Math.sin(st.tid * 4));
    l.push({ k: ting(t), x, y: t.y, lag: t.y, s: k, a: 1, rot: t.id === 'aebletrae' ? Math.sin(st.tid * 40) * 0.05 : 0, om: [x, t.y] });
  }
  for (const v of venner) {
    if (v.person) put(lille('skygge'), v.x, v.y, 1);
    const glad = v.glad > 0 ? 'glad' : '', k = v.person ? person(v.person, v, { wave: v.naer }) : pic('ven-' + (v.navn || v.id) + glad, FELT, v.tegn(glad));
    put(k, v.x, v.y - lift(v, 16), v.y);
  }
  const ind = st.mode === 'ind' ? Math.min(1, st.t / 0.45) : 0, s = st.sted;
  const nx = ind ? nanna.x + (s.x - nanna.x) * ind : nanna.x, ny = ind ? nanna.y + (DOER[s.id] - nanna.y) * ind : nanna.y;
  put(lille('skygge'), nx, ny, 1);
  put(person('nanna', ind ? { ...nanna, gaar: true, gang: st.t * 150 } : nanna, { mud: nanna.mudder > 0 }), nx, ny - lift(nanna), ny + 0.1, { s: 1 - ind * 0.15 });
  for (const p of smaat) put(lille(p.n), p.x, p.y, p.bag, { a: Math.min(1, (p.liv - p.t) * 2.5), s: p.voks ? 0.4 + p.t * 0.45 : 1 });
  const b = st.tid * 0.35; put(lille('sommerfugl' + (Math.floor(st.tid * 7) % 2)), 480 + Math.sin(b) * 300, 330 + Math.sin(b * 2.3) * 60 + Math.sin(st.tid * 3) * 6, 900);
  if (st.mode === 'gaa') {
    const c = window.controller.known, n = st.aktiv ? (c ? 'knap' : 'mellemrum') : !nanna.rykket && nanna.stille > 1 ? (c ? 'pind' : 'pile') : '';
    if (n) put(lille(n), nanna.x, nanna.y - 70 - Math.abs(Math.sin(st.tid * 4)) * 5 - lift(nanna), 950);
  }
  return l;
}
function ringe() {
  for (const s of STEDER) {
    const paa = s === st.aktiv, k = paa ? 1 + 0.06 * Math.sin(st.tid * 6) : 1, r = [s.x - 52, s.y - 24, 104, 48];
    g.lineWidth = paa ? 6 : 4; g.strokeStyle = paa ? 'rgba(255,255,255,.95)' : 'rgba(255,255,255,.6)';
    g.beginPath(); g.ellipse(s.x, s.y, 44 * k, 16.5 * k, 0, 0, 7); g.stroke();
    if (paa) { g.lineWidth = 3.6; g.strokeStyle = '#ff9f1c'; g.fillStyle = 'rgba(255,190,60,.3)'; g.beginPath(); g.ellipse(s.x, s.y, 37 * k, 12 * k, 0, 0, 7); g.fill(); g.stroke(); }
    beskidt.push(r);
  }
}
function tegn() {
  for (const r of beskidt) g.clearRect(r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2);
  beskidt = [];
  ringe();
  const l = scene();
  for (const i of l) {                           // hvor på skærmen hver ting fylder
    const [bx, by, bw, bh] = i.k.box;
    i.r = i.om ? [i.om[0] + (bx - i.om[0]) * i.s - 5, i.om[1] + (by - i.om[1]) * i.s - 2, bw * i.s + 10, bh * i.s + 4] : [i.x + bx * i.s, i.y + by * i.s, bw * i.s, bh * i.s];
    beskidt.push(i.r);
  }
  // Et hus eller træ foran en figur tegnes igen, men kun lige der, hvor figuren er
  const figurer = [...l];
  for (const t of TING) {
    if (t.id === loeftet) continue;
    const bagved = figurer.filter((i) => i.lag > 1 && i.lag < t.y && rammer(i.r, t.box));
    if (bagved.length) l.push({ k: ting(t), lag: t.y, clip: bagved.map((i) => i.r), t });
  }
  l.sort((a, b) => a.lag - b.lag);
  for (const i of l) {
    const w = i.k.width / view.s, h = i.k.height / view.s, [bx, by] = i.k.box;
    if (i.t) { g.save(); g.beginPath(); for (const r of i.clip) g.rect(...r); g.clip(); g.drawImage(i.k, bx, by, w, h); g.restore(); continue; }
    g.globalAlpha = i.a;
    if (i.om) { g.save(); g.translate(...i.om); g.rotate(i.rot); g.scale(i.s, i.s); g.drawImage(i.k, bx - i.om[0], by - i.om[1], w, h); g.restore(); } else g.drawImage(i.k, hel(i.x + bx * i.s), hel(i.y + by * i.s), w * i.s, h * i.s);
    g.globalAlpha = 1;
  }
  // Billedet åbner og lukker sig som en cirkel om hende
  const k = st.mode === 'aaben' ? st.t / 0.55 : st.mode === 'ind' ? 1 - (st.t - 0.4) / 0.45 : 1;
  if (k < 1) {
    const p = st.mode === 'ind' ? { x: st.sted.x, y: DOER[st.sted.id] - 25 } : { x: nanna.x, y: nanna.y - 30 }, r = Math.max(0, k) ** 2 * Math.hypot(view.w, view.h);
    g.fillStyle = '#3f7a35'; g.beginPath(); g.rect(view.x0 - 2, view.y0 - 2, view.w + 4, view.h + 4); g.moveTo(p.x + r, p.y); g.arc(p.x, p.y, r, 0, Math.PI * 2, true); g.fill();
    beskidt = [[view.x0, view.y0, view.w, view.h]];
  }
}
let sidst = 0;
function frem(nu) {
  const dt = Math.min((nu - sidst) / 1000 || 0, 0.05); sidst = nu;
  st.t += dt; st.tid += dt;
  if (st.mode === 'aaben' && st.t > 0.55) { st.mode = 'gaa'; st.t = 0; }
  if (st.mode === 'gaa') gaa(dt);
  if (st.mode === 'ind' && st.t > 0.9) { st.mode = 'vaek'; tegn(); location.href = new URL(st.sted.url, import.meta.url).href; }
  if (st.mode !== 'vaek') { levende(dt); tegn(); }
  requestAnimationFrame(frem);
}
function begynd() {
  let id = null; try { id = sessionStorage.getItem(HUSK); } catch { /* start hjemme */ }
  const s = STEDER.find((q) => q.id === id);
  Object.assign(nanna, s ? { x: s.x, y: s.y, rykket: true } : { x: START.x, y: START.y }, { dir: 'ned', hop: 0, gaar: false });
  Object.assign(st, { mode: 'aaben', t: 0, aktiv: s || null }); slipMus(); mus.sidst = null;
  for (const v of venner) v.naer = true;
}
addEventListener('resize', resize);
addEventListener('pageshow', (e) => { if (e.persisted) begynd(); });   // browserens tilbage-knap
window.verden = { st, nanna, venner, mus, view, fri, STEDER, TING };            // til prøverne
resize(); begynd(); requestAnimationFrame(frem);
