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
    return { a, b, answer: a + b };
  }
  return { a: 2, b: 3, answer: 5 };
}

// Hvor mange æbler hvert træ har. Niveau 1: præcis a og b, så hun kan tælle det hele.
// Niveau 2-3: lidt ekstra på træerne, så hun selv skal tælle det rigtige antal af.
export function applesForTrees(task, level) {
  if (level <= 1) return [task.a, task.b];
  const extra = () => randInt(1, 3);
  return [
    Math.min(MAX_APPLES_PER_TREE, task.a + extra()),
    Math.min(MAX_APPLES_PER_TREE, task.b + extra()),
  ];
}
