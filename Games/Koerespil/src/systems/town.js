// Byens kort: veje, mudder, huse og træer. Alt i fliser á 16 px, så det er let at flytte rundt på.
//
// Byen ligger til venstre. Til højre for den ligger en bred mudderpøl (kolonne 47-49),
// som bilen kun kan komme igennem med terrænhjul. Bag mudderet ligger bondegården og bageren.

export const TILE = 16;
export const MAP_W = 66;
export const MAP_H = 46;

// Syd for byen (fra række 31) ligger en mørk skov, som bilen kun kan køre ind i med forlygter.
export const DARK_Y0 = 31;

export const MUD_X0 = 47; // første mudder-kolonne
export const MUD_X1 = 49; // sidste mudder-kolonne

// Vejstykker som rektangler af fliser: [x, y, bredde, højde].
const ROADS = [
  [3, 4, 42, 2],   // ringvej, top
  [3, 24, 60, 2],  // ringvej, bund (fortsætter gennem mudderet ud til bageren)
  [3, 4, 2, 22],   // ringvej, venstre
  [43, 4, 2, 22],  // ringvej, højre
  [3, 14, 60, 2],  // tværvej, vandret (fortsætter gennem mudderet ud til gården)
  [23, 4, 2, 22],  // tværvej, lodret
  [61, 14, 2, 12], // markvej bag mudderet
  [23, 24, 2, 20], // skovvejen ned fra byen
  [8, 38, 34, 2],  // skovvejen på tværs
];

// Steder: tekstur + flise-position for husets nederste venstre hjørne (døren vender nedad mod vejen).
// `w` er bredden i fliser, `door` (valgfri) er dørens afstand fra venstre kant i px.
export const PLACES = {
  boyHome: { key: 'house_orange', tx: 8, ty: 14 },
  princessHome: { key: 'house_red', tx: 28, ty: 14 },
  greenHome: { key: 'house_orange2', tx: 36, ty: 14 },
  caveHome: { key: 'house_red', tx: 9, ty: 4 },
  shop: { key: 'shop_blue', tx: 33, ty: 24 },
  kiosk: { tex: 'kiosk', tx: 26, ty: 24, noSign: true }, // den store is på taget er skiltet
  cafe: { key: 'shop_green', tx: 12, ty: 24 },
  library: { key: 'house_orange', tx: 30, ty: 4 },
  garage: { key: 'garage', tx: 17, ty: 24 },
  farm: { key: 'farm', tx: 53, ty: 14 },
  bakery: { key: 'bakery', tx: 54, ty: 24, signX: 16, signY: -24 },
  cabin: { key: 'hut_wood', tx: 12, ty: 38 },
  myHome: { key: 'house_tan', tx: 18, ty: 4 },
  den: { key: 'hut_straw', tx: 33, ty: 38 },
};

// Skiltet på hver bygning: tingen, man kan få dér (se ITEMS i purposeArt.js),
// eller ansigtet på den, der bor i huset. Boblerne og opgaveskærmen viser det samme skilt,
// så hun kan finde vej ved at matche billeder.
export const SIGNS = {
  kiosk: 'ice',
  cafe: 'cake',
  library: 'book',
  bakery: 'bread',
  farm: 'carrot',
  cabin: 'fish',
  den: 'honey',
  shop: 'box',
  boyHome: 'face_boy',
  princessHome: 'face_princess',
  greenHome: 'face_green_man',
  caveHome: 'face_cave_girl',
};

// Træer (flise-position for træets fod).
const TREES = [
  [1, 2], [7, 2], [37, 2], [41, 3], [44, 2],
  [1, 9], [1, 15], [1, 21], [1, 28], [45, 9], [45, 20], [45, 28],
  [7, 28], [13, 28], [20, 29], [27, 28], [34, 29], [40, 28],
  [6, 9], [15, 8], [19, 11], [27, 8], [34, 9], [40, 8], [41, 12],
  [6, 19], [7, 23], [27, 20], [30, 18], [39, 19], [41, 22],
  // Bag mudderet
  [52, 3], [57, 2], [63, 4], [51, 9], [58, 9], [64, 10], [52, 20], [58, 19], [64, 21], [52, 28], [59, 29], [64, 28],
];

// Pynt til hendes eget hus, købt én ting ad gangen for hjerter: [tekstur, udsnit, x, y (fod)].
export const HOME_DECOS = [
  [['nature', 'sunflower', 280, 64], ['nature', 'sunflower', 360, 64]],
  [['nature', 'tree_pink', 238, 58]],
  [['nature', 'heart_flower', 266, 64], ['nature', 'heart_flower', 376, 64], ['nature', 'heart_flower', 392, 60]],
  [['nature', 'tree_orange', 404, 54]],
  [['nature', 'berry_bush', 268, 40], ['nature', 'berry_bush', 372, 38]],
  [['houses', 'banner_red', 222, 62], ['houses', 'banner_green', 420, 62]],
  [['nature', 'daisy', 232, 28], ['nature', 'daisy', 410, 24]],
];

// Lidt pynt ved gården.
const PROPS = [
  { key: 'barrel', x: 57 * TILE + 6, y: 14 * TILE - 2 },
  { key: 'barrel', x: 57 * TILE + 20, y: 14 * TILE - 2 },
  { key: 'crate', x: 52 * TILE + 4, y: 14 * TILE - 2 },
];

// Parkerede biler ved butikkerne (samme slags bil som hendes, i andre farver; vinkel 0 = fronten opad).
const PARKED = [
  { x: 38 * TILE + 8, y: 23 * TILE - 2, color: 'purple', angle: 180 },
  { x: 10 * TILE, y: 23 * TILE - 2, color: 'white', angle: 180 },
  { x: 35 * TILE, y: 3 * TILE + 6, color: 'orange', angle: 0 },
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
const MUD_TINT = 0x6e5a48;

export function isMudColumn(tx) {
  return tx >= MUD_X0 && tx <= MUD_X1;
}

export function buildRoadGrid() {
  const grid = Array.from({ length: MAP_H }, () => new Array(MAP_W).fill(false));
  for (const [x, y, w, h] of ROADS) {
    for (let j = y; j < y + h; j++) for (let i = x; i < x + w; i++) grid[j][i] = true;
  }
  return grid;
}

// Vælger den rigtige jordflise ud fra naboerne, så kanterne og krydsene ser pæne ud.
function dirtTile(isDirt, x, y) {
  const R = (i, j) => i < 0 || j < 0 || i >= MAP_W || j >= MAP_H || isDirt(i, j);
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
  const isDirt = (x, y) => grid[y][x] || isMudColumn(x);
  const map = scene.make.tilemap({ tileWidth: TILE, tileHeight: TILE, width: MAP_W, height: MAP_H });
  const tiles = map.addTilesetImage('floor', 'floor', TILE, TILE, 0, 0);
  const layer = map.createBlankLayer('ground', tiles).setDepth(-10);
  const rnd = new Phaser.Math.RandomDataGenerator(['koerespil']);
  for (let y = 0; y < MAP_H; y++) {
    for (let x = 0; x < MAP_W; x++) {
      let idx = T.grass;
      if (isDirt(x, y)) idx = dirtTile(isDirt, x, y);
      else if (rnd.frac() < 0.08) idx = rnd.pick(T.grassDetails);
      const tile = layer.putTileAt(idx, x, y);
      if (isMudColumn(x)) tile.tint = MUD_TINT;
    }
  }
  // Vandpytter i mudderet.
  for (const [x, y] of [[48, 3], [47, 9], [49, 12], [48, 19], [47, 22], [49, 27]]) {
    scene.add.ellipse(x * TILE + 8, y * TILE + 8, 18, 9, 0x3f3428, 0.8).setDepth(-5);
    scene.add.ellipse(x * TILE + 6, y * TILE + 7, 6, 2, 0x8a7a66, 0.8).setDepth(-5);
  }

  const walls = scene.physics.add.staticGroup();
  const addWall = (x, y, w, h, group = walls) => {
    const z = scene.add.zone(x, y, w, h);
    scene.physics.add.existing(z, true);
    group.add(z);
    return z;
  };

  const places = {};
  for (const [name, p] of Object.entries(PLACES)) {
    const left = p.tx * TILE;
    const bottom = p.ty * TILE;
    const img = (p.tex ? scene.add.image(left, bottom, p.tex) : scene.add.image(left, bottom, 'houses', p.key))
      .setOrigin(0, 1).setDepth(bottom);
    // Den nederste del af huset blokerer; den øverste del af taget kan bilen "gemme sig" bag.
    const blockH = Math.min(34, img.height - 10);
    addWall(left + img.width / 2, bottom - blockH / 2 - 1, img.width - 4, blockH);
    const door = { x: left + img.width / 2, y: bottom };
    let sign = null;
    if (SIGNS[name] && !p.noSign) {
      // Skiltet hænger midt på husets front, lidt over døren.
      const sy = bottom - Math.min(img.height, 48) + 10 + (p.signY || 0);
      sign = scene.add.image(door.x + (p.signX || 0), sy, `sign_${name}`).setScale(0.5).setDepth(bottom + 1);
    }
    places[name] = { img, door, sign, top: bottom - img.height };
  }

  // En lille sø ved hytten (dér fisker man) og en bjørneunge ved hulen (den elsker honning).
  const pond = { x: 8 * TILE, y: 35 * TILE, w: 56, h: 30 };
  scene.add.ellipse(pond.x, pond.y + 2, pond.w + 6, pond.h + 6, 0x3a2a30).setDepth(-4);
  scene.add.ellipse(pond.x, pond.y + 2, pond.w + 2, pond.h + 2, 0x6a8a4a).setDepth(-4);
  scene.add.ellipse(pond.x, pond.y + 3, pond.w - 4, pond.h - 4, 0x2f6fa8).setDepth(-4);
  scene.add.ellipse(pond.x - 8, pond.y - 2, 14, 3, 0x7fc0e8).setDepth(-4);
  scene.add.ellipse(pond.x + 10, pond.y + 7, 10, 2, 0x7fc0e8).setDepth(-4);
  addWall(pond.x, pond.y + 3, pond.w - 8, pond.h - 8);
  const denP = PLACES.den;
  const bear = scene.add.image(denP.tx * TILE - 6, denP.ty * TILE - 2, 'bear').setOrigin(0.5, 1).setDepth(denP.ty * TILE);

  const addTree = (tx, ty, frame) => {
    const x = tx * TILE + 8;
    const y = ty * TILE;
    const img = scene.add.image(x, y, 'nature', frame).setOrigin(0.5, 1).setDepth(y);
    addWall(x, y - 5, 14, 8).tree = img;
  };
  for (const [tx, ty] of TREES) addTree(tx, ty, 'tree_round');

  // Skoven: mange grantræer, men ikke på vejene, foran husene eller i mudderet.
  const free = (tx, ty) => {
    for (let j = ty - 2; j <= ty + 1; j++) {
      for (let i = tx - 1; i <= tx + 1; i++) if (grid[j]?.[i] || isMudColumn(i)) return false;
    }
    for (const p of [PLACES.cabin, PLACES.den]) {
      if (tx >= p.tx - 2 && tx <= p.tx + 4 && ty >= p.ty - 4 && ty <= p.ty + 1) return false;
    }
    if (tx >= 4 && tx <= 11 && ty >= 33 && ty <= 38) return false; // søen
    return true;
  };
  for (let ty = DARK_Y0 + 2; ty < MAP_H; ty += 2) {
    for (let tx = 1; tx < MAP_W - 1; tx += 2) {
      const jx = tx + (rnd.frac() < 0.5 ? 0 : 1);
      if (rnd.frac() < 0.55 && free(jx, ty)) addTree(jx, ty, 'tree_pine');
    }
  }

  for (const c of PARKED) {
    const key = `parked_${c.color}`;
    scene.add.image(c.x + 2, c.y + 2, key).setScale(1 / 8).setAngle(c.angle).setTint(0x000000).setAlpha(0.35).setDepth(c.y + 7);
    scene.add.image(c.x, c.y, key).setScale(1 / 8).setAngle(c.angle).setDepth(c.y + 8);
    addWall(c.x, c.y, 22, 30);
  }

  for (const p of PROPS) {
    scene.add.image(p.x, p.y, 'houses', p.key).setOrigin(0.5, 1).setDepth(p.y);
  }

  // Mudderet spærrer, indtil bilen har terrænhjul. Væggen står ved mudderets venstre kant.
  const mudWalls = scene.physics.add.staticGroup();
  addWall(MUD_X0 * TILE + 4, (MAP_H * TILE) / 2, 8, MAP_H * TILE, mudWalls);

  // Mørket spærrer, indtil bilen har forlygter. Væggen ligger langs skovens øverste kant.
  const darkWalls = scene.physics.add.staticGroup();
  addWall((MAP_W * TILE) / 2, DARK_Y0 * TILE + 4, MAP_W * TILE, 8, darkWalls);

  return { grid, walls, mudWalls, darkWalls, places, pond, bear };
}
