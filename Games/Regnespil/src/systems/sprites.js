// Små pixel-tegninger, der ikke findes i Ninja Adventure-udsnittet:
// æble, stjerne, prik og store tal til tankeboblen. Tegnes én gang ved opstart.

const PALETTE = {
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
  k: '#4a2f1b', // træ-kant
  w: '#c98a4b', // træ
  W: '#e8b77a', // træ-lys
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

// Skilt på en pæl (tallet/tegnet lægges ovenpå i scenen).
const SIGN = [
  '.kkkkkkkkkkkkk.',
  'kWWWWWWWWWWWWWk',
  'kWwwwwwwwwwwwwk',
  'kWwwwwwwwwwwwwk',
  'kWwwwwwwwwwwwwk',
  'kWwwwwwwwwwwwwk',
  'kWwwwwwwwwwwwwk',
  'kWwwwwwwwwwwwwk',
  'kWwwwwwwwwwwwwk',
  'kwwwwwwwwwwwwwk',
  '.kkkkkkkkkkkkk.',
  '......kwk......',
  '......kwk......',
  '......kwk......',
  '......kkk......',
];

// Pil ned mod udgangen.
const ARROW = [
  '..kkkkk..',
  '..kYYYk..',
  '..kYYYk..',
  '..kYYYk..',
  'kkkYYYkkk',
  'kYYYYYYYk',
  '.kYYYYYk.',
  '..kYYYk..',
  '...kYk...',
  '....k....',
];

const DOT = [
  '.KK.',
  'KKKK',
  'KKKK',
  '.KK.',
];

// 5x7 tal og tegn. Runde, tydelige former til et barn, der lige kender tallene.
const GLYPHS = {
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
  '-': ['.....', '.....', '.....', 'KKKKK', '.....', '.....', '.....'],
  '=': ['.....', '.....', 'KKKKK', '.....', 'KKKKK', '.....', '.....'],
  '?': ['.KKK.', 'KK.KK', '...KK', '..KK.', '..KK.', '.....', '..KK.'],
};
export const GLYPH_W = 5;
export const GLYPH_H = 7;
const GLYPH_ORDER = Object.keys(GLYPHS);

function drawPixels(ctx, rows, ox = 0, oy = 0, colorOverride = null) {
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
  makeTexture(scene, 'sign', SIGN);
  makeTexture(scene, 'arrow', ARROW);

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
