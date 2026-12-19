// Opgaver til Stave-land. Alt er store bogstaver, og hvert ord har et billede (pictures.js).
//
// kind 'letter': find det samme bogstav       (boblen viser bogstavet)
// kind 'first':  find ordets første bogstav    (boblen viser billedet)
// kind 'word':   stav hele ordet med klodser   (boblen viser billedet og tomme felter)

import { PICTURE_WORDS } from './pictures.js';

const WORDS = PICTURE_WORDS; // SOL, IS, HUS, BIL, MUS, KAT, KO, AND, ÆG, TOG, BÅD

// Bogstaver til Bogstav-land: dem fra ordene, så hun møder dem igen senere.
const LETTERS = [...new Set(WORDS.join(''))];

const pick = (arr) => arr[Math.floor(Math.random() * arr.length)];

function pickDifferent(arr, previous, key) {
  for (let i = 0; i < 10; i++) {
    const v = pick(arr);
    if (!previous || previous[key] !== v) return v;
  }
  return pick(arr);
}

export function makeSpellingTask(kind, previous = null) {
  if (kind === 'letter') {
    const letter = pickDifferent(LETTERS, previous, 'answer');
    return { kind, answer: letter };
  }
  const word = pickDifferent(WORDS, previous, 'word');
  if (kind === 'first') return { kind, word, answer: word[0] };
  return { kind: 'word', word, answer: word };
}

// n forskellige bogstaver, hvor de i "must" altid er med, i tilfældig rækkefølge.
export function letterChoices(must, n) {
  const set = new Set(must);
  const pool = Phaser.Utils.Array.Shuffle(LETTERS.filter((l) => !set.has(l)));
  for (const l of pool) {
    if (set.size >= n) break;
    set.add(l);
  }
  return Phaser.Utils.Array.Shuffle([...set]);
}
