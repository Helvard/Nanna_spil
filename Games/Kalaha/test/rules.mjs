// node test/rules.mjs   Tjekker reglerne og hvor svær modstanderen er på hvert niveau.
import assert from 'node:assert/strict';
import { newBoard, play, legal, sweep, trail, storeOf } from '../src/rules.js';
import { choose, adjust } from '../src/ai.js';
let seed = 7;
const rnd = () => { seed = (seed * 1103515245 + 12345) & 0x7fffffff; return seed / 0x7fffffff; };
const B = (o) => { const b = Array(14).fill(0); for (const k in o) b[k] = o[k]; return b; };
const sum = (b) => b.reduce((a, c) => a + c);

// Den gamle udgaves regler, oversat ord for ord fra kalaha_new.html (rækker og hul 1-6, hul 1 nærmest skålen)
function old(board, p, pit) {
  const b = [[board[6], ...[5, 4, 3, 2, 1, 0].map((i) => board[i])], [board[13], ...[12, 11, 10, 9, 8, 7].map((i) => board[i])]];
  let row = p, at = p === 0 ? 6 - pit : 13 - pit;
  for (;;) {
    let s = b[row][at]; b[row][at] = 0;
    while (s-- > 0) {
      if (at === 0) { row = 1 - row; at = 6; } else if (at > 1) at--; else if (row === p) at = 0; else { row = 1 - row; at = 6; }
      b[row][at]++;
    }
    if (at === 0 || b[row][at] === 1) break;
  }
  return [...[6, 5, 4, 3, 2, 1].map((i) => b[0][i]), b[0][0], ...[6, 5, 4, 3, 2, 1].map((i) => b[1][i]), b[1][0]];
}

assert.equal(sum(newBoard()), 72);
let r = play(B({ 5: 1, 0: 1, 7: 1 }), 0, 5);
assert.ok(r.extra && r.next === 0 && r.board[6] === 1, 'sidste sten i egen skål giver en tur til');
r = play(B({ 0: 1, 4: 1, 7: 1 }), 0, 0);
assert.ok(!r.extra && r.next === 1 && r.board[1] === 1, 'tomt hul slutter turen');
r = play(B({ 0: 1, 1: 1, 7: 1 }), 0, 0);
assert.deepEqual(r.board, B({ 2: 1, 3: 1, 7: 1 }), 'hul med sten samles op og fortsætter');
assert.ok(!trail(B({ 5: 9 }), 0, 5).includes(13), 'modstanderens skål springes over');
// Den gamle fejl: sidste sten i egen skål, og egen side er tom. Før stod spillet stille for altid.
r = play(B({ 12: 1, 0: 3 }), 1, 12);
assert.ok(r.over && !r.extra, 'spillet slutter, når siden er tom efter en ekstra tur');
assert.deepEqual(sweep(r.board), B({ 6: 3, 13: 1 }));
// Den anden gamle fejl: computeren valgte slet ikke noget, når den var langt bagud
for (let l = 1; l <= 5; l++) assert.notEqual(choose(B({ 6: 60, 9: 1, 11: 2, 0: 4, 2: 5 }), 1, l, rnd), -1);
assert.deepEqual(adjust({ level: 1, streak: 1 }, true), { level: 2, streak: 0 });
assert.deepEqual(adjust({ level: 1, streak: -1 }, false), { level: 1, streak: -2 });
assert.deepEqual(adjust({ level: 3, streak: 1 }, false), { level: 3, streak: -1 });

const kid = (skill) => (b, p) => {      // et barn: ser nogle gange et godt træk, men gætter ellers
  const m = legal(b, p);
  if (rnd() < skill) { const g = m.map((i) => [play(b, p, i), i]).sort((x, y) => y[0].board[storeOf(p)] - x[0].board[storeOf(p)])[0]; return g[1]; }
  return m[Math.floor(rnd() * m.length)];
};
const drops = []; let turns = 0, games = 0;
function game(first, second) {
  let b = newBoard(), p = 0;
  for (let n = 0; ; n++) {
    assert.ok(n < 1000, 'spillet skal slutte');
    const i = [first, second][p](b, p), x = play(b, p, i);
    assert.equal(sum(x.board), 72); assert.deepEqual(x.board, old(b, p, i));
    drops.push(x.events.length); turns++;
    if (x.over) { games++; b = sweep(x.board); return Math.sign(b[6] - b[13]); }
    b = x.board; p = x.next;
  }
}
console.log('Hvor tit barnet vinder:   gætter   ser halvdelen   ser det bedste');
for (let l = 1; l <= 5; l++) {
  const w = [0, 0.5, 1].map((s) => { let c = 0; for (let g = 0; g < 200; g++) c += game(kid(s), (b, p) => choose(b, p, l, rnd)) > 0; return Math.round(c / 2) + ' %'; });
  console.log(`  niveau ${l}`.padEnd(26) + w.map((x) => x.padEnd(9)).join('     '));
}
drops.sort((a, b) => a - b);
console.log(`${Math.round(turns / games)} træk pr. spil, sten pr. træk: median ${drops[drops.length >> 1]}, 90 % under ${drops[Math.floor(drops.length * 0.9)]}, længste ${drops.at(-1)}`);
console.log('Alt ok');
