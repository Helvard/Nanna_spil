// Regnestykker. Plus: a + b med resultat op til max.
// Nul indgår med vilje ind imellem, fordi "5 + 0" er en klassisk snublesten.

export const MAX_APPLES_PER_TREE = 10;

function randInt(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

const same = (x, y) => x && y && x.a === y.a && x.b === y.b && x.op === y.op;

// avoid: opgaver der allerede står i andre tankebobler, så de ikke gentager sig.
export function makeTask(op = '+', max = 10, avoid = []) {
  // Hvert træ kan højst bære 10 æbler, så hvert led holdes på max 10.
  const maxPart = Math.min(max, MAX_APPLES_PER_TREE);
  for (let tries = 0; tries < 30; tries++) {
    let a;
    let b;
    if (Math.random() < 0.1) {
      const n = randInt(1, maxPart - 1);
      [a, b] = Math.random() < 0.5 ? [n, 0] : [0, n];
    } else {
      const sum = randInt(2, max);
      a = randInt(Math.max(1, sum - maxPart), Math.min(maxPart, sum - 1));
      b = sum - a;
    }
    const task = { op, a, b, answer: a + b };
    if (avoid.some((t) => same(t, task))) continue;
    return task;
  }
  return { op, a: 2, b: 3, answer: 5 };
}

// Hvor mange æbler hvert træ har. Uden extra: præcis a og b, så hun kan tælle det hele.
// Med extra: lidt ekstra på træerne, så hun selv skal tælle det rigtige antal af.
export function applesForTrees(task, extra) {
  if (!extra) return [task.a, task.b];
  const more = () => randInt(1, 3);
  return [
    Math.min(MAX_APPLES_PER_TREE, task.a + more()),
    Math.min(MAX_APPLES_PER_TREE, task.b + more()),
  ];
}
