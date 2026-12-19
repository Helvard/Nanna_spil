// Store Plus-land: ørkenen. Plus over tieren (resultat 11-20, begge tal højst 10).
// Samme tre aktiviteter og samme faldende hjælp som Plus-land.
// Koordinater i pixels, fliser er 16 px. Kortet er 48 x 26 fliser.

export default {
  id: 'storplus',
  op: '+',
  max: 20,
  ground: 'sand',
  cols: 48,
  rows: 26,
  seed: 'storplusland',
  start: [28, 340],
  exit: { x: 0, y: 320, w: 6, h: 32 },
  paths: [
    [0, 20, 14, 2], // indgang langs bunden
    [16, 20, 10, 2], // over flod A
    [24, 6, 2, 16], // op gennem ørkenen
    [24, 6, 12, 2], // mod øst
    [38, 6, 10, 2], // øen med skatten
  ],
  rivers: [
    [14, 0, 2, 26],
    [36, 0, 2, 26],
  ],
  destinations: [
    {
      type: 'feed', support: 'items',
      trees: [[48, 210], [128, 210]], animal: [170, 110], flagAt: [194, 114],
    },
    {
      type: 'bridge', support: 'items',
      gap: { x: 224, y: 320, w: 32, h: 32 }, approach: [214, 340], sign: [196, 306],
      stacks: [[40, 306], [66, 306], [92, 306]], flagAt: [270, 316],
    },
    {
      type: 'stones', support: 'dots',
      chest: [460, 300], stones: { x0: 300, y0: 396, spacing: 26, from: 10, to: 20 }, flagAt: [486, 300],
    },
    {
      type: 'feed', support: 'dots', tint: 0xd9a066,
      trees: [[272, 150], [352, 150]], animal: [320, 232], flagAt: [344, 236],
    },
    {
      type: 'bridge', support: 'none',
      gap: { x: 576, y: 96, w: 32, h: 32 }, approach: [566, 116], sign: [548, 92],
      stacks: [[460, 176], [486, 176], [512, 176]], flagAt: [620, 94],
    },
  ],
  treasure: [700, 124],
  door: [736, 128],
  decorations: {
    bushes: [
      [20, 30], [110, 20], [190, 40], [300, 24], [420, 40], [520, 30], [660, 30], [740, 60],
      [660, 220], [740, 300], [690, 400], [20, 410], [150, 410], [380, 300],
    ],
    smallTrees: [[30, 240], [200, 120], [420, 220], [520, 250], [640, 180], [720, 230], [640, 340], [330, 330]],
    flowers: [[90, 230], [160, 260], [400, 160], [560, 300], [700, 180], [620, 300], [60, 380]],
  },
};
