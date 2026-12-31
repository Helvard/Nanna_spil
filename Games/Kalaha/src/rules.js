// Reglerne, helt uden grafik. Løbende kalaha, præcis som i det gamle spil:
//   - 6 huller hver med 6 sten. Man lægger én sten i hvert hul mod uret og springer modstanderens skål over
//   - Lander den sidste sten i et hul med sten i, samles de op, og man fortsætter
//   - Lander den i ens egen skål, får man en tur til. Lander den i et tomt hul, er turen slut
//   - Når en af siderne er tom, er spillet slut, og hver spiller får de sten, der ligger på egen side
//
// Pladserne har numre hele vejen rundt mod uret:
//   0-5  spiller 0's huller (nederst, venstre mod højre)    6  spiller 0's skål (højre)
//   7-12 spiller 1's huller (øverst, højre mod venstre)     13 spiller 1's skål (venstre)
export const STONES = 6;
export const storeOf = (p) => (p === 0 ? 6 : 13);
export const pitsOf = (p) => (p === 0 ? [0, 1, 2, 3, 4, 5] : [7, 8, 9, 10, 11, 12]);
export const newBoard = () => Array.from({ length: 14 }, (_, i) => (i === 6 || i === 13 ? 0 : STONES));
export const legal = (b, p) => pitsOf(p).filter((i) => b[i] > 0);
export const nextSpot = (p, i) => {
  const n = (i + 1) % 14;
  return n === storeOf(1 - p) ? (n + 1) % 14 : n;
};
const empty = (b, p) => pitsOf(p).every((i) => b[i] === 0);

// Spiller et helt træk. Brættet ændres ikke; `events` er det, der skal vises på skærmen.
export function play(board, p, pit) {
  const b = board.slice(), events = [];
  let at = pit, extra = false;
  for (;;) {
    let n = b[at];
    b[at] = 0;
    events.push({ type: 'lift', at, n });
    while (n > 0) { at = nextSpot(p, at); b[at]++; n--; events.push({ type: 'drop', at }); }
    if (at === storeOf(p)) { extra = true; break; }
    if (b[at] === 1) break;
  }
  const over = empty(b, 0) || empty(b, 1);
  return { board: b, events, last: at, extra: extra && !over, over, next: extra ? p : 1 - p };
}

// Når spillet er slut: resten af stenene hører til den side, de ligger på.
export function sweep(board) {
  const b = board.slice();
  for (const p of [0, 1]) for (const i of pitsOf(p)) { b[storeOf(p)] += b[i]; b[i] = 0; }
  return b;
}

// Hvor stenene fra et hul lander i første omgang (til de små prikker på brættet).
export function trail(board, p, pit) {
  const out = [];
  for (let n = board[pit], at = pit; n > 0; n--) { at = nextSpot(p, at); out.push(at); }
  return out;
}
