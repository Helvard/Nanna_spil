// Kører mange løb med en robot i stedet for Nanna. node Games/Dyreraes/test/balance.mjs [antal løb]
// Robotten peger med joysticket som et barn: lidt for sent og lidt skævt. `skill` er, hvor skævt.
import { TRACKS, WW, WH, HALF, PRIZE, PRICES, HELP } from '../src/data.js';
import { Race } from '../src/sim.js';
import { makeTrack } from '../src/track.js';

let bad = 0;
const fail = (m) => { bad++; console.log('FEJL ' + m); };
// ---------- Vejene: plads til kanten, ingen for skarpe sving, ingen veje oven i hinanden ----------
for (const t of TRACKS) {
  const T = makeTrack(t.pts), P = T.points, N = P.length; let edge = 1e9, near = 1e9, sharp = 1e9, where = '';
  P.forEach(([x, y], i) => {
    edge = Math.min(edge, x, y, WW - x, WH - y);
    const a = T.at(i * T.step - 30).a, b = T.at(i * T.step + 30).a, q = Math.abs(Math.atan2(Math.sin(b - a), Math.cos(b - a))); sharp = Math.min(sharp, 60 / (q || 1e-6));
    for (let j = i + 40; j < N; j++) if (N - j + i > 40) { const e = Math.hypot(P[j][0] - x, P[j][1] - y); if (e < near) { near = e; where = `${x | 0},${y | 0}`; } }
  });
  console.log(t.id.padEnd(8), 'længde', T.length | 0, 'til kanten', edge | 0, 'skarpeste sving', sharp | 0, 'nærmeste vej', near | 0, where);
  if (edge < HALF + 30) fail(t.id + ' er for tæt på kanten');
  if (sharp < HALF - 14) fail(t.id + ' har et for skarpt sving');
  if (near < HALF * 2 + 30 && t.theme !== 'space') fail(t.id + ' har veje oven i hinanden');
}
const BOTS = [['øvet', 0.5], ['barn', 1], ['begynder', 1.6]];
// ---------- Løbene ----------
export function run(t, car, skill, help = HELP.start) {
  const r = new Race(t, car, { help }), p = r.player, late = []; let wob = 0, hold = 0, time = 0;
  r.start();
  while (!r.over && time < 200) {
    const q = r.track.at(p.d + 130), a = Math.atan2(q.y - p.y, q.x - p.x);
    if ((hold -= 1 / 60) < 0) { hold = 0.35 + Math.random() * 0.5; wob = (Math.random() + Math.random() - 1) * skill; }
    late.push(a + wob); const use = late.length > 15 + skill * 12 ? late.shift() : late[0];
    const rest = Math.random() < skill * 0.004;
    if (rest) r.hvil = 0.5; r.hvil = Math.max(0, (r.hvil || 0) - 1 / 60);
    if (Math.random() < 0.01 && time > 2) r.turbo();
    r.step(1 / 60, r.hvil ? { x: 0, y: 0 } : { x: Math.cos(use), y: Math.sin(use) }); time += 1 / 60;
  }
  return { rank: r.rank(), time };
}
const n = +process.argv[2] || 8, pct = (v) => String(Math.round(v * 100)).padStart(3);
for (const [name, skill] of BOTS) {
  console.log(`\n${name}: 1./2./3./4. plads i %, tid pr. løb`);
  for (const [i, t] of TRACKS.entries()) {
    let line = t.id.padEnd(8);
    for (const lv of [0, 1, 2, 3]) {
      const c = [0, 0, 0, 0]; let s = 0;
      for (let k = 0; k < n; k++) { const r = run(t, { motor: lv, daek: lv, turbo: lv }, skill); c[r.rank]++; s += r.time; }
      line += `  | trin ${lv}: ${c.map((v) => pct(v / n)).join(' ')}  ${(s / n).toFixed(0)}s`;
      if (name === 'barn' && !i && !lv && c[3] > n * 0.25) fail('bane 1 er for svær');
      if (name === 'barn' && i === TRACKS.length - 1 && lv === 3 && c[3] > n * 0.4) fail('sidste bane er for svær med fuld bil');
      if (s / n > 120) fail(t.id + ' tager for lang tid');
    }
    console.log(line);
  }
}
// ---------- Hele spillet: hvor mange løb fra første bane til pokaler på dem alle? ----------
for (const [name, skill] of BOTS) {
  const all = [], gold = [];
  for (let k = 0; k < 6; k++) {
    const car = { motor: 0, daek: 0, turbo: 0 }; let coins = 0, runs = 0, golds = 0, help = HELP.start;
    for (const t of TRACKS) for (let tries = 0; ; tries++) {
      const { rank } = run(t, car, skill, help); runs++; help = Math.max(0, Math.min(HELP.max, help + HELP.after[rank])); coins += PRIZE[rank];
      for (;;) { const u = Object.keys(car).filter((q) => car[q] < 3).sort((a, b) => car[a] - car[b])[0]; if (!u || PRICES[car[u]] > coins) break; coins -= PRICES[car[u]]; car[u]++; }
      if (rank < 3) { if (!rank) golds++; break; }
      if (tries > 30) { fail(name + ' sidder fast på ' + t.id); break; }
    }
    all.push(runs); gold.push(golds);
  }
  console.log(`\n${name}: ${Math.min(...all)}-${Math.max(...all)} løb for at åbne alt, heraf guld på ${(gold.reduce((a, b) => a + b) / gold.length).toFixed(1)} af ${TRACKS.length} baner`);
}
console.log(bad ? `\n${bad} fejl` : '\nAlt i orden'); process.exit(bad ? 1 : 0);
