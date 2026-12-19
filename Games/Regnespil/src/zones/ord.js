// Ord-land (Stave-land, zone 3): stav korte ord med klodser ud fra et billede.
// Broerne spørger stadig om første bogstav, så hun øver begge dele.
// Samme kortopbygning som Store Plus-land, i sneen.

export default {
  id: 'ord',
  ground: 'snow',
  cols: 48,
  rows: 26,
  seed: 'ordland',
  start: [28, 340],
  exit: { x: 0, y: 320, w: 6, h: 32 },
  paths: [
    [0, 20, 14, 2],
    [16, 20, 10, 2],
    [24, 6, 2, 16],
    [24, 6, 12, 2],
    [38, 6, 10, 2],
  ],
  rivers: [
    [14, 0, 2, 26],
    [36, 0, 2, 26],
  ],
  destinations: [
    {
      type: 'word', support: 'items',
      sign: [110, 130], blocks: [[30, 190], [70, 240], [120, 200], [180, 230], [190, 170], [40, 60]],
      flagAt: [150, 132],
    },
    {
      type: 'bridge', spell: 'first', support: 'items',
      gap: { x: 224, y: 320, w: 32, h: 32 }, approach: [214, 340], sign: [196, 306],
      stacks: [[40, 306], [66, 306], [92, 306]], flagAt: [270, 316],
    },
    {
      type: 'word', support: 'dots',
      sign: [460, 300], blocks: [[360, 372], [400, 404], [480, 400], [540, 380], [545, 320], [370, 320]],
      flagAt: [500, 302],
    },
    {
      type: 'word', support: 'none',
      sign: [320, 200], blocks: [[272, 252], [300, 140], [350, 262], [370, 150], [278, 192], [366, 236]],
      flagAt: [360, 202],
    },
    {
      type: 'bridge', spell: 'first', support: 'none',
      gap: { x: 576, y: 96, w: 32, h: 32 }, approach: [566, 116], sign: [548, 92],
      stacks: [[460, 176], [486, 176], [512, 176]], flagAt: [620, 94],
    },
  ],
  treasure: [700, 124],
  door: [736, 128],
  decorations: {
    bushes: [
      [110, 20], [190, 40], [300, 24], [660, 30], [740, 60],
      [660, 220], [740, 300], [690, 400], [20, 410], [150, 410], [380, 300],
    ],
    smallTrees: [[30, 280], [200, 90], [520, 250], [640, 180], [720, 230], [640, 340], [330, 330]],
    flowers: [[90, 230], [160, 260], [400, 160], [560, 300], [700, 180], [620, 300], [60, 380]],
  },
};
