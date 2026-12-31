// Alle tal, der styrer balancen, samt banerne. Ændres noget her, så kør test/balance.mjs bagefter.
export const W = 960, H = 600;
export const SHEETS = 5;
export const RETRY_BONUS = 6;   // ekstra dråber, når en bølge prøves igen
export const RAIN_NEED = 8;     // rene dyr, før regnskyen er fyldt. Den er klar fra start på hver bane
export const WIND_NEED = 8;     // det samme for vinden, der puster alle dyr tilbage ad stien
export const WIND_PUSH = 170;

// Vaskedyrene. levels[0] er købsprisen, levels[1] er første opgradering, og forks er de to retninger,
// hun kan vælge imellem til sidst. En retning kan ændre alt, også rækkevidden.
//   act: shoot (skyder), pulse (rammer alle tæt på), scrub (skrubber de forreste), puddle (vandpyt på stien)
export const TOWERS = {
  frog: { act: 'shoot', range: 135, speed: 300, shots: 1, levels: [
    { cost: 3, dmg: 1, every: 0.75 }, { cost: 3, dmg: 2, every: 0.75 }], forks: [
    { cost: 5, dmg: 2, every: 0.95, shots: 3 },                              // mange bobler
    { cost: 5, dmg: 5, every: 1.2, splash: 42, push: 42, big: 2 }] },       // én kæmpeboble, der skubber tilbage
  octo: { act: 'pulse', range: 105, levels: [
    { cost: 4, dmg: 1, every: 1.2 }, { cost: 4, dmg: 2, every: 1.2 }], forks: [
    { cost: 6, dmg: 3, every: 1.1, range: 150 },                             // lange arme
    { cost: 6, dmg: 5, every: 1.0 }] },                                      // vild hvirvel
  sheep: { act: 'shoot', range: 130, speed: 300, shots: 1, splash: 55, slowBy: 0.45, levels: [
    { cost: 4, dmg: 1, every: 2.0, slowFor: 1.8 }, { cost: 4, dmg: 2, every: 1.8, slowFor: 2.3 }], forks: [
    { cost: 5, dmg: 2, every: 1.9, slowFor: 2.3, zone: { r: 46, life: 3.6, slowBy: 0.45, dmg: 1 } },   // skummet bliver liggende
    { cost: 5, dmg: 3, every: 1.5, slowFor: 2.8, splash: 88, big: 1.7 }] }, // stor sky af skum
  elephant: { act: 'shoot', range: 200, speed: 420, shots: 1, splash: 34, levels: [
    { cost: 6, dmg: 6, every: 2.2 }, { cost: 6, dmg: 11, every: 2.2 }], forks: [
    { cost: 8, dmg: 28, every: 2.2, big: 1.6 },                              // vandkanon
    { cost: 8, dmg: 14, every: 1.9, splash: 85 }] },                         // bruser
  raccoon: { act: 'scrub', range: 98, hits: 1, levels: [
    { cost: 5, dmg: 3, every: 0.6 }, { cost: 5, dmg: 6, every: 0.6 }], forks: [
    { cost: 7, dmg: 8, every: 0.5, hits: 2 },                                // to børster
    { cost: 7, dmg: 7, every: 0.75, hits: 99 }] },                           // stor kost, der tager alle
  pelican: { act: 'shoot', range: 2000, speed: 520, shots: 1, splash: 40, levels: [
    { cost: 7, dmg: 6, every: 2.8 }, { cost: 7, dmg: 11, every: 2.6 }], forks: [
    { cost: 9, dmg: 9, every: 2.4, shots: 4 },                               // mange små spande
    { cost: 9, dmg: 40, every: 3.4, splash: 78, big: 1.8 }] },               // én kæmpe spand
  beaver: { act: 'puddle', range: 140, puddles: 1, levels: [
    { cost: 5, every: 3.0, zone: { r: 42, life: 4.5, slowBy: 0.4, dmg: 1 } }, { cost: 5, every: 2.8, zone: { r: 44, life: 5, slowBy: 0.45, dmg: 2 } }], forks: [
    { cost: 7, every: 2.6, puddles: 2, zone: { r: 46, life: 5, slowBy: 0.45, dmg: 2.5 } },              // flere pytter
    { cost: 7, every: 3.0, zone: { r: 60, life: 5, slowBy: 0.7, dmg: 4 } }] },                          // dyb pyt
};
export const TOWER_ORDER = ['frog', 'octo', 'sheep', 'elephant', 'raccoon', 'pelican', 'beaver'];

// Mudderdyrene. hp = hvor meget mudder, drops = sæbedråber når de er rene.
export const ANIMALS = {
  mouse:  { hp: 2,  speed: 68, drops: 1, size: 0.72 },
  bunny:  { hp: 4,  speed: 74, drops: 1, size: 0.82 },
  pig:    { hp: 5,  speed: 46, drops: 1, size: 0.95 },
  cat:    { hp: 8,  speed: 54, drops: 1, size: 0.92 },
  dog:    { hp: 12, speed: 56, drops: 2, size: 1.0 },
  bear:   { hp: 30, speed: 34, drops: 3, size: 1.25 },
  hippo:  { hp: 60, speed: 28, drops: 5, size: 1.42 },
  // Verden 2
  mole:     { hp: 14, speed: 50, drops: 2, size: 0.9, digs: true },             // graver sig ned og kan ikke rammes imens
  hedgehog: { hp: 12, speed: 46, drops: 1, size: 0.88, rolls: true },           // ruller stærkt, første gang den bliver ramt
  turtle:   { hp: 46, speed: 22, drops: 4, size: 1.12 },
  duck:     { hp: 14, speed: 44, drops: 1, size: 1.0, brood: ['duckling', 4, 0.6] },   // har ællinger efter sig
  duckling: { hp: 4,  speed: 44, drops: 1, size: 0.58 },
  kangaroo: { hp: 26, speed: 58, drops: 2, size: 1.15, pouch: 'joey', hops: true },    // ungen hopper ud, når moren er ren
  joey:     { hp: 9,  speed: 70, drops: 1, size: 0.68, hops: true },
  // De hemmelige dyr, ét pr. bane. hp står på banen (secretHp).
  panda: { secret: true }, lion: { secret: true }, fox: { secret: true },
  penguin: { secret: true }, unicorn: { secret: true }, dragon: { secret: true },
  zebra: { secret: true }, koala: { secret: true }, giraffe: { secret: true },
  peacock: { secret: true }, dino: { secret: true }, mammoth: { secret: true },
};
for (const a of Object.values(ANIMALS)) if (a.secret) Object.assign(a, { speed: 30, drops: 5, size: 1.35 });

// mud = ekstra mudder på alle dyr på banen (1 er normalt).
// grow = hvor meget mere mudder dyrene får for hver bølge på banen.
// En bølge er en liste af grupper: [dyr, antal, sekunder mellem dem, start-sekund, sti (0/1)].
// unlock = det, man får, når banen er klaret.
export const LEVELS = [
  { theme: 'meadow', grow: 0.05, secret: 'panda', secretHp: 26, start: 7, unlock: 'octo',
    paths: [[[-50, 215], [120, 205], [270, 235], [370, 340], [500, 430], [640, 395], [720, 300], [830, 280]]],
    spots: [[195, 135], [235, 325], [370, 235], [400, 470], [555, 335], [625, 480], [640, 235]],
    waves: [
      [['pig', 3, 2.6, 0]],
      [['pig', 5, 2.0, 0]],
      [['mouse', 6, 1.1, 0]],
      [['pig', 4, 1.8, 0], ['bunny', 3, 1.5, 6]],
      [['mouse', 5, 0.9, 0], ['pig', 4, 1.6, 4], ['panda', 1, 1, 12]],
    ] },
  { theme: 'beach', grow: 0.12, secret: 'lion', secretHp: 50, start: 8, unlock: 'rain',
    paths: [[[260, -50], [255, 70], [330, 170], [520, 180], [660, 235], [640, 350], [470, 385], [330, 440], [420, 530], [620, 530], [820, 505]]],
    spots: [[180, 140], [390, 95], [440, 275], [565, 275], [752, 290], [540, 455], [245, 385], [310, 550], [712, 400]],
    waves: [
      [['pig', 4, 2.0, 0]],
      [['mouse', 9, 0.7, 0]],
      [['bunny', 5, 1.2, 0], ['pig', 4, 1.6, 4]],
      [['cat', 4, 2.0, 0], ['mouse', 6, 0.6, 5]],
      [['pig', 6, 1.2, 0], ['bunny', 5, 1.0, 6]],
      [['mouse', 8, 0.6, 0], ['cat', 4, 1.8, 3], ['lion', 1, 1, 13]],
    ] },
  { theme: 'forest', grow: 0.13, secret: 'fox', secretHp: 85, start: 9, unlock: 'sheep',
    paths: [[[-50, 420], [110, 420], [210, 330], [200, 200], [320, 120], [470, 150], [510, 270], [440, 390], [530, 500], [690, 480], [740, 350], [830, 230]]],
    spots: [[110, 325], [300, 245], [215, 82], [405, 225], [590, 210], [345, 325], [350, 445], [592, 395], [648, 292], [795, 440]],
    waves: [
      [['pig', 4, 1.8, 0], ['bunny', 2, 2, 6]],
      [['pig', 6, 1.2, 0], ['mouse', 6, 0.6, 4]],
      [['cat', 6, 1.6, 0]],
      [['dog', 3, 2.4, 0], ['mouse', 8, 0.5, 4]],
      [['bear', 1, 1, 0], ['bunny', 6, 1.0, 5]],
      [['dog', 5, 1.6, 0], ['pig', 6, 1.0, 5]],
      [['mouse', 12, 0.45, 0], ['cat', 5, 1.4, 3], ['fox', 1, 1, 13]],
    ] },
  { theme: 'snow', grow: 0.25, secret: 'penguin', secretHp: 130, start: 10, unlock: 'elephant',
    paths: [[[480, -50], [480, 60], [400, 140], [220, 160], [150, 270], [240, 370], [400, 350], [520, 270], [680, 250], [740, 350], [680, 455], [560, 515], [450, 525]]],
    spots: [[300, 80], [310, 240], [120, 160], [120, 380], [345, 435], [420, 245], [540, 170], [600, 345], [570, 425], [820, 290], [765, 465]],
    waves: [
      [['pig', 6, 1.2, 0]],
      [['mouse', 12, 0.5, 0]],
      [['cat', 5, 1.4, 0], ['bunny', 6, 0.8, 5]],
      [['bear', 2, 4, 0], ['mouse', 8, 0.5, 4]],
      [['dog', 6, 1.3, 0], ['bunny', 6, 0.8, 5]],
      [['bear', 3, 3, 0], ['cat', 5, 1.2, 3]],
      [['mouse', 14, 0.4, 0], ['dog', 5, 1.3, 3], ['penguin', 1, 1, 12]],
    ] },
  { theme: 'candy', grow: 0.28, secret: 'unicorn', secretHp: 200, start: 12, unlock: null,
    paths: [
      [[-50, 160], [120, 165], [250, 220], [380, 290], [520, 300], [640, 240], [760, 250], [830, 330]],
      [[-50, 460], [130, 465], [260, 430], [340, 340], [420, 295], [520, 300], [640, 240], [760, 250], [830, 330]]],
    spots: [[150, 255], [255, 125], [225, 345], [352, 190], [345, 450], [130, 385], [460, 215], [450, 385], [575, 380], [580, 175], [668, 328], [690, 160]],
    waves: [
      [['pig', 5, 1.4, 0, 0], ['pig', 5, 1.4, 1, 1]],
      [['mouse', 8, 0.5, 0, 0], ['mouse', 8, 0.5, 4, 1]],
      [['cat', 4, 1.4, 0, 0], ['bunny', 6, 0.9, 2, 1]],
      [['dog', 4, 1.5, 0, 1], ['bear', 2, 4, 2, 0]],
      [['bunny', 8, 0.6, 0, 0], ['cat', 6, 1.0, 3, 1]],
      [['hippo', 1, 1, 0, 0], ['mouse', 12, 0.5, 3, 1]],
      [['dog', 6, 1.2, 0, 0], ['bear', 3, 3, 1, 1]],
      [['mouse', 12, 0.4, 0, 1], ['dog', 5, 1.2, 3, 0], ['unicorn', 1, 1, 12, 1]],
    ] },
  { theme: 'night', grow: 0.25, secret: 'dragon', secretHp: 300, start: 17, unlock: null,
    paths: [
      [[-50, 130], [110, 130], [230, 190], [250, 310], [370, 390], [510, 340], [590, 250], [720, 220], [830, 270]],
      [[330, 650], [340, 565], [450, 510], [610, 505], [720, 440], [740, 330], [830, 270]]],
    spots: [[292, 118], [140, 215], [330, 235], [180, 365], [310, 470], [430, 290], [428, 442], [562, 430], [515, 220], [640, 335], [650, 150], [250, 560], [800, 450]],
    waves: [
      [['cat', 3, 2.2, 0, 0], ['pig', 4, 1.8, 1, 1]],
      [['mouse', 12, 0.4, 0, 0], ['bunny', 7, 0.7, 2, 1]],
      [['dog', 5, 1.3, 0, 0], ['cat', 5, 1.2, 2, 1]],
      [['bear', 3, 3, 0, 1], ['mouse', 12, 0.4, 2, 0]],
      [['hippo', 1, 1, 0, 1], ['dog', 6, 1.2, 2, 0]],
      [['bunny', 12, 0.5, 0, 0], ['bear', 4, 2.5, 1, 1]],
      [['hippo', 2, 6, 0, 0], ['cat', 8, 0.9, 2, 1]],
      [['mouse', 14, 0.35, 0, 1], ['dog', 7, 1.0, 2, 0], ['dragon', 1, 1, 12, 0]],
    ] },

  // ---------- Verden 2 ----------
  { theme: 'farm', mud: 1.5, grow: 0.9, secret: 'zebra', secretHp: 650, start: 18, unlock: 'raccoon',
    paths: [[[-50, 160], [110, 160], [240, 200], [280, 320], [400, 390], [530, 340], [540, 210], [660, 145], [790, 200], [810, 320], [730, 420], [700, 495]]],
    spots: [[165, 233], [180, 108], [210, 323], [275, 398], [325, 268], [415, 308], [470, 223], [620, 228], [705, 353], [725, 248], [835, 398], [875, 268]],
    waves: [
      [['pig', 6, 1.2, 0]],
      [['hedgehog', 5, 1.6, 0]],
      [['duck', 2, 6, 0], ['bunny', 6, 0.8, 4]],
      [['cat', 6, 1.1, 0], ['hedgehog', 5, 1.2, 4]],
      [['duck', 3, 5, 0], ['dog', 5, 1.4, 3]],
      [['bear', 4, 2.6, 0], ['mouse', 14, 0.4, 3]],
      [['hedgehog', 10, 0.9, 0], ['dog', 6, 1.2, 4]],
      [['duck', 3, 4.5, 0], ['cat', 8, 0.9, 3], ['zebra', 1, 1, 13]],
    ] },
  { theme: 'jungle', mud: 2, grow: 1.2, secret: 'koala', secretHp: 950, start: 18, unlock: 'wind',
    paths: [[[660, -50], [650, 75], [540, 140], [400, 115], [260, 170], [250, 290], [380, 345], [520, 295], [660, 330], [680, 440], [540, 505], [370, 485]]],
    spots: [[175, 228], [275, 88], [290, 388], [350, 258], [450, 388], [475, 208], [570, 378], [570, 233], [645, 163], [680, 518], [735, 333], [745, 443]],
    waves: [
      [['bunny', 8, 0.9, 0]],
      [['turtle', 1, 1, 0], ['mouse', 10, 0.5, 3]],
      [['hedgehog', 7, 1.2, 0], ['pig', 6, 1.0, 5]],
      [['turtle', 2, 5, 0], ['cat', 6, 1.2, 2]],
      [['duck', 4, 4, 0], ['hedgehog', 5, 1.4, 5]],
      [['turtle', 3, 3.5, 0], ['mouse', 16, 0.4, 4]],
      [['dog', 9, 1.0, 0], ['bear', 4, 2.4, 3]],
      [['turtle', 3, 3, 0], ['hedgehog', 8, 0.9, 3], ['koala', 1, 1, 12]],
    ] },
  { theme: 'desert', mud: 1.5, grow: 0.95, secret: 'giraffe', secretHp: 1100, start: 19, unlock: 'pelican',
    paths: [[[-50, 400], [110, 380], [180, 260], [300, 160], [430, 200], [450, 330], [340, 420], [420, 515], [580, 505], [650, 400], [620, 270], [710, 170], [830, 215], [835, 340]]],
    spots: [[75, 298], [205, 348], [260, 263], [305, 498], [330, 343], [360, 248], [460, 428], [515, 253], [555, 343], [560, 443], [695, 463], [725, 243], [785, 118]],
    waves: [
      [['hedgehog', 6, 1.4, 0]],
      [['mole', 5, 1.8, 0]],
      [['duck', 3, 4.5, 0], ['mouse', 10, 0.5, 4]],
      [['mole', 6, 1.4, 0], ['cat', 7, 1.1, 3]],
      [['turtle', 3, 4, 0], ['bunny', 12, 0.6, 3]],
      [['mole', 8, 1.1, 0], ['hedgehog', 8, 1.0, 4]],
      [['hippo', 2, 6, 0], ['mole', 6, 1.4, 3]],
      [['mole', 7, 1.1, 0], ['turtle', 3, 3, 3], ['giraffe', 1, 1, 13]],
    ] },
  { theme: 'playground', mud: 1.4, grow: 0.55, secret: 'peacock', secretHp: 1100, start: 21, unlock: 'beaver',
    paths: [
      [[-50, 300], [90, 300], [200, 290], [310, 195], [460, 150], [610, 185], [700, 280], [835, 300]],
      [[-50, 300], [90, 300], [200, 310], [310, 415], [460, 470], [610, 420], [700, 320], [835, 300]]],
    spots: [[140, 226], [140, 374], [220, 423], [225, 183], [285, 298], [365, 238], [390, 388], [550, 228], [550, 383], [610, 118], [625, 293], [730, 203], [735, 393]],
    waves: [
      [['bunny', 7, 0.9, 0, 0], ['bunny', 7, 0.9, 1, 1]],
      [['kangaroo', 3, 3, 0, 0], ['mouse', 10, 0.5, 3, 1]],
      [['hedgehog', 6, 1.2, 0, 1], ['mole', 5, 1.4, 2, 0]],
      [['duck', 3, 4, 0, 0], ['duck', 3, 4, 2, 1]],
      [['kangaroo', 5, 2, 0, 1], ['cat', 7, 1.0, 2, 0]],
      [['turtle', 3, 3, 0, 0], ['dog', 9, 0.9, 2, 1]],
      [['mole', 8, 1.0, 0, 0], ['hedgehog', 9, 0.9, 2, 1]],
      [['kangaroo', 6, 1.6, 0, 0], ['duck', 3, 4, 2, 1], ['peacock', 1, 1, 12, 0]],
    ] },
  { theme: 'castle', mud: 1.8, grow: 0.8, secret: 'dino', secretHp: 1500, start: 23, unlock: null,
    paths: [
      [[250, -50], [250, 80], [180, 190], [270, 300], [420, 295], [500, 185], [640, 165], [720, 280], [650, 395], [530, 450], [410, 490]],
      [[1010, 480], [900, 475], [810, 390], [720, 280], [650, 395], [530, 450], [410, 490]]],
    spots: [[285, 213], [375, 243], [385, 388], [480, 383], [525, 248], [560, 503], [620, 223], [625, 318], [650, 468], [725, 408], [755, 198], [810, 283], [905, 398]],
    waves: [
      [['pig', 8, 0.9, 0, 0], ['hedgehog', 5, 1.5, 2, 1]],
      [['turtle', 2, 4, 0, 1], ['bunny', 12, 0.5, 2, 0]],
      [['kangaroo', 5, 2, 0, 0], ['mole', 5, 1.5, 2, 1]],
      [['duck', 4, 3.5, 0, 0], ['cat', 7, 1.0, 2, 1]],
      [['hippo', 2, 5, 0, 1], ['hedgehog', 10, 0.8, 1, 0]],
      [['mole', 10, 0.8, 0, 0], ['turtle', 3, 3, 1, 1]],
      [['kangaroo', 7, 1.4, 0, 0], ['bear', 5, 2, 1, 1]],
      [['turtle', 4, 2.6, 0, 1], ['dog', 10, 0.8, 1, 0], ['dino', 1, 1, 12, 0]],
    ] },
  { theme: 'space', mud: 2.2, grow: 1.45, secret: 'mammoth', secretHp: 2400, start: 23, unlock: null,
    paths: [
      [[-50, 330], [110, 345], [290, 355], [420, 280], [385, 165], [260, 150], [215, 265], [320, 425], [480, 500], [640, 450], [620, 310], [700, 175], [820, 195], [835, 330]],
      [[530, -50], [530, 80], [570, 210], [620, 310], [700, 175], [820, 195], [835, 330]]],
    spots: [[155, 264], [225, 418], [300, 263], [380, 388], [415, 93], [475, 168], [485, 438], [520, 253], [560, 363], [620, 168], [685, 328], [745, 233], [810, 118], [895, 218]],
    waves: [
      [['mouse', 14, 0.45, 0, 0], ['pig', 6, 1.2, 4, 1]],
      [['mole', 7, 1.2, 0, 0], ['hedgehog', 5, 1.4, 5, 1]],
      [['duck', 4, 3.5, 0, 0], ['duck', 2, 5, 6, 1]],
      [['kangaroo', 6, 1.6, 0, 0], ['cat', 6, 1.1, 6, 1]],
      [['turtle', 5, 2.4, 0, 0], ['bunny', 10, 0.6, 5, 1]],
      [['hippo', 3, 4, 0, 0], ['mole', 6, 1.2, 6, 1]],
      [['hedgehog', 12, 0.7, 0, 0], ['kangaroo', 5, 1.8, 6, 1]],
      [['bear', 7, 1.4, 0, 0], ['turtle', 2, 4, 6, 1], ['mammoth', 1, 1, 9, 0]],
    ] },
];

// Banen uden slutning. Bølgerne laves af endlessWave, og her tæller kun, hvor langt hun når.
export const ENDLESS = { theme: 'rainbow', endless: true, grow: 0, secretHp: 320, start: 26,
  paths: [[[-50, 200], [110, 205], [240, 140], [380, 170], [400, 300], [280, 370], [330, 490], [490, 510], [600, 420], [550, 290], [630, 170], [770, 160], [830, 270], [780, 390], [740, 480]]],
  spots: [[120, 133], [195, 233], [300, 223], [390, 428], [470, 253], [495, 368], [520, 173], [635, 253], [660, 378], [730, 228], [745, 323], [855, 378], [865, 178]] };
const POOL = ['mouse', 'pig', 'bunny', 'cat', 'hedgehog', 'dog', 'duck', 'mole', 'kangaroo', 'bear', 'turtle', 'hippo'];
export function endlessWave(n) {
  const pick = (m) => POOL[(n * 5 + m * 7 + (n * n) % 3) % Math.min(POOL.length, 4 + n)], out = [];
  for (let g = 0; g < (n < 2 ? 1 : 2); g++) {
    const type = pick(g), a = ANIMALS[type], mud = a.hp + (a.brood ? 16 : 0) + (a.pouch ? 9 : 0);
    const count = Math.max(1, Math.min(14, Math.round((26 + n * 9) / mud)));
    out.push([type, count, Math.min(3, Math.max(0.4, 9 / count)), g * 3]);
  }
  const secrets = Object.keys(ANIMALS).filter((a) => ANIMALS[a].secret);
  if (n % 5 === 4) out.push([secrets[(n * 7) % secrets.length], 1, 1, 9]);
  return out;
}
export const endlessGrow = (n) => 1 + 0.35 * n + 0.1 * n * n;

// Verdenerne. En ny verden er seks nye baner i LEVELS, en linje her og et kort i MapScene.js.
// Den åbner, når alle baner før den er klaret. pets er de dyr, der bor på engen på kortet.
export const WORLDS = [
  { from: 0, to: 6, pets: ['mouse', 'bunny', 'pig', 'cat', 'dog', 'bear', 'hippo', 'panda', 'lion', 'fox', 'penguin', 'unicorn', 'dragon'] },
  { from: 6, to: 12, endless: true, pets: ['mole', 'hedgehog', 'turtle', 'duck', 'duckling', 'kangaroo', 'joey', 'zebra', 'koala', 'giraffe', 'peacock', 'dino', 'mammoth'] },
];
export const worldOf = (level) => (level === 'endless' ? WORLDS.findIndex((w) => w.endless) : WORLDS.findIndex((w) => level < w.to));

// Hvad der er låst op, når de første n baner er klaret.
export function unlockedAfter(n) {
  const u = { towers: ['frog'], rain: false, wind: false };
  for (const l of LEVELS.slice(0, n)) {
    if (l.unlock === 'rain' || l.unlock === 'wind') u[l.unlock] = true;
    else if (l.unlock) u.towers.push(l.unlock);
  }
  return u;
}
