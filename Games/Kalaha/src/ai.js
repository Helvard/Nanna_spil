import { legal, play, storeOf, sweep } from './rules.js';
// Hvor tit modstanderen bare tager et tilfældigt hul, på niveau 1 til 5. Ellers tænker den sig om.
export const LUCK = [1, 0.8, 0.55, 0.3, 0.1];
const THINKS_AHEAD = 5;      // fra dette niveau ser den også på, hvad du kan svare

const lead = (b, p) => b[storeOf(p)] - b[storeOf(1 - p)];
// Den bedste føring, p kan nå i denne tur, når ekstra ture tælles med
function best(b, p, depth) {
  let top = -Infinity;
  for (const i of legal(b, p)) top = Math.max(top, value(play(b, p, i), p, depth));
  return top;
}
function value(r, p, depth) {
  if (r.over) return lead(sweep(r.board), p) * 1.5;
  return r.extra && depth > 0 ? Math.max(lead(r.board, p), best(r.board, p, depth - 1)) : lead(r.board, p) + (r.extra ? 3 : 0);
}
export function choose(board, p, level, rnd = Math.random) {
  const moves = legal(board, p);
  if (!moves.length) return -1;
  if (rnd() < LUCK[level - 1]) return moves[Math.floor(rnd() * moves.length)];
  let pick = moves[0], top = -Infinity;
  for (const i of moves) {
    const r = play(board, p, i);
    let v = value(r, p, 2) + rnd() * 0.5;
    if (level >= THINKS_AHEAD && !r.over && !r.extra) v -= 0.6 * (best(r.board, 1 - p, 1) + lead(r.board, p));
    if (v > top) { top = v; pick = i; }
  }
  return pick;
}

// To sejre i træk gør modstanderen lidt dygtigere, to nederlag lidt nemmere.
export function adjust(s, won) {
  const streak = won ? Math.max(0, s.streak) + 1 : Math.min(0, s.streak) - 1;
  if (streak >= 2 && s.level < 5) return { level: s.level + 1, streak: 0 };
  if (streak <= -2 && s.level > 1) return { level: s.level - 1, streak: 0 };
  return { level: s.level, streak };
}
