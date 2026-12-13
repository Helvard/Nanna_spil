// Billeder til Stave-land: ét lille pixel-billede pr. ord (16 x 16), plus trækloder
// med bogstaver, som hun kan bære rundt. Tegnes én gang ved opstart, ligesom sprites.js.

import { drawPixels, GLYPHS } from './sprites.js';

const PICTURES = {
  SOL: [
    '.......Y........',
    '..Y....Y....Y...',
    '...Y.......Y....',
    '......ooooo.....',
    '.....oYYYYYo....',
    '....oYyyYYYYo...',
    'YY..oYyYYYYYo.YY',
    '....oYYYYYYYo...',
    '....oYYYYYYYo...',
    '....oYYYYYYYo...',
    '.....oYYYYYo....',
    '......ooooo.....',
    '...Y.......Y....',
    '..Y....Y....Y...',
    '.......Y........',
  ],
  IS: [
    '......KKKK......',
    '....KKxxxxKK....',
    '...KxxWxxxxxK...',
    '..KxWWxxxxxxxK..',
    '..KxxxxxxxxxxK..',
    '..KxxxxxxxxxXK..',
    '...KKXKxxKXKK...',
    '...KCcCcCcCcK...',
    '....KcCcCcCK....',
    '....KCcCcCcK....',
    '.....KcCcCK.....',
    '......KCcK......',
    '......KcCK......',
    '.......KK.......',
  ],
  HUS: [
    '.......KK.......',
    '......KFFK......',
    '.....KFFFFK.....',
    '....KFFfFFFK....',
    '...KFFFFFFFFK...',
    '..KFFFFFFFFFFK..',
    '.KKKKKKKKKKKKKK.',
    '..KccccccccccK..',
    '..KcBBcccccccK..',
    '..KcBBccKKKccK..',
    '..KccccKCCCKcK..',
    '..KccccKCCCKcK..',
    '..KccccKCGCKcK..',
    '..KKKKKKKKKKKK..',
  ],
  BIL: [
    '....KKKKKKK.....',
    '...KFlllKllK....',
    '..KFFlllKlllK...',
    '.KFFFFFFFFFFFKK.',
    'KFFFFFFFFFFFFFFK',
    'KFfFFFFFFFFFFFGK',
    'KFFFFFFFFFFFFFFK',
    '.KKKKKKKKKKKKKK.',
    '..KkkK....KkkK..',
    '..KkLK....KkLK..',
    '...KK......KK...',
  ],
  MUS: [
    '......KK........',
    '.....KxxK.......',
    '.....KxxKKKKK...',
    '....KKKKSSSSSKK.',
    '...KSkSSSSSSSSSK',
    '..KSSSSSSSSSSSSK',
    '.KxSSSSSSSSSSSSK',
    '..KKSSSSSSSSSSK.',
    '....KKKKKKKKKKK.',
    '.............KK.',
    '..............KK',
  ],
  KAT: [
    '.K...........K.',
    '.KK.........KK.',
    '.KcK.......KcK.',
    '.KccKKKKKKKccK.',
    '.KcccCcCcCcccK.',
    'KcccccccccccccK',
    'KccKKcccccKKccK',
    'KccgKcccccgKccK',
    'KCcccccccccccCK',
    'KcccccxxxcccccK',
    '.KcccccKcccccK.',
    '..KcccccccccK..',
    '...KKKKKKKKK...',
  ],
  KO: [
    '.ll.........ll.',
    '..lK.......Kl..',
    '.KK.KKKKKKK.KK.',
    'KWWKWWkkWWWKWWK',
    '.KKKWkkkWWWKKK.',
    '...KWWWWWWWK...',
    '...KWkWWWkWK...',
    '...KWWWWWWWK...',
    '..KxxxxxxxxxK..',
    '..KxkxxxxxkxK..',
    '..KxxxxxxxxxK..',
    '...KKKKKKKKK...',
  ],
  AND: [
    '....KKKK........',
    '...KYYYYK.......',
    '..KYYYYYYK......',
    '..KYkYYYYK......',
    'KooYYYYYYK......',
    'KooKYYYYK..KK...',
    '.KKKYYYYKKKYYK..',
    '...KYYYYYYYYYYK.',
    '..KYYYYYYyyYYYK.',
    '..KYYYYYYYYYYK..',
    '...KYYYYYYYYK...',
    '....KKKKKKKK....',
    '.....oo..oo.....',
  ],
  ÆG: [
    '......KKKK......',
    '.....KWWWWK.....',
    '....KWWWWWWK....',
    '....KWsWWWWK....',
    '...KWWWWWWWWK...',
    '...KWWWWWWWWK...',
    '..KWWWWWWWWWWK..',
    '..KWWWWWWWWWWK..',
    '..KWWWWWWWWWEK..',
    '..KEWWWWWWWWEK..',
    '...KEWWWWWWEK...',
    '....KKEEEEKK....',
    '......KKKK......',
  ],
  TOG: [
    '.ss.............',
    'ssss............',
    '.ss.............',
    '.KK......KKKKKK.',
    '.KK......KllllK.',
    'KKKKKKKKKKllllK.',
    'KFFFFFFFFKFFFFK.',
    'KFfFFFFFFKFFFFK.',
    'KFFFFFFFFFFFFFK.',
    'KKKKKKKKKKKKKKK.',
    '.KkkK.KkkK.KkkK.',
    '.KkLK.KkLK.KkLK.',
    '..KK...KK...KK..',
  ],
  BÅD: [
    '.......K........',
    '.......KyK......',
    '.......KyyK.....',
    '.......KyyyK....',
    '.......KyyyyK...',
    '.......KyyyyyK..',
    '.......KyyyyyyK.',
    '.......KKKKKKKK.',
    'KKKKKKKKKKKKKKKK',
    'KCcCCCCCCCCCCCCK',
    '.KCCCCCCCCCCCCK.',
    '..KKKKKKKKKKKK..',
    '.vv..vvv..vvv.v.',
  ],
};

export const PICTURE_WORDS = Object.keys(PICTURES);

// Billederne lægges midt i et 16 x 16-felt, så de fylder ens i boblen.
function makePicture(scene, word, rows) {
  const w = 16;
  const h = 16;
  const tex = scene.textures.createCanvas(`pic_${word}`, w, h);
  const ox = Math.floor((w - Math.max(...rows.map((r) => r.length))) / 2);
  const oy = Math.floor((h - rows.length) / 2);
  drawPixels(tex.getContext(), rows, ox, oy);
  tex.refresh();
}

// En træklods (12 x 12) med et bogstav på. Nøgle: blk_A, blk_B, ...
const BLOCK = [
  'jjjjjjjjjjjj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jTTTTTTTTTTj',
  'jjjjjjjjjjjj',
];

// Et tomt felt på jorden, hvor en klods skal stå.
const SLOT = [
  'kk.kk.kk.kkk',
  'k..........k',
  '............',
  'k..........k',
  'k..........k',
  '............',
  'k..........k',
  'k..........k',
  '............',
  'k..........k',
  'k..........k',
  'kkk.kk.kk.kk',
];

export function createPictureTextures(scene) {
  for (const [word, rows] of Object.entries(PICTURES)) makePicture(scene, word, rows);

  for (const [ch, glyph] of Object.entries(GLYPHS)) {
    if (!/^[A-ZÆØÅ]$/.test(ch)) continue;
    const tex = scene.textures.createCanvas(`blk_${ch}`, 12, 12);
    const ctx = tex.getContext();
    drawPixels(ctx, BLOCK);
    drawPixels(ctx, glyph, 3, 2); // 5 x 7-bogstavet midt på klodsen
    tex.refresh();
  }

  const slot = scene.textures.createCanvas('slot', 12, 12);
  drawPixels(slot.getContext(), SLOT);
  slot.refresh();
}
