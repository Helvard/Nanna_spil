import { newBoard, play, sweep, legal, trail, storeOf, pitsOf } from './src/rules.js';
import { choose, adjust } from './src/ai.js';
import { FACES, COLOR, GEM_COUNT, INK, put, box, random } from './src/art.js';
import { view, resize, backdrop, pic, toGame, seat, SPOTS, BADGE, MEDAL, X0, GAP } from './src/view.js';
import { save, store } from './src/save.js';
import { sound, toggleMute } from './src/sfx.js';

// ---------- Tilstand ----------
// screen: 'hvem' (alene eller to), 'figur' (vælg figur), 'spil' eller 'slut'. menu ligger oven på spillet
const st = { screen: 'hvem', menu: false, two: false, who: [null, null], board: newBoard(), turn: 0, busy: false, focus: null };
let stones = [], hand = null, sparks = [], stars = [], hop = [0, 0], shake = null, land = null, winner = null, crownAt = 0;
let run = 0, fast = false, calmUntil = 0, now = performance.now(), dirty = true;
const human = (p) => st.two || p === 0;
const myTurn = () => st.screen === 'spil' && !st.menu && !st.busy && human(st.turn);

// ---------- Tid ----------
const SPEED = +new URLSearchParams(location.search).get('fart') || 1;      // ?fart=8 er til prøverne
// Et spil, der er forladt, stopper ved næste vent, fordi `run` er talt op
const waits = [];
const wait = (ms) => new Promise((go) => { waits.push({ left: ms, go, run }); });
const alive = (r) => r === run;
const ease = (t) => 1 - (1 - t) ** 3;
function fly(s, to, ms, arc = 0) { s.fly = { x: s.x, y: s.y, to, t: 0, ms, arc }; }
function step(dt) {
  let moving = false;
  const quick = (fast ? 5 : 1) * SPEED;
  if (!st.menu) {
    for (let i = waits.length - 1; i >= 0; i--) { const w = waits[i]; if (w.run !== run) waits.splice(i, 1); else if ((w.left -= dt * quick) <= 0) { waits.splice(i, 1); w.go(); } }
    for (const s of hand ? [hand, ...stones] : stones) {
      const f = s.fly; if (!f) continue;
      moving = true; f.t = Math.min(1, f.t + (dt * quick) / f.ms);
      const k = ease(f.t); s.x = f.x + (f.to.x - f.x) * k; s.y = f.y + (f.to.y - f.y) * k - Math.sin(f.t * Math.PI) * f.arc;
      if (f.t >= 1) s.fly = null;
    }
    for (const s of sparks) { s.t += dt; s.x += s.vx * dt; s.y += s.vy * dt; s.vy += 0.0009 * dt; }
    for (const s of stars) s.t += dt;
    sparks = sparks.filter((s) => s.t < s.ms); stars = stars.filter((s) => s.t < 1100);
    hop = hop.map((h) => Math.max(0, h - dt));
    if (shake && (shake.t += dt) > 350) shake = null;
    if (land && (land.t += dt) > 500) land = null;
    moving ||= !!(sparks.length || stars.length || hop[0] || hop[1] || shake || land);
  }
  return moving;
}
const burst = (x, y, n, up = 0.25) => { for (let i = 0; i < n; i++) { const a = Math.random() * 6.28, v = 0.08 + Math.random() * 0.25; sparks.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - up * Math.random(), t: 0, ms: 600 + Math.random() * 500, c: ['#ffd23e', '#ff7aa2', '#5fd0c5', '#8db8ff', '#fff'][i % 5] }); } };

// ---------- Selve spillet ----------
const at = (spot) => stones.filter((s) => s.spot === spot && !s.held);
function settle(spot, ms = 180, arc = 0, skip = null) { const l = at(spot); l.forEach((s, k) => { if (s !== skip) fly(s, seat(spot, k, l.length), ms, arc); }); }
function start(igen = null) {        // igen: et gemt bræt, der skal spilles videre på
  run++; fast = false; warm = 0; waits.length = 0; hand = null; sparks = []; stars = []; land = shake = winner = null;
  Object.assign(st, { screen: 'spil', menu: false, board: igen ? igen.board.slice() : newBoard(), turn: igen ? igen.turn : 0, busy: true, focus: 'hul3' });
  const r = random(1 + Math.floor(Math.random() * 1e6)); stones = [];
  st.board.forEach((n, i) => { for (let k = 0; k < n; k++) stones.push({ spot: i, gem: Math.floor(r() * GEM_COUNT), x: 640, y: 387 }); });
  for (let i = 0; i < 14; i++) settle(i, 500, 60);
  backdrop([COLOR[st.who[0]], COLOR[st.who[1]]]);
  const mine = run; wait(520).then(() => alive(mine) && nextTurn(st.turn, true));
}
function nextTurn(p, first) {
  const changed = p !== st.turn || first;
  st.turn = p; fast = false; hop[p] = 500; st.busy = !human(p);
  save.spil = { two: st.two, who: st.who.slice(), board: st.board.slice(), turn: p }; store();
  calmUntil = now + 350;                    // et klik, der skulle spole frem, må ikke blive til et nyt træk
  if (changed) sound('turn');
  if (st.busy) computer(); else if (!keys && mouse) pointAt(mouse); else if (!focusSpotOk()) st.focus = 'hul' + legal(st.board, p)[0];
}
const focusSpotOk = () => { const i = spotOf(st.focus); return i >= 0 && st.board[i] > 0 && pitsOf(st.turn).includes(i); };
async function computer() {
  const mine = run, again = warm > 0; await wait(again ? 250 : 700); if (!alive(mine)) return;
  const i = choose(st.board, st.turn, save.level);
  land = { spot: i, t: 0 }; await wait(again ? 220 : 420); if (alive(mine)) move(i);
}
async function move(pit) {
  const mine = run, p = st.turn, r = play(st.board, p, pit);
  st.busy = true; const shown = st.board.slice(); st.board = shown;
  let drops = 0, held = [];
  // Lange træk går hurtigere og hurtigere. Får computeren flere ture i træk, holder den farten, så ventetiden ikke bliver lang
  const pace = () => { const d = drops + warm; return d < 7 ? 450 : d < 16 ? 380 : d < 40 ? 290 : d < 80 ? 200 : 130; };
  for (const e of r.events) {
    if (e.type === 'lift') {
      const s = SPOTS[e.at]; held = at(e.at); held.forEach((x) => { x.held = true; x.fly = null; });
      hand = { x: s.x, y: s.y, held }; shown[e.at] = 0; sound('lift'); if (drops) hop[p] = 300;
      fly(hand, { x: s.x, y: s.y - 46 }, 280); await wait(drops ? Math.min(480, pace() * 2) : 380); if (!alive(mine)) return;
      continue;
    }
    const s = SPOTS[e.at], ms = pace(); fly(hand, { x: s.x, y: s.y - 46 }, ms * 0.75, 14); await wait(ms * 0.7); if (!alive(mine)) return;
    const one = held.shift(); one.held = false; one.spot = e.at; shown[e.at]++; one.x = hand.x; one.y = hand.y;
    stones.push(stones.splice(stones.indexOf(one), 1)[0]);
    settle(e.at, Math.min(260, ms)); land = { spot: e.at, t: 0 };
    if (e.at === storeOf(p)) { sound('home'); burst(s.x, s.y, 5); } else sound('drop', drops);
    drops++; await wait(ms * 0.3); if (!alive(mine)) return;
  }
  hand = null; st.board = r.board; warm = r.extra && !human(p) ? warm + drops : 0;
  if (r.over) { await wait(500); if (alive(mine)) finish(); return; }
  if (r.extra) { const s = SPOTS[r.last]; sound('extra'); stars.push({ x: s.x, y: s.y, t: 0 }); burst(s.x, s.y, 18); hop[p] = 700; await wait(warm ? 450 : 750); } else await wait(380);
  if (alive(mine)) nextTurn(r.next);
}
let warm = 0;     // warm: sten lagt i computerens tidligere ture i samme omgang
async function finish() {
  const mine = run; fast = false; st.board = sweep(st.board);
  for (const p of [0, 1]) for (const i of pitsOf(p)) for (const s of at(i)) s.spot = storeOf(p);
  settle(6, 700, 50); settle(13, 700, 50); sound('lift');
  await wait(1300); if (!alive(mine)) return;
  const d = st.board[6] - st.board[13]; winner = d > 0 ? 0 : d < 0 ? 1 : 2;
  if (!st.two && d) Object.assign(save, adjust(save, d > 0));
  save.spil = null; store();
  st.screen = 'slut'; st.focus = 'igen'; st.busy = false; crownAt = now; calmUntil = now + 700; sound(st.two || d >= 0 ? 'win' : 'end');
  for (let i = 0; i < 6; i++) { burst(250 + Math.random() * 780, 180 + Math.random() * 120, 14); await wait(260); if (!alive(mine)) return; }
}

// ---------- Det, man kan vælge ----------
function choices() {
  const top = [{ id: 'lyd', x: view.x0 + view.w - 50, y: view.y0 + 50, r: 42 }];
  if (st.menu) return [{ id: 'videre', x: 640, y: 330, r: 95 }, { id: 'igen', x: 440, y: 350, r: 70 }, { id: 'hjem', x: 840, y: 350, r: 70 }];
  if (st.screen === 'hvem') return [{ id: 'alene', x: 400, y: 400, w: 380, h: 330 }, { id: 'to', x: 880, y: 400, w: 380, h: 330 }, ...top];
  if (st.screen === 'figur') return [...FACES.map((f, i) => ({ id: f, x: 340 + (i % 3) * 300, y: 330 + Math.floor(i / 3) * 235, w: 260, h: 215, off: st.who[0] === f })), ...top];
  if (st.screen === 'slut') return [{ id: 'igen', x: 540, y: 590, r: 75 }, { id: 'hjem', x: 740, y: 590, r: 75 }, ...top];
  top.push({ id: 'menu', x: view.x0 + view.w - 142, y: view.y0 + 50, r: 42 });
  const pits = myTurn() ? pitsOf(st.turn).map((i) => ({ id: 'hul' + i, x: SPOTS[i].x, y: SPOTS[i].y, r: 66 })) : [];
  return [...pits, ...top];
}
const spotOf = (id) => (id && id.startsWith('hul') ? +id.slice(3) : -1);
// Man behøver ikke ramme hullet præcist: hele søjlen på ens egen halvdel tæller, også kanten under brættet
function hit(p) {
  for (const c of choices()) if (spotOf(c.id) < 0 && (c.r ? Math.hypot(p.x - c.x, p.y - c.y) < c.r + 6 : Math.abs(p.x - c.x) < c.w / 2 && Math.abs(p.y - c.y) < c.h / 2)) return c.id;
  if (!myTurn()) return null;
  const low = st.turn === 0;
  if (p.x < X0 - 72 || p.x > X0 + 5 * GAP + 72 || (low ? p.y < 390 || p.y > 640 : p.y > 384 || p.y < 150)) return null;
  const col = Math.max(0, Math.min(5, Math.round((p.x - X0) / GAP)));
  return 'hul' + (low ? col : 12 - col);
}
let mouse = null, keys = false;
function pointAt(p) { const h = hit(p); if (h !== st.focus) { st.focus = h; if (h) sound('hover'); } dirty = true; }
function press(id) {
  dirty = true;
  if (st.screen === 'spil' && st.busy && !st.menu && !id) { if (hand) fast = true; return; }      // klik under et træk spoler frem
  if (!id || (now < calmUntil && !st.menu && id !== 'menu' && id !== 'lyd')) return;
  const i = spotOf(id);
  if (i >= 0) { if (!myTurn()) return; if (!st.board[i]) { sound('no'); shake = { spot: i, t: 0 }; return; } sound('pick'); move(i); return; }
  if (id === 'lyd') return toggleMute();
  if (st.screen === 'figur' && !st.menu && st.who[0] === id) return sound('no');
  if (id === 'hjem') { location.href = '../../index.html'; return; }
  sound('pick');
  if (id === 'menu') { st.menu = true; st.focus = 'videre'; } else if (id === 'videre') { st.menu = false; refocus(); } else if (id === 'igen') newGame();
  else if (id === 'alene' || id === 'to') { st.two = id === 'to'; st.who = [null, null]; st.screen = 'figur'; st.focus = null; refocus(); } else if (st.who[0] === null) {
    st.who[0] = id; if (st.two) { st.focus = null; refocus(); } else { const l = FACES.filter((f) => f !== id); st.who[1] = l[Math.floor(Math.random() * l.length)]; start(); }
  } else { st.who[1] = id; start(); }
}
// Efter et skift: brug det, musen peger på, eller det første man kan vælge med tasterne
function refocus() { if (!keys && mouse) { st.focus = hit(mouse); return; } if (st.screen === 'spil') { if (myTurn() && !focusSpotOk()) st.focus = 'hul' + legal(st.board, st.turn)[0]; } else st.focus = choices().find((c) => !c.off)?.id; }
function newGame() { run++; save.spil = null; store(); hand = null; stones = []; sparks = []; stars = []; st.menu = false; st.screen = 'hvem'; st.who = [null, null]; st.focus = null; st.busy = false; calmUntil = now + 300; backdrop(); refocus(); }
function back() {      // knap 2. Svarer falsk, når der ikke er noget at gå tilbage fra
  if (st.menu) { st.menu = false; sound('hover'); refocus(); } else if (st.screen === 'spil') { st.menu = true; st.focus = 'videre'; sound('hover'); } else if (st.screen === 'figur') { sound('hover'); if (st.who[0] !== null) { st.who[0] = null; refocus(); } else newGame(); } else if (st.screen === 'slut') newGame(); else return false;
  dirty = true; return true;
}
function steer(dx, dy) {
  const all = choices().filter((c) => !c.off), cur = all.find((c) => c.id === st.focus);
  if (!cur) { refocus(); st.focus ||= all[0].id; return; }
  let best = null, top = Infinity;
  for (const c of all) { const a = (c.x - cur.x) * dx + (c.y - cur.y) * dy, b = Math.abs((c.x - cur.x) * dy) + Math.abs((c.y - cur.y) * dx); if (a > 8 && a + b * 2 < top) { top = a + b * 2; best = c; } }
  if (best) { st.focus = best.id; sound('hover'); }
}

const el = document.getElementById('spil');
addEventListener('pointermove', (e) => { if (e.pointerType === 'touch') return; keys = false; mouse = toGame(e); pointAt(mouse); });
el.addEventListener('pointerdown', (e) => {
  if (e.button !== 0) return;
  e.preventDefault(); const p = toGame(e); keys = false; mouse = e.pointerType === 'touch' ? null : p; st.focus = hit(p); press(st.focus);
});
addEventListener('keydown', (e) => {
  if (e.ctrlKey || e.metaKey || e.altKey) return;
  const arrow = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
  dirty = true;
  if (arrow) { e.preventDefault(); keys = true; steer(...arrow); } else if (e.key === ' ' || e.key === 'Enter') { e.preventDefault(); if (!e.repeat) { keys = true; press(st.screen === 'spil' && st.busy && spotOf(st.focus) >= 0 ? null : st.focus); } } else if (e.key === 'Escape') { if (back()) e.preventDefault(); } else if (e.key === 'm' || e.key === 'M') toggleMute();
  else if ((e.key === 'h' || e.key === 'H') && (st.screen === 'spil' || st.screen === 'slut') && !st.menu) { e.preventDefault(); if (!e.repeat) { hop = [700, 700]; sound('giggle'); for (const m of MEDAL) burst(m.x, m.y, 10); } }
});
addEventListener('resize', () => { resize(); dirty = true; });

// ---------- Tegning ----------
const g = () => view.g;
function text(n, x, y, size, color = '#fff', edge = INK) { const c = g(); c.font = `800 ${size}px "Trebuchet MS", "DejaVu Sans", system-ui, sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; if (edge) { c.lineWidth = size / 5; c.strokeStyle = edge; c.strokeText(n, x, y); } c.fillStyle = color; c.fillText(n, x, y); }
function ring(x, y, rx, ry, color, lw, a = 1) { const c = g(); c.globalAlpha = a; c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, 7); c.lineWidth = lw; c.strokeStyle = color; c.stroke(); c.globalAlpha = 1; }
function panel(x, y, w, h, on) { const c = g(); c.fillStyle = 'rgba(80,40,10,.35)'; box(c, x - w / 2, y - h / 2 + 10, w, h, 34); c.fill(); c.fillStyle = '#fff4d6'; box(c, x - w / 2, y - h / 2, w, h, 34); c.fill(); c.lineWidth = on ? 9 : 5; c.strokeStyle = on ? '#ff9a1f' : INK; c.stroke(); }
const blink = () => Math.floor(now / 130) % 27 === 0;
const mood = (p) => (st.screen === 'slut' ? (winner === p || winner === 2 || now % 2400 < 1200 ? 'happy' : 'open') : hop[p] > 0 ? 'happy' : blink() ? 'blink' : 'open');
const jump = (p) => Math.abs(Math.sin((hop[p] / 230) * Math.PI)) * 16;
const BTN = { lyd: '#3f9fd8', menu: '#f08a3c', videre: '#4caf50', igen: '#3f9fd8', hjem: '#f08a3c' };
function buttons() {
  for (const c of choices()) { if (!c.r || spotOf(c.id) >= 0) continue; const on = st.focus === c.id, k = (c.r * 2) / 100; if (on) ring(c.x, c.y, c.r + 8, c.r + 8, '#fff', 8); put(g(), pic('button', c.id === 'lyd' && save.mute ? 'stille' : c.id, BTN[c.id]), c.x, c.y, on ? k * 1.06 : k); }
}
function drawTurn() {
  const c = g();
  for (const p of [0, 1]) {
    const m = MEDAL[p], active = st.turn === p && st.screen === 'spil', k = active ? 0.86 : 0.68, y = m.y - jump(p) * (p ? -0.4 : 0.6);
    if (active) { const a = 0.55 + 0.35 * Math.sin(now / 260); ring(m.x, y, 69, 69, '#fff6c0', 9, a); }
    put(c, pic('medal', st.who[p], mood(p)), m.x, y, k);
    if (p === 1 && !st.two) for (let i = 0; i < 5; i++) put(c, pic('pyramid', i < save.level), m.x + 92 + i * 34, m.y + 34);
  }
}
function drawPits() {
  const c = g(), live = myTurn(), f = spotOf(st.focus);
  if (live) for (const i of legal(st.board, st.turn)) { const s = SPOTS[i]; if (i !== f) ring(s.x, s.y, s.rx + 5, s.ry + 5, '#fff3b0', 5, 0.55 + 0.35 * Math.sin(now / 260)); }
  if (live && f >= 0 && st.board[f]) {
    const s = SPOTS[f]; ring(s.x, s.y, s.rx + 8, s.ry + 8, '#fff', 10); ring(s.x, s.y, s.rx + 8, s.ry + 8, '#ff9a1f', 5);
  }
  if (land) { const s = SPOTS[land.spot], k = land.t / 500; ring(s.x, s.y, s.rx + 4 + k * 8, s.ry + 4 + k * 8, '#fff', 7, 1 - k); }
}
// Små prikker viser, hvor stenene lander i første omgang. Den sidste er en stjerne
function drawTrail() {
  const f = spotOf(st.focus); if (!myTurn() || f < 0 || !st.board[f]) return;
  const c = g(), l = trail(st.board, st.turn, f), end = l.at(-1);
  const spot = (i) => (i === 6 || i === 13 ? { x: SPOTS[i].x, y: SPOTS[i].y - 166 } : { x: SPOTS[i].x, y: i < 6 ? 402 : 372 });
  for (const i of new Set(l)) { if (i === end) continue; const p = spot(i); c.beginPath(); c.arc(p.x, p.y, 7, 0, 7); c.fillStyle = '#fff6d0'; c.fill(); c.lineWidth = 3; c.strokeStyle = INK; c.stroke(); }
  const p = spot(end); put(c, pic('star'), p.x, p.y, 0.72 + 0.08 * Math.sin(now / 200));
}
function drawStones() {
  const c = g(), f = myTurn() ? spotOf(st.focus) : -1;
  for (const s of stones) { if (s.held) continue; const w = shake && shake.spot === s.spot ? Math.sin(shake.t / 22) * 5 : 0; put(c, pic('gem', s.gem), s.x + w, s.y - (s.spot === f ? 5 : 0), 1.1); }
  if (shake) { const s = SPOTS[shake.spot]; ring(s.x + Math.sin(shake.t / 22) * 6, s.y, s.rx, s.ry, '#ff7a5c', 7); }
}
function drawHand() {
  if (!hand || !hand.held.length) return;
  const c = g(), n = hand.held.length;
  hand.held.forEach((s, k) => { const r = 8.5 * Math.sqrt(k), a = k * 2.4; put(c, pic('gem', s.gem), hand.x + Math.cos(a) * r, hand.y + Math.sin(a) * r * 0.8, 1.1); });
  text(n, hand.x, hand.y - 40 - 4 * Math.sqrt(n), 34, '#ffe37a');
}
function drawBadges() {
  const c = g();
  SPOTS.forEach((s, i) => {
    const big = i === 6 || i === 13, b = BADGE[i], w = big ? 74 : 48, h = big ? 48 : 34;
    c.fillStyle = big ? COLOR[st.who[i === 6 ? 0 : 1]] : '#fff4d6'; box(c, b.x - w / 2, b.y - h / 2, w, h, h / 2); c.fill(); c.lineWidth = 4; c.strokeStyle = INK; c.stroke();
    text(st.board[i], b.x, b.y + 2, big ? 36 : 25, big ? '#fff' : INK, big ? INK : null);
  });
}
function drawFx() {
  const c = g();
  for (const s of sparks) { c.globalAlpha = 1 - s.t / s.ms; c.fillStyle = s.c; c.beginPath(); c.arc(s.x, s.y, 6, 0, 7); c.fill(); } c.globalAlpha = 1;
  for (const s of stars) { const k = Math.min(1, s.t / 250); c.globalAlpha = s.t > 850 ? (1100 - s.t) / 250 : 1; put(c, pic('star'), s.x, s.y - k * 20, 1 + k * 1.5, (1 - k) * -1.5); c.globalAlpha = 1; }
}
function drawWho() {
  const c = g();
  for (const [id, x, a, b] of [['alene', 400, pic('kid', 1), pic('robot')], ['to', 880, pic('kid', 1), pic('kid', 2)]]) {
    const on = st.focus === id, up = on ? 8 : 0; panel(x, 400 - up, 380, 330, on); c.save(); box(c, x - 185, 238 - up, 370, 324, 30); c.clip();
    put(c, a, x - 88, 412 - up, 0.98); put(c, b, x + 88, (id === 'to' ? 412 : 408) - up, id === 'to' ? 0.98 : 0.86); c.restore();
  }
}
function drawFigures() {
  const c = g(), second = st.who[0] !== null;
  panel(640, 116, second || st.two ? 300 : 170, 150);
  if (st.two) { c.globalAlpha = second ? 0.35 : 1; put(c, pic('kid', 1), 570, 122, 0.6); c.globalAlpha = second ? 1 : 0.35; put(c, pic('kid', 2), 710, 122, 0.6); c.globalAlpha = 1; } else put(c, pic('kid', 1), 640, 122, 0.6);
  for (const o of choices()) { if (!o.w) continue; const on = st.focus === o.id && !o.off; if (o.off) c.globalAlpha = 0.4; panel(o.x, o.y - (on ? 6 : 0), o.w, o.h, on); put(c, pic('face', o.id, on ? 'happy' : blink() ? 'blink' : 'open'), o.x, o.y - (on ? 6 : 0), 0.9); c.globalAlpha = 1; }
}
function shadeAll(a) { g().fillStyle = `rgba(60,28,8,${a})`; g().fillRect(view.x0, view.y0, view.w, view.h); }
function drawEnd() {
  const c = g(); shadeAll(0.45); panel(640, 350, 760, 560);
  for (const p of [0, 1]) {
    const won = winner === p || winner === 2, x = p === 0 ? 820 : 460, y = won ? 262 - Math.abs(Math.sin((now - crownAt) / 300)) * 14 : 275;
    put(c, pic('medal', st.who[p], mood(p)), x, y, won ? 1.25 : 0.95);
    if (won) { const k = Math.min(1, (now - crownAt) / 400); put(c, pic('crown'), x, y - 104 - (1 - k) * 80, 0.95); }
    text(st.board[storeOf(p)], x, 415, won ? 74 : 54, COLOR[st.who[p]]);
  }
  if (!st.two) for (let i = 0; i < 5; i++) put(c, pic('pyramid', i < save.level), 580 + i * 30, 480, 0.95);
}
function draw() {
  const c = g(); c.clearRect(view.x0 - 1, view.y0 - 1, view.w + 2, view.h + 2);
  if (st.screen === 'hvem') drawWho(); else if (st.screen === 'figur') drawFigures(); else {
    if (st.screen === 'spil') drawTurn(); drawPits(); drawStones(); drawTrail(); drawBadges(); drawHand();
    if (st.screen === 'slut') drawEnd();
  }
  if (st.menu) { shadeAll(0.5); panel(640, 340, 640, 270); }
  buttons(); drawFx();
}
// Når intet flytter sig, tegnes der kun 8 gange i sekundet. Det sparer på Raspberry Pi'en
let last = now, drawn = 0;
function frame(t) {
  const dt = Math.min(60, t - last); last = now = t;
  if (window.gemteSpil?.aaben) { requestAnimationFrame(frame); return; }
  const moving = step(dt);
  if (moving || dirty || t - drawn > 125) { dirty = false; drawn = t; draw(); }
  requestAnimationFrame(frame);
}
resize(); refocus();
if (save.spil) { st.two = !!save.spil.two; st.who = save.spil.who.slice(); start(save.spil); }        // spil videre, hvor hun slap
requestAnimationFrame(frame);
window.kalaha = { st, save, choices, view, get stones() { return stones; }, get hand() { return hand; } };       // til prøverne
