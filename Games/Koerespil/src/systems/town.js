// Byens kort: veje, huse og træer. Alt i fliser á 16 px, så det er let at flytte rundt på.

export const TILE = 16;
export const MAP_W = 48;
export const MAP_H = 30;

// Vejstykker som rektangler af fliser: [x, y, bredde, højde].
const ROADS = [
  [3, 4, 42, 2],   // ringvej, top
  [3, 24, 42, 2],  // ringvej, bund
  [3, 4, 2, 22],   // ringvej, venstre
  [43, 4, 2, 22],  // ringvej, højre
  [3, 14, 42, 2],  // tværvej, vandret
  [23, 4, 2, 22],  // tværvej, lodret
];

// Huse: tekstur + flise-position for husets nederste venstre hjørne (døren vender nedad mod vejen).
export const HOUSES = {
  home: { key: 'house_orange', tx: 8, ty: 14, w: 4 },
  shop: { key: 'shop_blue', tx: 33, ty: 24, w: 3 },
  red: { key: 'house_red', tx: 28, ty: 14, w: 4 },
  orange2: { key: 'house_orange2', tx: 36, ty: 14, w: 4 },
  green: { key: 'shop_green', tx: 12, ty: 24, w: 4 },
  orange3: { key: 'house_orange', tx: 30, ty: 4, w: 4 },
  red2: { key: 'house_red', tx: 9, ty: 4, w: 4 },
};

// Træer (flise-position for træets fod).
const TREES = [
  [1, 2], [7, 2], [14, 3], [19, 2], [26, 3], [37, 2], [41, 3], [46, 2],
  [1, 9], [1, 15], [1, 21], [1, 28], [46, 9], [46, 16], [46, 22], [46, 28],
  [7, 28], [13, 28], [20, 29], [27, 28], [34, 29], [40, 28],
  [6, 9], [15, 8], [19, 11], [27, 8], [34, 9], [40, 8], [41, 12],
  [6, 19], [7, 23], [18, 18], [20, 22], [27, 20], [30, 18], [39, 19], [41, 22],
];

// Flise-indeks i tileset_floor (22 kolonner): jordvej på græs, til autotiling.
const F = (c, r) => r * 22 + c;
const T = {
  grass: F(11, 12),
  grassDetails: [F(12, 12), F(13, 12), F(14, 12), F(15, 12)],
  tl: F(15, 7), t: F(16, 7), tr: F(18, 7),
  l: F(15, 8), c: F(19, 9), r: F(18, 8),
  bl: F(15, 10), b: F(16, 10), br: F(18, 10),
  // Indvendige hjørner, navngivet efter hvor græsset sidder.
  inBR: F(16, 8), inBL: F(17, 8), inTR: F(16, 9), inTL: F(17, 9),
};

export function buildRoadGrid() {
  const grid = Array.from({ length: MAP_H }, () => new Array(MAP_W).fill(false));
  for (const [x, y, w, h] of ROADS) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = true;
  }
  return grid;
}

// Vælger den rigtige vejflise ud fra naboerne, så kanterne og krydsene ser pæne ud.
function roadTile(grid, x, y) {
  const R = (i, j) => i < 0 || j < 0 || i >= MAP_W || j >= MAP_H || grid[j][i];
  const n = R(x, y - 1), s = R(x, y + 1), w = R(x - 1, y), e = R(x + 1, y);
  if (!n && !w) return T.tl;
  if (!n && !e) return T.tr;
  if (!s && !w) return T.bl;
  if (!s && !e) return T.br;
  if (!n) return T.t;
  if (!s) return T.b;
  if (!w) return T.l;
  if (!e) return T.r;
  if (!R(x + 1, y + 1)) return T.inBR;
  if (!R(x - 1, y + 1)) return T.inBL;
  if (!R(x + 1, y - 1)) return T.inTR;
  if (!R(x - 1, y - 1)) return T.inTL;
  return T.c;
}

export function buildTown(scene) {
  const grid = buildRoadGrid();
  const map = scene.make.tilemap({ tileWidth: TILE, tileHeight: TILE, width: MAP_W, height: MAP_H });
  const tiles = map.addTilesetImage('floor', 'floor', TILE, TILE, 0, 0);
  const layer = map.createBlankLayer('ground', tiles).setDepth(-10);
  const rnd = new Phaser.Math.RandomDataGenerator(['koerespil']);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      let idx = T.grass;
      if (grid[y][x]) idx = roadTile(grid, x, y);
      else if (rnd.frac() < 0.08) idx = rnd.pick(T.grassDetails);
      layer.putTileAt(idx, x, y);
    }
  }

  const walls = scene.physics.add.staticGroup();
  const addWall = (x, y, w, h) => {
    const z = scene.add.zone(x, y, w, h);
    scene.physics.add.existing(z, true);
    walls.add(z);
  };

  const houses = {};
  for (const [name, h] of Object.entries(HOUSES)) {
    const left = h.tx * TILE;
    const bottom = h.ty * TILE;
    const img = scene.add.image(left, bottom, 'houses', h.key).setOrigin(0, 1).setDepth(bottom);
    // Hele huset blokerer, undtagen den øverste del af taget, så bilen kan "gemme sig" bag det.
    addWall(left + img.width / 2, bottom - 18, img.width - 4, 34);
    houses[name] = { img, door: { x: left + img.width / 2, y: bottom }, top: bottom - img.height };
  }

  for (const [tx, ty] of TREES) {
    const x = tx * TILE + 8;
    const y = ty * TILE;
    scene.add.image(x, y, 'nature', 'tree_round').setOrigin(0.5, 1).setDepth(y);
    addWall(x, y - 5, 14, 8);
  }

  return { grid, walls, houses };
}
