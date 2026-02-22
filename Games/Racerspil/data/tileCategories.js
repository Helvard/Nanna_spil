// Tile ID → spritesheet frame name + surface type
// Surface: 'road' = drivable, 'off' = off-road (speed penalty)
//
// Tile shapes (asphalt, same numbering for dirt/sand):
//   01 = straight vertical   (exits: top/bottom)
//   02 = straight horizontal (exits: left/right)
//   03 = curve exits right+bottom  (top-left corner of CW oval)
//   05 = curve exits left+bottom   (top-right corner of CW oval)
//   06 = curve exits left+top      (bottom-right corner of CW oval)
//   07 = curve exits right+top     (bottom-left corner of CW oval)
//   42 = straight vertical with lane markings
//   43 = straight horizontal with lane markings
//   56 = T-junction (top+left+right exits, open bottom)
//   57 = crossroads (all 4 exits)
//   Land tiles 200+ = off-road decoration

export const TILE_MAP = {
  // ── EMPTY / DEFAULT ────────────────────────────────────────
  0:   { frame: 'land_grass01.png',    surface: 'off', label: 'Græs' },

  // ── ASPHALT ROAD ───────────────────────────────────────────
  1:   { frame: 'road_asphalt01.png',  surface: 'road', label: 'Asfalt lodret' },
  2:   { frame: 'road_asphalt02.png',  surface: 'road', label: 'Asfalt vandret' },
  3:   { frame: 'road_asphalt03.png',  surface: 'road', label: 'Sving (højre+ned)' },
  4:   { frame: 'road_asphalt05.png',  surface: 'road', label: 'Sving (venstre+ned)' },
  5:   { frame: 'road_asphalt06.png',  surface: 'road', label: 'Sving (venstre+op)' },
  6:   { frame: 'road_asphalt07.png',  surface: 'road', label: 'Sving (højre+op)' },
  7:   { frame: 'road_asphalt42.png',  surface: 'road', label: 'Asfalt lodret (afmærk)' },
  8:   { frame: 'road_asphalt43.png',  surface: 'road', label: 'Asfalt vandret (afmærk)' },
  9:   { frame: 'road_asphalt55.png',  surface: 'road', label: 'T-kryds (op+ned+højre)' },
  10:  { frame: 'road_asphalt56.png',  surface: 'road', label: 'T-kryds (venstre+højre+op)' },
  11:  { frame: 'road_asphalt57.png',  surface: 'road', label: 'Kryds (alle 4)' },

  // ── DIRT ROAD ──────────────────────────────────────────────
  20:  { frame: 'road_dirt01.png',     surface: 'road', label: 'Grus lodret' },
  21:  { frame: 'road_dirt02.png',     surface: 'road', label: 'Grus vandret' },
  22:  { frame: 'road_dirt03.png',     surface: 'road', label: 'Grus sving (højre+ned)' },
  23:  { frame: 'road_dirt05.png',     surface: 'road', label: 'Grus sving (venstre+ned)' },
  24:  { frame: 'road_dirt06.png',     surface: 'road', label: 'Grus sving (venstre+op)' },
  25:  { frame: 'road_dirt07.png',     surface: 'road', label: 'Grus sving (højre+op)' },
  26:  { frame: 'road_dirt57.png',     surface: 'road', label: 'Grus kryds' },

  // ── SAND ROAD ──────────────────────────────────────────────
  30:  { frame: 'road_sand01.png',     surface: 'road', label: 'Sand lodret' },
  31:  { frame: 'road_sand02.png',     surface: 'road', label: 'Sand vandret' },
  32:  { frame: 'road_sand03.png',     surface: 'road', label: 'Sand sving (højre+ned)' },
  33:  { frame: 'road_sand05.png',     surface: 'road', label: 'Sand sving (venstre+ned)' },
  34:  { frame: 'road_sand06.png',     surface: 'road', label: 'Sand sving (venstre+op)' },
  35:  { frame: 'road_sand07.png',     surface: 'road', label: 'Sand sving (højre+op)' },
  36:  { frame: 'road_sand57.png',     surface: 'road', label: 'Sand kryds' },

  // ── LAND / DECORATION ──────────────────────────────────────
  200: { frame: 'land_grass01.png',   surface: 'off', label: 'Græs 1' },
  201: { frame: 'land_grass02.png',   surface: 'off', label: 'Græs 2' },
  202: { frame: 'land_grass03.png',   surface: 'off', label: 'Græs 3' },
  210: { frame: 'land_dirt01.png',    surface: 'off', label: 'Jord 1' },
  211: { frame: 'land_dirt02.png',    surface: 'off', label: 'Jord 2' },
  220: { frame: 'land_sand01.png',    surface: 'off', label: 'Sand 1' },
  221: { frame: 'land_sand02.png',    surface: 'off', label: 'Sand 2' },
};

// Set of all tile IDs that are drivable road surface
export const ROAD_IDS = new Set(
  Object.entries(TILE_MAP)
    .filter(([, v]) => v.surface === 'road')
    .map(([k]) => Number(k))
);

// Palette groups for the track editor
export const PALETTE_GROUPS = [
  {
    label: 'Asfalt',
    tiles: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11],
  },
  {
    label: 'Grus',
    tiles: [20, 21, 22, 23, 24, 25, 26],
  },
  {
    label: 'Sand',
    tiles: [30, 31, 32, 33, 34, 35, 36],
  },
  {
    label: 'Natur',
    tiles: [0, 200, 201, 202, 210, 211, 220, 221],
  },
];
