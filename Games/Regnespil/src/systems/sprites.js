// Små pixel-tegninger, der ikke findes i Ninja Adventure-udsnittet:
// æble, stjerne, prik og store tal til tankeboblen. Tegnes én gang ved opstart.

export const PALETTE = {
  R: '#d8423a', // æble
  r: '#f7a08a', // æble-glans
  d: '#9c2a2e', // æble-skygge
  g: '#5a8f2c', // blad
  b: '#6b4423', // stilk
  Y: '#ffd53d', // stjerne
  y: '#fff3a8', // stjerne-glans
  o: '#c98a12', // stjerne-kant
  e: '#7a6a55', // tom stjerne-kant
  E: '#c9bea8', // tom stjerne-fyld
  K: '#3b2a20', // tal (mørk)
  W: '#ffffff',
  P: '#c98a4b', // planke
  p: '#e6b27a', // planke-lys
  q: '#7a4a24', // planke-mørk
  S: '#9aa3a8', // sten
  s: '#c9d0d3', // sten-lys
  t: '#5d666b', // sten-mørk
  F: '#e8423f', // flag
  f: '#ff8f6b', // flag-lys
  w: '#5b3a1e', // stang
  C: '#a0632e', // kiste
  c: '#d79a52', // kiste-lys
  G: '#f2c230', // guld
  k: '#2e2a26', // tast-kant
  L: '#8d99a6', // hængelås
  l: '#c7d0d8',
  B: '#4fa3d9', // vand
  v: '#7cc4ee', // vand-lys
  n: '#3a83b8', // vand-mørk
  h: '#8a5a2b', // hammer-skaft
  m: '#9aa3a8', // hammer-hoved
  x: '#f48fb1', // lyserød (is, mus, ko)
  X: '#d9668f', // lyserød-mørk
  T: '#e8d2a6', // træklods
  j: '#c9a46a', // træklods-mørk
  a: '#5cc46f', // grøn knap
  i: '#c4f0c4', // grøn knap-glans
  u: '#2f8a45', // grøn knap-mørk
};

const APPLE = [
  '...bg..',
  '...b...',
  '.RRRRR.',
  'RrRRRRR',
  'RrRRRRd',
  'RRRRRRd',
  '.dRRRd.',
];

const STAR = [
  '....o....',
  '...oYo...',
  '...oYo...',
  'ooooYyooo',
  'oYYYyYYYo',
  '.oYYYYYo.',
  '..oYYYo..',
  '.oYYoYYo.',
  '.oo...oo.',
];

const STAR_EMPTY = STAR.map((row) => row.replace(/o/g, 'e').replace(/[Yy]/g, 'E'));

const PLANK = [
  'qqqqqqqqq',
  'qpppppppq',
  'qPPPPPPPq',
  'qqqqqqqqq',
];

const STONE = [
  '...tttttttt...',
  '..tssssssSSt..',
  '.tssSSSSSSSSt.',
  'tsSSSSSSSSSSSt',
  'tSSSSSSSSSSSSt',
  'tSSSSSSSSSSSSt',
  '.tSSSSSSSSSSt.',
  '..tttttttttt..',
];

const FLAG = [
  'wFFFFF..',
  'wFfffFF.',
  'wFfFFFFF',
  'wFFFFFF.',
  'wFFFF...',
  'w.......',
  'w.......',
  'w.......',
  'w.......',
  'w.......',
  'w.......',
  'ww......',
];

const CHEST_CLOSED = [
  '.qqqqqqqqqqqq.',
  'qcccccccccccccq',
  'qCCCCCCCCCCCCq',
  'qqqqqqGGqqqqqq',
  'qCCCCCGGCCCCCq',
  'qCCCCCCCCCCCCq',
  'qCCCCCCCCCCCCq',
  'qqqqqqqqqqqqqq',
].map((r) => r.slice(0, 14));

const CHEST_OPEN = [
  '.qqqqqqqqqqqq.',
  'qGGGGGGGGGGGGq',
  'qGyGGGGGGyGGGq',
  'qqqqqqqqqqqqqq',
  'qCCCCCCCCCCCCq',
  'qCCCCCCCCCCCCq',
  'qCCCCCCCCCCCCq',
  'qqqqqqqqqqqqqq',
];

// Mellemrumstasten, så hun kan se, at der kan trykkes.
const KEY_SPACE = [
  '.kkkkkkkkkkkkk.',
  'kWWWWWWWWWWWWWk',
  'kWWWWWWWWWWWWWk',
  'kWWkkkkkkkkkWWk',
  'kWWWWWWWWWWWWWk',
  'kEEEEEEEEEEEEEk',
  '.kkkkkkkkkkkkk.',
];

// Den grønne knap på controlleren.
const CTRL_BUTTON = [
  '....kkkkkkk....',
  '..kkaiaaaaakk..',
  '.kaaiiaaaaaaak.',
  '.kaaaaaaaaaaak.',
  '.kukaaaaaaakuk.',
  '..kkuuuuuuukk..',
  '....kkkkkkk....',
];

const PADLOCK = [
  '..LLLLL..',
  '.L.....L.',
  '.L.....L.',
  'GGGGGGGGG',
  'GyyyyyyyG',
  'GyyykyyyG',
  'GyyykyyyG',
  'GyyyyyyyG',
  'GGGGGGGGG',
];

const HAMMER = [
  'mmmmmm..',
  'mmmmmm..',
  '..hh....',
  '..hh....',
  '..hh....',
  '..hh....',
  '..hh....',
];

const WATER_A = [
  'BBBBBBBBBBBBBBBB',
  'BBBvvBBBBBBBBBBB',
  'BBBBBvvBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBnnBBB',
  'BBBBBBBBBBBBBnBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBBBBBBBBBBB',
  'BvvBBBBBBBBBBBBB',
  'BBBvvBBBBBBBvvBB',
  'BBBBBBBBBBBBBBvB',
  'BBBBBBBBBBBBBBBB',
  'BBBBBBnnBBBBBBBB',
  'BBBBBBBBnBBBBBBB',
  'BBBBBBBBBBBBBBBB',
];

const SIGN = [
  '.qqqqqqqqqqqq.',
  'qppppppppppppq',
  'qPPPPPPPPPPPPq',
  'qppppppppppppq',
  'qPPPPPPPPPPPPq',
  '.qqqqqqqqqqqq.',
  '.....qPPq.....',
  '.....qPPq.....',
  '.....qPPq.....',
  '.....qqqq.....',
];

// Døren ved skattekisten: en stenbue med lys indeni.
const DOOR = [
  '....tttttt....',
  '..ttssssssStt.',
  '.tsSyyyyyySSt.',
  '.tSyyGGGGyySt.',
  'tsSyGGGGGGySt.',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyGGGGGGySSt',
  'tSSyyyyyyyySSt',
  'tttttttttttttt',
];

// Rødt kryds til æbler der "tages væk" i minus-stykker.
const CROSS = [
  'F.....F',
  '.F...F.',
  '..F.F..',
  '...F...',
  '..F.F..',
  '.F...F.',
  'F.....F',
];

const DOT = [
  '.KK.',
  'KKKK',
  'KKKK',
  '.KK.',
];

// 5x7 tal og tegn. Runde, tydelige former til et barn, der lige kender tallene.
export const GLYPHS = {
  '0': ['.KKK.', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', '.KKK.'],
  '1': ['..KK.', '.KKK.', 'KKKK.', '..KK.', '..KK.', '..KK.', 'KKKKK'],
  '2': ['.KKK.', 'KK.KK', '...KK', '..KK.', '.KK..', 'KK...', 'KKKKK'],
  '3': ['KKKK.', '...KK', '...KK', '.KKK.', '...KK', '...KK', 'KKKK.'],
  '4': ['...KK', '..KKK', '.KKKK', 'KK.KK', 'KKKKK', '...KK', '...KK'],
  '5': ['KKKKK', 'KK...', 'KKKK.', '...KK', '...KK', 'KK.KK', '.KKK.'],
  '6': ['.KKK.', 'KK...', 'KK...', 'KKKK.', 'KK.KK', 'KK.KK', '.KKK.'],
  '7': ['KKKKK', '...KK', '..KK.', '..KK.', '.KK..', '.KK..', '.KK..'],
  '8': ['.KKK.', 'KK.KK', 'KK.KK', '.KKK.', 'KK.KK', 'KK.KK', '.KKK.'],
  '9': ['.KKK.', 'KK.KK', 'KK.KK', '.KKKK', '...KK', '...KK', '.KKK.'],
  '+': ['.....', '..K..', '..K..', 'KKKKK', '..K..', '..K..', '.....'],
  '=': ['.....', '.....', 'KKKKK', '.....', 'KKKKK', '.....', '.....'],
  '-': ['.....', '.....', '.....', 'KKKKK', '.....', '.....', '.....'],
  '?': ['.KKK.', 'KK.KK', '...KK', '..KK.', '..KK.', '.....', '..KK.'],
  // Store bogstaver til Stave-land (samme 5x7-gitter)
  'A': ['.KKK.', 'KK.KK', 'KK.KK', 'KKKKK', 'KK.KK', 'KK.KK', 'KK.KK'],
  'B': ['KKKK.', 'KK.KK', 'KK.KK', 'KKKK.', 'KK.KK', 'KK.KK', 'KKKK.'],
  'C': ['.KKKK', 'KK...', 'KK...', 'KK...', 'KK...', 'KK...', '.KKKK'],
  'D': ['KKKK.', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', 'KKKK.'],
  'E': ['KKKKK', 'KK...', 'KK...', 'KKKK.', 'KK...', 'KK...', 'KKKKK'],
  'F': ['KKKKK', 'KK...', 'KK...', 'KKKK.', 'KK...', 'KK...', 'KK...'],
  'G': ['.KKKK', 'KK...', 'KK...', 'KK.KK', 'KK.KK', 'KK.KK', '.KKKK'],
  'H': ['KK.KK', 'KK.KK', 'KK.KK', 'KKKKK', 'KK.KK', 'KK.KK', 'KK.KK'],
  'I': ['KKKKK', '..K..', '..K..', '..K..', '..K..', '..K..', 'KKKKK'],
  'J': ['...KK', '...KK', '...KK', '...KK', 'KK.KK', 'KK.KK', '.KKK.'],
  'K': ['KK.KK', 'KK.KK', 'KKKK.', 'KKK..', 'KKKK.', 'KK.KK', 'KK.KK'],
  'L': ['KK...', 'KK...', 'KK...', 'KK...', 'KK...', 'KK...', 'KKKKK'],
  'M': ['K...K', 'KK.KK', 'K.K.K', 'K.K.K', 'K...K', 'K...K', 'K...K'],
  'N': ['K...K', 'KK..K', 'K.K.K', 'K..KK', 'K...K', 'K...K', 'K...K'],
  'O': ['.KKK.', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', '.KKK.'],
  'P': ['KKKK.', 'KK.KK', 'KK.KK', 'KKKK.', 'KK...', 'KK...', 'KK...'],
  'R': ['KKKK.', 'KK.KK', 'KK.KK', 'KKKK.', 'KKK..', 'KK.K.', 'KK.KK'],
  'S': ['.KKKK', 'KK...', 'KK...', '.KKK.', '...KK', '...KK', 'KKKK.'],
  'T': ['KKKKK', '..K..', '..K..', '..K..', '..K..', '..K..', '..K..'],
  'U': ['KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', '.KKK.'],
  'V': ['KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', 'KK.KK', '.KKK.', '..K..'],
  'Y': ['KK.KK', 'KK.KK', 'KK.KK', '.KKK.', '..K..', '..K..', '..K..'],
  'Æ': ['.KKKK', 'K.K..', 'K.K..', 'KKKKK', 'K.K..', 'K.K..', 'K.KKK'],
  'Ø': ['.KKKK', 'K..KK', 'K.K.K', 'K.K.K', 'K.K.K', 'KK..K', 'KKKK.'],
  'Å': ['..K..', '.K.K.', '.KKK.', 'KK.KK', 'KKKKK', 'KK.KK', 'KK.KK'],
};
export const GLYPH_W = 5;
export const GLYPH_H = 7;
const GLYPH_ORDER = Object.keys(GLYPHS);

export function drawPixels(ctx, rows, ox = 0, oy = 0, colorOverride = null) {
  rows.forEach((row, y) => {
    [...row].forEach((ch, x) => {
      if (ch === '.') return;
      ctx.fillStyle = colorOverride || PALETTE[ch];
      ctx.fillRect(ox + x, oy + y, 1, 1);
    });
  });
}

function makeTexture(scene, key, rows) {
  const w = rows[0].length;
  const h = rows.length;
  const tex = scene.textures.createCanvas(key, w, h);
  drawPixels(tex.getContext(), rows);
  tex.refresh();
}

export function createGeneratedTextures(scene) {
  makeTexture(scene, 'apple', APPLE);
  makeTexture(scene, 'star', STAR);
  makeTexture(scene, 'star_empty', STAR_EMPTY);
  makeTexture(scene, 'dot', DOT);
  makeTexture(scene, 'plank', PLANK);
  makeTexture(scene, 'stone', STONE);
  makeTexture(scene, 'flag', FLAG);
  makeTexture(scene, 'chest_closed', CHEST_CLOSED);
  makeTexture(scene, 'chest_open', CHEST_OPEN);
  makeTexture(scene, 'key_space', KEY_SPACE);
  makeTexture(scene, 'ctrl_button', CTRL_BUTTON);
  makeTexture(scene, 'padlock', PADLOCK);
  makeTexture(scene, 'hammer', HAMMER);
  makeTexture(scene, 'water', WATER_A);
  makeTexture(scene, 'sign', SIGN);
  makeTexture(scene, 'door', DOOR.map((r) => r.padEnd(14, '.').slice(0, 14)));
  makeTexture(scene, 'cross', CROSS);

  // Tal-spritesheet: én frame pr. tegn, med 1 px hvid kant, så tallene står skarpt.
  const cw = GLYPH_W + 2;
  const ch = GLYPH_H + 2;
  const tex = scene.textures.createCanvas('glyphs', cw * GLYPH_ORDER.length, ch);
  const ctx = tex.getContext();
  GLYPH_ORDER.forEach((g, i) => {
    const ox = i * cw + 1;
    // hvid kontur
    for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]]) {
      drawPixels(ctx, GLYPHS[g], ox + dx, 1 + dy, '#ffffff');
    }
    drawPixels(ctx, GLYPHS[g], ox, 1);
    tex.add(g, 0, i * cw, 0, cw, ch);
  });
  tex.refresh();
}

export const GLYPH_CELL_W = GLYPH_W + 2;
export const GLYPH_CELL_H = GLYPH_H + 2;
