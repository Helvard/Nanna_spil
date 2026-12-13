// Græs og jordstier. Stierne tegnes som rektangler i et flisegitter, og hver jordflise
// vælger selv sin kant ud fra naboerne, så stier og kryds får bløde kanter.

export const T = 16;

// Fliser i tileset_floor.png (22 kolonner): indeks = række * 22 + kolonne
const tile = (col, row) => row * 22 + col;
const GRASS = tile(0, 12);
const GRASS_VARIANTS = [tile(1, 12), tile(2, 12), tile(3, 12), tile(4, 12), tile(2, 11), tile(3, 11)];
const DIRT = {
  TL: tile(0, 7), T: tile(1, 7), TR: tile(2, 7),
  L: tile(0, 8), C: tile(1, 8), R: tile(2, 8),
  BL: tile(0, 9), B: tile(1, 9), BR: tile(2, 9),
  // 1 flise høj / bred
  HL: tile(0, 10), HC: tile(1, 10), HR: tile(2, 10),
  VT: tile(3, 7), VC: tile(3, 8), VB: tile(3, 9),
  ONE: tile(3, 10),
};

function dirtFrame(u, d, l, r) {
  if (!u && !d) {
    if (!l && !r) return DIRT.ONE;
    if (!l) return DIRT.HL;
    if (!r) return DIRT.HR;
    return DIRT.HC;
  }
  if (!l && !r) {
    if (!u) return DIRT.VT;
    if (!d) return DIRT.VB;
    return DIRT.VC;
  }
  if (!u) return !l ? DIRT.TL : !r ? DIRT.TR : DIRT.T;
  if (!d) return !l ? DIRT.BL : !r ? DIRT.BR : DIRT.B;
  if (!l) return DIRT.L;
  if (!r) return DIRT.R;
  return DIRT.C;
}

// paths: [[col, row, w, h], ...] i fliser. Returnerer gitteret, så man kan spørge "er her sti?".
export function paintGround(scene, cols, rows, paths, seed) {
  const dirt = Array.from({ length: rows }, () => new Array(cols).fill(false));
  for (const [c0, r0, w, h] of paths) {
    for (let r = r0; r < r0 + h; r++) {
      for (let c = c0; c < c0 + w; c++) {
        if (r >= 0 && r < rows && c >= 0 && c < cols) dirt[r][c] = true;
      }
    }
  }
  // Udenfor kortet tæller som sti, så en sti der går ud over kanten ikke får en kant.
  const at = (c, r) => (r < 0 || r >= rows || c < 0 || c >= cols ? true : dirt[r][c]);
  const rng = new Phaser.Math.RandomDataGenerator([seed]);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let frame;
      if (dirt[r][c]) {
        frame = dirtFrame(at(c, r - 1), at(c, r + 1), at(c - 1, r), at(c + 1, r));
      } else {
        frame = rng.frac() < 0.18 ? rng.pick(GRASS_VARIANTS) : GRASS;
      }
      scene.add.image(c * T, r * T, 'floor', frame).setOrigin(0, 0).setDepth(-10);
    }
  }
  return {
    isPath: (x, y) => {
      const c = Math.floor(x / T);
      const r = Math.floor(y / T);
      return r >= 0 && r < rows && c >= 0 && c < cols && dirt[r][c];
    },
  };
}

// Pynt med en lille "fod", der blokerer, så hun kan gå bag kronen/toppen.
export function addProp(scene, blockers, frame, x, y, foot = null) {
  const img = scene.add.image(x, y, 'village', frame).setOrigin(0.5, 1).setDepth(y);
  if (foot) blockers.add(scene.add.zone(x, y - foot[1] / 2, foot[0], foot[1]));
  return img;
}

// Strøer buske, små træer og blomster ud, uden at ramme stier eller "frie" områder.
// keepClear: [[x, y, w, h], ...] i pixels.
export function scatterDecor(scene, blockers, ground, { width, height, count, seed, keepClear = [] }) {
  const rng = new Phaser.Math.RandomDataGenerator([seed]);
  const placed = [];
  const free = (x, y, r) => {
    if (x < 8 || y < 16 || x > width - 8 || y > height - 2) return false;
    for (const [dx, dy] of [[0, 0], [-r, 0], [r, 0], [0, -r]]) {
      if (ground.isPath(x + dx, y + dy)) return false;
    }
    for (const [kx, ky, kw, kh] of keepClear) {
      if (x > kx - r && x < kx + kw + r && y > ky - r && y < ky + kh + r) return false;
    }
    return placed.every(([px, py]) => Math.hypot(px - x, py - y) > 22);
  };
  let tries = 0;
  let n = 0;
  while (n < count && tries < count * 40) {
    tries += 1;
    const x = rng.between(8, width - 8);
    const y = rng.between(16, height);
    const roll = rng.frac();
    if (roll < 0.35) {
      if (!free(x, y, 16)) continue;
      addProp(scene, blockers, 'tree_small', x, y, [14, 8]);
    } else if (roll < 0.75) {
      if (!free(x, y, 10)) continue;
      addProp(scene, blockers, rng.frac() < 0.5 ? 'bush' : 'bush2', x, y, [12, 8]);
    } else {
      if (!free(x, y, 6)) continue;
      scene.add.image(x, y, 'village', 'flower').setOrigin(0.5, 1).setDepth(-5).setAlpha(0.9);
    }
    placed.push([x, y]);
    n += 1;
  }
}

// En række buske/små træer langs kanten, så kortet føles lukket.
export function hedgeBorder(scene, blockers, width, height, gaps = []) {
  const inGap = (x, y) => gaps.some(([gx, gy, gw, gh]) => x > gx && x < gx + gw && y > gy && y < gy + gh);
  for (let x = 8; x < width; x += 16) {
    for (const y of [14, height]) {
      if (inGap(x, y)) continue;
      addProp(scene, blockers, (x / 16) % 3 === 0 ? 'tree_small' : (x / 16) % 2 ? 'bush' : 'bush2', x, y, [14, 8]);
    }
  }
  for (let y = 34; y < height - 10; y += 18) {
    for (const x of [8, width - 8]) {
      if (inGap(x, y)) continue;
      addProp(scene, blockers, (y / 18) % 2 ? 'bush' : 'tree_small', x, y, [14, 8]);
    }
  }
}
