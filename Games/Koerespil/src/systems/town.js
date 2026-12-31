// Byens kort: veje, mudder, huse og træer. Alt i fliser á 16 px, så det er let at flytte rundt på.
//
// Byen ligger til venstre. Til højre for den ligger en bred mudderpøl (kolonne 47-49),
// som bilen kun kan komme igennem med terrænhjul. Bag mudderet ligger bondegården og bageren.

import { buildGround } from '../art/ground.js';
import { DENSITY } from './view.js';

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

// Steder: flise-position for husets nederste venstre hjørne (døren vender nedad mod vejen).
// `w` og `h` er bredde og højde i px i byen, `sign` er skiltets højde over jorden.
// Selve huset er tegningen med samme navn i src/art/houses.js.
export const PLACES = {
  boyHome: { tx: 8, ty: 14, w: 64, h: 47, sign: 36 },
  princessHome: { tx: 28, ty: 14, w: 64, h: 47, sign: 36 },
  greenHome: { tx: 36, ty: 14, w: 64, h: 47, sign: 36 },
  caveHome: { tx: 9, ty: 4, w: 64, h: 47, sign: 36 },
  shop: { tx: 33, ty: 24, w: 48, h: 49, sign: 38 },
  kiosk: { tx: 26, ty: 24, w: 48, h: 60 }, // den store is på taget er skiltet
  cafe: { tx: 12, ty: 24, w: 64, h: 49, sign: 38 },
  library: { tx: 30, ty: 4, w: 64, h: 47, sign: 36 },
  garage: { tx: 17, ty: 24, w: 64, h: 65 },
  farm: { tx: 53, ty: 14, w: 64, h: 68, sign: 38 },
  bakery: { tx: 54, ty: 24, w: 64, h: 48, sign: 37 },
  cabin: { tx: 12, ty: 38, w: 44, h: 44, sign: 30 },
  myHome: { tx: 18, ty: 4, w: 64, h: 47 },
  den: { tx: 33, ty: 38, w: 48, h: 33, sign: 25 },
};

// Skiltet på hver bygning: tingen, man kan få dér (se ITEMS i src/art/things.js),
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

// Buske på plænerne. De rasler ligesom træerne.
const BUSHES = [
  [9, 19], [17, 18], [12, 9], [21, 8], [26, 10], [28, 19], [35, 20], [31, 8], [37, 8], [55, 18], [59, 6], [54, 27],
];

// Pynt til hendes eget hus, købt én ting ad gangen for hjerter: [tegning, x, y (fod)].
export const HOME_DECOS = [
  [['sunflower', 280, 64], ['sunflower', 360, 64]],
  [['tree_pink', 238, 58]],
  [['heart_flower', 266, 64], ['heart_flower', 376, 64], ['heart_flower', 392, 60]],
  [['tree_orange', 404, 54]],
  [['berry_bush', 268, 40], ['berry_bush', 372, 38]],
  [['banner_red', 222, 62], ['banner_green', 420, 62]],
  [['daisy', 232, 28], ['daisy', 410, 24]],
];

// Lidt pynt ved gården.
const PROPS = [
  { key: 'cargo_barrel', x: 57 * TILE + 8, y: 14 * TILE - 2 },
  { key: 'cargo_barrel', x: 58 * TILE + 8, y: 14 * TILE - 2 },
  { key: 'cargo_crate', x: 52 * TILE + 2, y: 14 * TILE - 2 },
];

// Parkerede biler ved butikkerne (samme slags bil som hendes, i andre farver; vinkel 0 = fronten mod højre).
const PARKED = [
  { x: 38 * TILE + 8, y: 23 * TILE - 2, color: 'purple', angle: 90 },
  { x: 10 * TILE, y: 23 * TILE - 2, color: 'white', angle: 90 },
  { x: 35 * TILE, y: 3 * TILE + 6, color: 'orange', angle: -90 },
];

const PUDDLES = [[48, 3], [47, 9], [49, 12], [48, 19], [47, 22], [49, 27]];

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

export function buildTown(scene) {
  const grid = buildRoadGrid();
  const rnd = new Phaser.Math.RandomDataGenerator(['koerespil']);
  // Alt, der står på jorden: [x, y, bredde, højde]. Skyggerne tegnes med i jorden til sidst.
  const shadows = [];

  const walls = scene.physics.add.staticGroup();
  const addWall = (x, y, w, h, group = walls) => {
    const z = scene.add.zone(x, y, w, h);
    scene.physics.add.existing(z, true);
    group.add(z);
    return z;
  };

  const places = {};
  for (const [name, p] of Object.entries(PLACES)) {
    const bottom = p.ty * TILE;
    const door = { x: p.tx * TILE + p.w / 2, y: bottom };
    const img = scene.add.image(door.x, bottom, 'art', name).setDepth(bottom);
    shadows.push([door.x, bottom, p.w / 2 + 3, 4.5]);
    // Den nederste del af huset blokerer; den øverste del af taget kan bilen "gemme sig" bag.
    const blockH = Math.min(34, p.h - 10);
    addWall(door.x, bottom - blockH / 2 - 1, p.w - 4, blockH);
    const sign = p.sign ? scene.add.image(door.x, bottom - p.sign, 'art', `sign_${name}`).setDepth(bottom + 1) : null;
    places[name] = { img, door, sign, top: bottom - p.h };
  }

  // En lille sø ved hytten (dér fisker man) og en bjørneunge ved hulen (den elsker honning).
  const pond = { x: 8 * TILE, y: 35 * TILE, w: 56, h: 30 };
  addWall(pond.x, pond.y + 3, pond.w - 8, pond.h - 8);
  const denP = PLACES.den;
  const bear = scene.add.image(denP.tx * TILE - 6, denP.ty * TILE - 2, 'art', 'bear').setDepth(denP.ty * TILE);

  const addTree = (tx, ty, frame) => {
    const x = tx * TILE + 8;
    const y = ty * TILE;
    const img = scene.add.image(x, y, 'art', frame).setDepth(y);
    addWall(x, y - 5, 14, 8).tree = img;
    shadows.push([x, y, frame === 'bush' ? 9 : 12, 3.6]);
  };
  for (const [tx, ty] of TREES) addTree(tx, ty, 'tree_round');
  for (const [tx, ty] of BUSHES) addTree(tx, ty, 'bush');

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
    scene.add.image(c.x, c.y, 'art', `car_${c.color}`).setAngle(c.angle).setDepth(c.y + 8);
    shadows.push([c.x + 1, c.y + 2, 15, 19]);
    addWall(c.x, c.y, 22, 30);
  }

  for (const p of PROPS) {
    scene.add.image(p.x, p.y, 'art', p.key).setDepth(p.y);
    shadows.push([p.x, p.y, 9, 3]);
  }

  // Blomster og græstotter må ikke stå på vejen, i mudderet, i søen eller oven i huse og træer.
  const busy = (x, y) => {
    for (const [dx, dy] of [[-8, 0], [8, 0], [0, -8], [0, 6]]) {
      if (grid[Math.floor((y + dy) / TILE)]?.[Math.floor((x + dx) / TILE)]) return true;
    }
    if (x > MUD_X0 * TILE - 12 && x < (MUD_X1 + 1) * TILE + 12) return true;
    if (Math.abs(x - pond.x) < pond.w / 2 + 12 && Math.abs(y - pond.y) < pond.h / 2 + 12) return true;
    return shadows.some(([sx, sy, w]) => Math.abs(x - sx) < w + 5 && y < sy + 9 && y > sy - w * 1.6);
  };
  buildGround(scene, { grid, mud: [MUD_X0, MUD_X1], darkY: DARK_Y0, puddles: PUDDLES, pond, shadows, busy }, MAP_W * TILE, MAP_H * TILE, DENSITY);

  // Mudderet spærrer, indtil bilen har terrænhjul. Væggen står ved mudderets venstre kant.
  const mudWalls = scene.physics.add.staticGroup();
  addWall(MUD_X0 * TILE + 4, (MAP_H * TILE) / 2, 8, MAP_H * TILE, mudWalls);

  // Mørket spærrer, indtil bilen har forlygter. Væggen ligger langs skovens øverste kant.
  const darkWalls = scene.physics.add.staticGroup();
  addWall((MAP_W * TILE) / 2, DARK_Y0 * TILE + 4, MAP_W * TILE, 8, darkWalls);

  return { grid, walls, mudWalls, darkWalls, places, pond, bear };
}
