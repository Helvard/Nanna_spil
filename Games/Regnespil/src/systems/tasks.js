// Regnestykker til Plus-land: a + b, resultat 0-10.
// Nul indgår med vilje ind imellem, fordi "5 + 0" er en klassisk snublesten.

export const MAX_SUM = 10;
export const MAX_APPLES_PER_TREE = 10;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

export function makeAdditionTask(previous = null) {
  for (let tries = 0; tries < 20; tries++) {
    let a;
    let b;
    if (Math.random() < 0.1) {
      // nul-opgave
      const n = randInt(1, 9);
      [a, b] = Math.random() < 0.5 ? [n, 0] : [0, n];
    } else {
      const sum = randInt(2, MAX_SUM);
      a = randInt(1, sum - 1);
      b = sum - a;
    }
    if (previous && previous.a === a && previous.b === b) continue;
    return { a, b, op: '+', answer: a + b };
  }
  return { a: 2, b: 3, op: '+', answer: 5 };
}

// Minus-land: a - b inden for 0-10. Svaret er aldrig 0, så der altid er noget at give.
export function makeSubtractionTask(previous = null) {
  for (let tries = 0; tries < 20; tries++) {
    let a;
    let b;
    if (Math.random() < 0.1) {
      a = randInt(1, 9);
      b = 0; // "minus nul" er også en snublesten
    } else {
      a = randInt(2, 10);
      b = randInt(1, a - 1);
    }
    if (previous && previous.a === a && previous.b === b) continue;
    return { a, b, op: '-', answer: a - b };
  }
  return { a: 5, b: 2, op: '-', answer: 3 };
}

// Store Plus-land: a + b med resultat 11-20, hvor begge tal er højst 10 (over tieren).
export function makeBigAdditionTask(previous = null) {
  for (let tries = 0; tries < 20; tries++) {
    const sum = randInt(11, 20);
    const a = randInt(sum - 10, 10);
    const b = sum - a;
    if (previous && previous.a === a && previous.b === b) continue;
    return { a, b, op: '+', answer: sum };
  }
  return { a: 8, b: 5, op: '+', answer: 13 };
}

// Store Minus-land: a - b hvor a er 11-20, b højst 10 og svaret 1-19.
export function makeBigSubtractionTask(previous = null) {
  for (let tries = 0; tries < 20; tries++) {
    const a = randInt(11, 20);
    const b = randInt(1, 10);
    if (previous && previous.a === a && previous.b === b) continue;
    return { a, b, op: '-', answer: a - b };
  }
  return { a: 14, b: 5, op: '-', answer: 9 };
}

// op: '+', '-' eller 'mix' (plus og minus blandet). max: 10 eller 20.
export function makeTask(op, previous = null, max = 10) {
  const o = op === 'mix' ? (Math.random() < 0.5 ? '+' : '-') : op;
  if (max > 10) return o === '-' ? makeBigSubtractionTask(previous) : makeBigAdditionTask(previous);
  return o === '-' ? makeSubtractionTask(previous) : makeAdditionTask(previous);
}

// Hvor mange æbler hvert træ har. Niveau 1: præcis a og b, så hun kan tælle det hele.
// Niveau 2-3: lidt ekstra på træerne, så hun selv skal tælle det rigtige antal af.
// Minus: alle a æbler sidder på det første træ; hun skal lade b af dem blive hængende.
export function applesForTrees(task, level) {
  if (task.op === '-') {
    // Over 10: de første 10 på det ene træ, resten på det andet.
    if (task.a > MAX_APPLES_PER_TREE) {
      const extra = level <= 1 ? 0 : randInt(0, Math.min(2, 2 * MAX_APPLES_PER_TREE - task.a));
      return [MAX_APPLES_PER_TREE, task.a - MAX_APPLES_PER_TREE + extra];
    }
    if (level <= 1) return [task.a, 0];
    return [Math.min(MAX_APPLES_PER_TREE, task.a + randInt(1, 2)), 0];
  }
  if (level <= 1) return [task.a, task.b];
  const extra = () => randInt(1, 3);
  return [
    Math.min(MAX_APPLES_PER_TREE, task.a + extra()),
    Math.min(MAX_APPLES_PER_TREE, task.b + extra()),
  ];
}
