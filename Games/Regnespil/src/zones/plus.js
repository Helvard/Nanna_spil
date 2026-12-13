// Plus-land: zonekortet med 5 destinationer.
// Hjælpen falder fra destination til destination (se designdokumentet).
// Koordinater i pixels, fliser er 16 px. Kortet er 48 x 26 fliser.

export default {
  id: 'plus',
  cols: 48,
  rows: 26,
  seed: 'plusland',
  start: [28, 212], // hvor hun kommer ind fra hovedkortet
  exit: { x: 0, y: 192, w: 6, h: 32 }, // gå ud her for at komme tilbage
  paths: [
    [0, 12, 19, 2], // indgang
    [17, 6, 2, 8], // op mod broen
    [17, 6, 5, 2], // hen til flod A
    [24, 6, 7, 2], // over floden
    [29, 6, 2, 11], // ned
    [29, 15, 10, 2], // hen til flod B
    [41, 15, 7, 2], // øen
    [8, 14, 2, 6], // ned mod talstenene
  ],
  // Floder: [kolonne, række, bredde, højde]. Broerne lukker hullerne nedenfor.
  rivers: [
    [22, 0, 2, 26],
    [39, 0, 2, 26],
  ],
  destinations: [
    {
      type: 'feed', support: 'items',
      trees: [[48, 76], [128, 76]], animal: [190, 108], flagAt: [214, 112],
    },
    {
      type: 'bridge', support: 'items',
      gap: { x: 352, y: 96, w: 32, h: 32 }, approach: [342, 116], sign: [334, 196],
      stacks: [[200, 176], [224, 176], [248, 176]], flagAt: [396, 94],
    },
    {
      type: 'stones', support: 'dots',
      chest: [160, 312], stones: { x0: 40, y0: 372, spacing: 24 }, flagAt: [186, 312],
    },
    {
      type: 'feed', support: 'dots', tint: 0xd9a066,
      trees: [[424, 384], [504, 384]], animal: [596, 396], flagAt: [612, 404],
    },
    {
      type: 'bridge', support: 'none',
      gap: { x: 624, y: 240, w: 32, h: 32 }, approach: [614, 260], sign: [598, 240],
      stacks: [[528, 300], [552, 300], [576, 300]], flagAt: [668, 238],
    },
  ],
  op: '+',
  treasure: [720, 264], // skattekisten på øen; åbner når zonen er klaret
  door: [750, 268], // døren ud til hovedkortet, der dukker op ved kisten
  decorations: {
    bushes: [
      [8, 14], [40, 10], [200, 12], [296, 18], [420, 20], [460, 120], [540, 60], [580, 140],
      [8, 404], [60, 408], [300, 400], [330, 300], [700, 404], [740, 140],
      [700, 120], [760, 330],
    ],
    smallTrees: [[16, 150], [320, 250], [440, 90], [540, 150], [600, 100], [690, 60], [750, 220], [300, 340]],
    flowers: [[96, 110], [190, 250], [60, 280], [250, 290], [430, 200], [430, 300], [700, 300], [740, 380]],
  },
};
