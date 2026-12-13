// Minus-land: skoven. Samme tre aktiviteter som Plus-land, men med minus (a - b, 0-10).
// I tankeboblen vises de æbler/planker, der tages væk, med et rødt kryds.
// Koordinater i pixels, fliser er 16 px. Kortet er 48 x 26 fliser.

export default {
  id: 'minus',
  op: '-',
  ground: 'forest', // mørkere skovgræs
  animalTint: 0xb08a78, // vildsvin i stedet for gris
  cols: 48,
  rows: 26,
  seed: 'minusland',
  start: [28, 84],
  exit: { x: 0, y: 64, w: 6, h: 32 },
  paths: [
    [0, 4, 37, 2], // indgang og vej mod øst (over flod A)
    [36, 4, 2, 16], // ned
    [36, 18, 4, 2], // hen til flod B
    [42, 18, 6, 2], // øen
    [10, 6, 2, 8], // ned mod det første dyr
    [24, 6, 2, 6], // ned mod talstenene
  ],
  rivers: [
    [16, 0, 2, 26],
    [40, 0, 2, 26],
  ],
  destinations: [
    {
      type: 'feed', support: 'items',
      trees: [[56, 236], [136, 236]], animal: [222, 252], flagAt: [244, 256],
    },
    {
      type: 'bridge', support: 'items',
      gap: { x: 256, y: 64, w: 32, h: 32 }, approach: [246, 84], sign: [236, 150],
      stacks: [[44, 150], [68, 150], [92, 150]], flagAt: [298, 60],
    },
    {
      type: 'stones', support: 'dots',
      chest: [420, 204], stones: { x0: 300, y0: 266, spacing: 22 }, flagAt: [446, 204],
    },
    {
      type: 'feed', support: 'dots',
      trees: [[300, 384], [380, 384]], animal: [470, 400], flagAt: [494, 404],
    },
    {
      type: 'bridge', support: 'none',
      gap: { x: 640, y: 288, w: 32, h: 32 }, approach: [630, 308], sign: [618, 276],
      stacks: [[548, 350], [572, 350], [610, 350]], flagAt: [684, 286],
    },
  ],
  treasure: [722, 304],
  door: [752, 308],
  decorations: {
    bushes: [
      [8, 20], [60, 24], [120, 30], [200, 20], [330, 30], [400, 40], [470, 24], [540, 40],
      [600, 30], [700, 40], [750, 120], [690, 200], [8, 300], [60, 410], [200, 410],
      [540, 410], [620, 410], [740, 400], [330, 150], [500, 150],
    ],
    smallTrees: [
      [20, 160], [90, 330], [200, 330], [300, 120], [460, 110], [580, 236], [560, 140],
      [700, 160], [740, 250], [700, 380], [120, 400],
    ],
    flowers: [[100, 180], [180, 200], [350, 330], [450, 330], [600, 200], [720, 240], [40, 380]],
  },
};
