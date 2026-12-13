// Tegner jorden (græs, stier og vand) én gang ind i ét billede.
// Ét stort billede er meget billigere for Pi'en end hundredvis af små fliser.

export const T = 16;

// Fliser i tileset_floor.png (22 kolonner): indeks = række * 22 + kolonne
const tile = (col, row) => row * 22 + col;
const GRASS = tile(0, 12);
const GRASS_VARIANTS = [tile(1, 12), tile(2, 12), tile(3, 12), tile(4, 12), tile(2, 11), tile(3, 11)];
const PATH = {
  T: tile(1, 7), B: tile(1, 9), C: tile(1, 8),
  TL: tile(0, 7), TR: tile(2, 7), BL: tile(0, 9), BR: tile(2, 9), L: tile(0, 8), R: tile(2, 8),
};

function pathFrame(isPath, c, r) {
  const top = !isPath(c, r - 1);
  const bottom = !isPath(c, r + 1);
  const left = !isPath(c - 1, r);
  const right = !isPath(c + 1, r);
  if (top && left) return PATH.TL;
  if (top && right) return PATH.TR;
  if (bottom && left) return PATH.BL;
  if (bottom && right) return PATH.BR;
  if (top) return PATH.T;
  if (bottom) return PATH.B;
  if (left) return PATH.L;
  if (right) return PATH.R;
  return PATH.C;
}

// paths: liste af [kolonne, række, bredde, højde] i fliser.
// Stier der går ud over kanten tegnes som om de fortsætter.
// water: liste af [kolonne, række, bredde, højde] i fliser.
export function paintGround(scene, cols, rows, { paths = [], water = [], seed = 'regnespil' } = {}) {
  const rng = new Phaser.Math.RandomDataGenerator([seed]);
  const inRects = (rects, c, r) => rects.some(([x, y, w, h]) => c >= x && c < x + w && r >= y && r < y + h);
  const isPath = (c, r) => {
    if (c < 0 || r < 0 || c >= cols || r >= rows) {
      // ud over kanten: fortsæt stien, hvis nabofeltet indenfor er sti
      const cc = Phaser.Math.Clamp(c, 0, cols - 1);
      const rr = Phaser.Math.Clamp(r, 0, rows - 1);
      return inRects(paths, cc, rr);
    }
    return inRects(paths, c, r);
  };

  const rt = scene.add.renderTexture(0, 0, cols * T, rows * T).setOrigin(0, 0).setDepth(-100);
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      let frame = GRASS;
      if (isPath(c, r)) frame = pathFrame(isPath, c, r);
      else if (rng.frac() < 0.16) frame = rng.pick(GRASS_VARIANTS);
      rt.drawFrame('floor', frame, c * T, r * T);
    }
  }

  // Vand: en flise der langsomt glider, så det ser ud som om det strømmer.
  const waterSprites = water.map(([c, r, w, h]) => {
    const ts = scene.add.tileSprite(c * T, r * T, w * T, h * T, 'water').setOrigin(0, 0).setDepth(-90);
    const g = scene.add.graphics().setDepth(-89);
    // bredder: mørk kant og lys græskant
    g.fillStyle(0x3b6b2a, 1);
    g.fillRect(c * T - 2, r * T, 2, h * T);
    g.fillRect((c + w) * T, r * T, 2, h * T);
    g.fillStyle(0x2c5f8a, 1);
    g.fillRect(c * T, r * T, 2, h * T);
    g.fillRect((c + w) * T - 2, r * T, 2, h * T);
    return ts;
  });
  if (waterSprites.length) {
    const flow = (time) => {
      for (const ts of waterSprites) ts.tilePositionY = -time / 120;
    };
    scene.events.on('update', flow);
    scene.events.once('shutdown', () => scene.events.off('update', flow));
  }
  return rt;
}
