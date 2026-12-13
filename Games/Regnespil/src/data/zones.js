// Alle zoner på hovedkortet. En zone åbner, når zonen før den er klaret.
// built: false = huset står på kortet med brædder for døren (kommer senere).

export const DESTINATIONS_PER_ZONE = 5;

// Hjælpen i tankeboblen pr. destination (1 -> 5): starter let, ender med kun tal.
//   apples = æbler under tallene, dots = prikker hvis hun står stille, none = kun tal
// extra = træerne har ekstra æbler, så hun selv skal tælle det rigtige antal af.
export const DIFFICULTY = [
  { support: 'apples', extra: false },
  { support: 'apples', extra: false },
  { support: 'dots', extra: true },
  { support: 'dots', extra: true },
  { support: 'none', extra: true },
];

export const ZONES = [
  {
    id: 'plus',
    op: '+',
    max: 10,
    built: true,
    // Huset på hovedkortet (village-udsnit) og hvor døren er.
    building: 'hut',
    door: { x: 144, y: 190 },
    signColor: 0x5a8f2c,
  },
  {
    id: 'minus',
    op: '-',
    max: 10,
    built: false,
    building: 'ruin',
    door: { x: 320, y: 190 },
    signColor: 0x3d7fb8,
  },
  {
    id: 'bigplus',
    op: '+',
    max: 20,
    built: false,
    building: 'bighouse',
    door: { x: 512, y: 198 },
    signColor: 0xc98a12,
  },
];

export const zoneById = (id) => ZONES.find((z) => z.id === id);
export const zoneIndex = (id) => ZONES.findIndex((z) => z.id === id);
