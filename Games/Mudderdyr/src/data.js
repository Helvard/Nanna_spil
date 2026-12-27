// Alle tal, der styrer balancen, samt banerne. Ændres noget her, så kør test/balance.mjs bagefter.
export const W = 960, H = 600;
export const SHEETS = 5;
export const RETRY_BONUS = 6;   // ekstra dråber, når en bølge prøves igen
export const RAIN_NEED = 10;    // rene dyr, før regnskyen er fyldt

// Vaskedyrene. levels[0] er købsprisen, resten er opgraderinger.
export const TOWERS = {
  frog: { range: 135, levels: [
    { cost: 3, dmg: 1, every: 0.75 }, { cost: 3, dmg: 2, every: 0.75 }, { cost: 5, dmg: 3, every: 0.55 }] },
  octo: { range: 105, levels: [
    { cost: 4, dmg: 1, every: 1.2 }, { cost: 4, dmg: 2, every: 1.2 }, { cost: 6, dmg: 3, every: 1.0 }] },
  sheep: { range: 130, splash: 55, slow: 0.45, levels: [
    { cost: 4, dmg: 1, every: 2.0, slowFor: 1.8 }, { cost: 4, dmg: 2, every: 1.8, slowFor: 2.3 }, { cost: 5, dmg: 3, every: 1.5, slowFor: 2.8 }] },
  elephant: { range: 200, splash: 34, levels: [
    { cost: 6, dmg: 6, every: 2.2 }, { cost: 6, dmg: 11, every: 2.2 }, { cost: 8, dmg: 18, every: 2.0 }] },
};
export const TOWER_ORDER = ['frog', 'octo', 'sheep', 'elephant'];

// Mudderdyrene. hp = hvor meget mudder, drops = sæbedråber når de er rene.
export const ANIMALS = {
  mouse:  { hp: 2,  speed: 68, drops: 1, size: 0.72 },
  bunny:  { hp: 4,  speed: 74, drops: 1, size: 0.82 },
  pig:    { hp: 5,  speed: 46, drops: 1, size: 0.95 },
  cat:    { hp: 8,  speed: 54, drops: 1, size: 0.92 },
  dog:    { hp: 12, speed: 56, drops: 2, size: 1.0 },
  bear:   { hp: 30, speed: 34, drops: 3, size: 1.25 },
  hippo:  { hp: 60, speed: 28, drops: 5, size: 1.42 },
  // De hemmelige dyr, ét pr. bane. hp står på banen (secretHp).
  panda: { secret: true }, lion: { secret: true }, fox: { secret: true },
  penguin: { secret: true }, unicorn: { secret: true }, dragon: { secret: true },
};
for (const a of Object.values(ANIMALS)) if (a.secret) Object.assign(a, { speed: 30, drops: 5, size: 1.35 });
export const SECRETS = ['panda', 'lion', 'fox', 'penguin', 'unicorn', 'dragon'];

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
];

// Hvad der er låst op, når de første n baner er klaret.
export function unlockedAfter(n) {
  const u = { towers: ['frog'], rain: false };
  for (const l of LEVELS.slice(0, n)) {
    if (l.unlock === 'rain') u.rain = true;
    else if (l.unlock) u.towers.push(l.unlock);
  }
  return u;
}
