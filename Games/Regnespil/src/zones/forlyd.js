// Første-bogstav-land (Stave-land, zone 2): et billede, fx en sol, og hun finder S.
// Hjælpen falder: først står hele ordet under billedet med første bogstav markeret,
// så kommer ordet først frem, når hun står stille, og til sidst er der kun billedet.
// Samme kortopbygning som Plus-land, i ørkenen.

export default {
  id: 'forlyd',
  ground: 'sand',
  cols: 48,
  rows: 26,
  seed: 'forlydland',
  start: [28, 212],
  exit: { x: 0, y: 192, w: 6, h: 32 },
  paths: [
    [0, 12, 19, 2],
    [17, 6, 2, 8],
    [17, 6, 5, 2],
    [24, 6, 7, 2],
    [29, 6, 2, 11],
    [29, 15, 10, 2],
    [41, 15, 7, 2],
    [8, 14, 2, 6],
  ],
  rivers: [
    [22, 0, 2, 26],
    [39, 0, 2, 26],
  ],
  destinations: [
    {
      type: 'word', support: 'items',
      sign: [150, 110], blocks: [[40, 60], [80, 150], [130, 40], [200, 150], [240, 70], [40, 140]],
      flagAt: [190, 112],
    },
    {
      type: 'bridge', spell: 'first', support: 'items',
      gap: { x: 352, y: 96, w: 32, h: 32 }, approach: [342, 116], sign: [334, 196],
      stacks: [[200, 236], [224, 236], [248, 236]], flagAt: [396, 94],
    },
    {
      type: 'stones', spell: 'first', support: 'dots',
      chest: [160, 312], stones: { x0: 70, y0: 372, spacing: 34, count: 6 }, flagAt: [186, 312],
    },
    {
      type: 'word', support: 'dots',
      sign: [540, 360], blocks: [[430, 330], [440, 400], [490, 400], [600, 400], [610, 330], [470, 300]],
      flagAt: [580, 362],
    },
    {
      type: 'bridge', spell: 'first', support: 'none',
      gap: { x: 624, y: 240, w: 32, h: 32 }, approach: [614, 260], sign: [598, 240],
      stacks: [[528, 300], [552, 300], [576, 300]], flagAt: [668, 238],
    },
  ],
  treasure: [720, 264],
  door: [750, 268],
  decorations: {
    bushes: [
      [8, 14], [200, 12], [296, 18], [420, 20], [460, 120], [540, 60], [580, 140],
      [8, 404], [300, 400], [330, 300], [700, 404], [740, 140], [700, 120], [760, 330],
    ],
    smallTrees: [[16, 250], [320, 250], [440, 90], [540, 150], [600, 100], [690, 60], [750, 220], [300, 340]],
    flowers: [[96, 200], [60, 280], [250, 290], [430, 200], [700, 300], [740, 380]],
  },
};
