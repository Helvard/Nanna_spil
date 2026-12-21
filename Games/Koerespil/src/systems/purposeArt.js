// Tegninger til opgavernes formål: de ting, folk skal hen efter (is, kage, bog ...),
// skiltene på bygningerne, iskiosken og bjørneungen ved hulen. Alt tegnes pixel for pixel her,
// så det passer til bilen og resten af spillet.

// Farver til tegningerne. '.' er gennemsigtig.
const PAL = {
  o: '#3a2a30', // omrids
  w: '#ffffff',
  W: '#f4efe4', // fløde, sider
  p: '#f07aa8', // lyserød
  P: '#ffb3d0', // lys lyserød
  c: '#c98a3e', // kiks mørk
  C: '#e8b46a', // kiks lys
  b: '#8a5530', // kage brun
  y: '#ffe14a', // gul
  Y: '#f2b51c', // mørkere gul
  r: '#e04848', // rød
  B: '#3d6fd9', // blå
  L: '#e0a050', // brød lys
  D: '#b0702e', // brød mørk
  O: '#f28a1c', // gulerod
  g: '#4caf50', // grøn
  G: '#2e7d32', // mørkegrøn
  F: '#6fb7e0', // fisk
  f: '#3f86b8', // fisk mørk
  H: '#c07a2a', // honningkrukke
  h: '#f0d9a8', // etiket
  K: '#c99a5a', // papkasse
  k: '#8a6236', // tape
  s: '#7a4a2a', // bjørn
  S: '#a36a3e', // bjørn lys
  n: '#e8c79a', // snude
  e: '#000000', // øjne
};

// Ting, folk skal hen efter, 12 x 12. `act` siger, hvad de gør med den ved målet:
// 'eat' = spiser den i tre bidder, 'hold' = holder den stolt op.
export const ITEMS = {
  ice: {
    act: 'eat',
    art: [
      '.....rr.....',
      '....oooo....',
      '...oPPPpo...',
      '..oPPpppPo..',
      '..oPppppPo..',
      '..oppppppo..',
      '...oooooo...',
      '...oCcCco...',
      '....oCco....',
      '....ocCo....',
      '.....oo.....',
      '............',
    ],
  },
  cake: {
    act: 'eat',
    art: [
      '.....y......',
      '.....r......',
      '.....P......',
      '..oooooooo..',
      '.oWWWWWWWWo.',
      '.oWpWWpWWpo.',
      '.obbbbbbbbo.',
      '.oPPPPPPPPo.',
      '.obbbbbbbbo.',
      '.oooooooooo.',
      'oWWWWWWWWWWo',
      '.oooooooooo.',
    ],
  },
  book: {
    act: 'hold',
    art: [
      '............',
      '..ooooooooo.',
      '..oBBBBBBBo.',
      '..oBBByBBBo.',
      '..oBByyyBBo.',
      '..oBBByBBBo.',
      '..oBBBBBBBo.',
      '..oBBBBBBBo.',
      '..oBWWWWWWo.',
      '..oBWWWWWWo.',
      '..ooooooooo.',
      '............',
    ],
  },
  bread: {
    act: 'eat',
    art: [
      '............',
      '............',
      '............',
      '...oooooo...',
      '..oLLLLLLo..',
      '.oLLDLLDLLo.',
      '.oLDLLDLLDo.',
      '.oLLLLLLLLo.',
      '.oDDDDDDDDo.',
      '..oooooooo..',
      '............',
      '............',
    ],
  },
  carrot: {
    act: 'eat',
    art: [
      '.......g.g..',
      '......gGgg..',
      '.....gGGg...',
      '....oooGo...',
      '...oOOOOo...',
      '...oOoOOo...',
      '..oOOOOo....',
      '..oOOoOo....',
      '.oOOOOo.....',
      '.oOOoo......',
      '.ooo........',
      '............',
    ],
  },
  fish: {
    act: 'hold',
    art: [
      '............',
      '............',
      '.......ooo..',
      '.o...ooFFFo.',
      '.oo.oFFFFFFo',
      '.oFoFFFFFeFo',
      '.oFFFFFFFFFo',
      '.oo.offfffo.',
      '.o...ooooo..',
      '............',
      '............',
      '............',
    ],
  },
  honey: {
    act: 'hold',
    art: [
      '............',
      '...oooooo...',
      '..oYYYYYYo..',
      '...oYHYHo...',
      '..oHHYHHHo..',
      '.oHhhhhhHHo.',
      '.oHhYYYhHHo.',
      '.oHhhhhhHHo.',
      '.oHHHHHHHHo.',
      '..oHHHHHHo..',
      '...oooooo...',
      '............',
    ],
  },
  box: {
    act: 'hold',
    art: [
      '............',
      '............',
      '.oooooooooo.',
      '.oKKKkkKKKo.',
      '.oKKKkkKKKo.',
      '.oooooooooo.',
      '.oKKKkkKKKo.',
      '.oKKKkkKKKo.',
      '.oKKKKKKKKo.',
      '.oKKKKKKKKo.',
      '.oooooooooo.',
      '............',
    ],
  },
};

export const BEAR = [
  '.oo......oo.',
  'osSo....oSso',
  'osssooooosso',
  '.osSSSSSSso.',
  'osSeSSSSeSso',
  'osSSSnnSSSso',
  '.osSnenSSso.',
  '..osnnnsso..',
  '.osssssssso.',
  'osSSssssSSso',
  'osso.oo.osso',
  '.oo......oo.',
];

// Tegner et kort af tegn på lærredet `c` ved (x, y) med pixelstørrelse `s`.
export function drawGrid(c, rows, x = 0, y = 0, s = 1) {
  rows.forEach((row, j) => {
    for (let i = 0; i < row.length; i++) {
      const col = PAL[row[i]];
      if (!col) continue;
      c.fillStyle = col;
      c.fillRect(x + i * s, y + j * s, s, s);
    }
  });
}

// Skiltet: en træplade med to snore, 18 x 16, med plads til et billede på 12 x 12 i midten.
export const SIGN_W = 18;
export const SIGN_H = 16;
export function drawSignBoard(c, s = 1) {
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x * s, y * s, w * s, h * s); };
  r(0, 1, 18, 15, '#3a2a30');
  r(1, 2, 16, 13, '#b07a44');
  r(2, 3, 14, 11, '#f4e6c8');
  r(1, 0, 1, 2, '#3a2a30');
  r(16, 0, 1, 2, '#3a2a30');
}

// Iskiosken: et lille hus med stribet markise og en kæmpe is på taget. 48 x 52.
export const KIOSK_W = 48;
export const KIOSK_H = 52;
export function drawKiosk(c) {
  const r = (x, y, w, h, col) => { c.fillStyle = col; c.fillRect(x, y, w, h); };
  const O = '#3a2a30';
  // Kæmpe is på taget (isen tegnet dobbelt størrelse).
  drawGrid(c, ITEMS.ice.art, 12, 0, 2);
  // Tag
  r(3, 20, 42, 4, O);
  r(4, 21, 40, 2, '#f4efe4');
  // Vægge
  r(4, 24, 40, 28, O);
  r(5, 25, 38, 26, '#fff6ea');
  r(5, 46, 38, 5, '#f2c6d8');
  // Markise med striber og bølget kant
  r(2, 26, 44, 8, O);
  for (let i = 0; i < 11; i++) r(3 + i * 4, 27, 4, 6, i % 2 ? '#ffffff' : '#f07aa8');
  for (let i = 0; i < 11; i++) {
    r(3 + i * 4, 33, 4, 2, O);
    r(4 + i * 4, 33, 2, 1, i % 2 ? '#ffffff' : '#f07aa8');
  }
  // Disk-vindue med isbøtter
  r(9, 36, 30, 10, O);
  r(10, 37, 28, 8, '#5a4a6a');
  const tubs = ['#ffb3d0', '#fff2a0', '#8a5530', '#9be0a8'];
  tubs.forEach((col, i) => { r(11 + i * 7, 41, 5, 3, col); r(11 + i * 7, 40, 5, 1, '#ffffff'); });
  r(8, 45, 32, 2, '#c98a3e');
  r(8, 45, 32, 1, '#e8b46a');
}
