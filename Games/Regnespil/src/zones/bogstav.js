// Bogstav-land (Stave-land, zone 1): find det samme bogstav.
// Skiltene og kisten viser et bogstav; hun finder det samme på en sten eller en plankestak.
// Ordene bygges med bogstaverne svagt i felterne, så det er "find magen til".
// Samme kortopbygning som Minus-land, men med lyst græs.

export default {
  id: 'bogstav',
  ground: 'grass',
  cols: 48,
  rows: 26,
  seed: 'bogstavland',
  start: [28, 84],
  exit: { x: 0, y: 64, w: 6, h: 32 },
  paths: [
    [0, 4, 37, 2],
    [36, 4, 2, 16],
    [36, 18, 4, 2],
    [42, 18, 6, 2],
    [10, 6, 2, 8],
    [24, 6, 2, 6],
  ],
  rivers: [
    [16, 0, 2, 26],
    [40, 0, 2, 26],
  ],
  destinations: [
    {
      type: 'word', support: 'items',
      sign: [130, 236], blocks: [[40, 296], [90, 318], [140, 300], [200, 322], [60, 372], [180, 380]],
      flagAt: [170, 238],
    },
    {
      type: 'bridge', spell: 'letter', support: 'items',
      gap: { x: 256, y: 64, w: 32, h: 32 }, approach: [246, 84], sign: [236, 150],
      stacks: [[44, 150], [68, 150], [92, 150]], flagAt: [298, 60],
    },
    {
      type: 'stones', spell: 'letter', support: 'items',
      chest: [420, 204], stones: { x0: 345, y0: 266, spacing: 30, count: 6 }, flagAt: [446, 204],
    },
    {
      type: 'word', support: 'items',
      sign: [420, 340], blocks: [[310, 330], [316, 396], [366, 404], [476, 400], [506, 340], [340, 372]],
      flagAt: [460, 342],
    },
    {
      type: 'bridge', spell: 'letter', support: 'items',
      gap: { x: 640, y: 288, w: 32, h: 32 }, approach: [630, 308], sign: [618, 276],
      stacks: [[548, 350], [572, 350], [610, 350]], flagAt: [684, 286],
    },
  ],
  treasure: [722, 304],
  door: [752, 308],
  decorations: {
    bushes: [
      [8, 20], [60, 24], [120, 30], [200, 20], [330, 30], [400, 40], [470, 24], [540, 40],
      [600, 30], [700, 40], [750, 120], [690, 200], [8, 330], [230, 410], [600, 410], [740, 400],
    ],
    smallTrees: [[20, 200], [300, 130], [470, 120], [560, 150], [580, 236], [700, 160], [740, 250], [700, 380], [120, 410]],
    flowers: [[100, 190], [200, 200], [350, 310], [540, 300], [600, 200], [720, 240], [30, 400]],
  },
};
