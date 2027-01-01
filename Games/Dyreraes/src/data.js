// Banerne, modstanderne og priserne. Ingen grafik her.
export const W = 960, H = 600;                  // det, man ser
export const WW = 1800, WH = 1120;              // hele banen. Højst 2048, for større billeder kan Raspberry Pi'en ikke vise
export const HALF = 66;                         // halvdelen af vejens bredde

// pts: punkter på vejens midte. Det første er startlinjen, og vejen skal være lige lidt før og efter den.
// laps: omgange.
// fart: modstandernes topfart [bedste, mellem, sidste]. Nannas er 235 uden og 292 med fuld motor.
// pads: fartpile. slip: pytter, der sænker farten. Begge er [hvor langt henne på banen 0-1, sidelæns -1 til 1].
export const TRACKS = [
  { id: 'eng', laps: 3, theme: 'meadow', rivals: ['pig', 'bunny', 'dog'], fart: [214, 202, 190],
    pts: [[820, 905], [420, 900], [190, 740], [190, 430], [420, 230], [900, 205], [1380, 230], [1610, 430], [1610, 730], [1370, 900]], pads: [], slip: [] },
  { id: 'strand', laps: 3, theme: 'beach', rivals: ['turtle', 'duck', 'cat'], fart: [229, 217, 203],
    pts: [[900, 930], [450, 930], [190, 780], [200, 420], [460, 210], [780, 260], [960, 470], [1180, 430], [1290, 230], [1560, 260], [1630, 540], [1540, 820], [1280, 930]], pads: [[0.42, 0]], slip: [] },
  { id: 'gaard', laps: 3, theme: 'farm', rivals: ['zebra', 'fox', 'pig'], fart: [242, 230, 216],
    pts: [[820, 200], [1300, 200], [1610, 330], [1600, 620], [1330, 690], [1180, 860], [880, 940], [640, 800], [680, 580], [520, 480], [330, 640], [180, 500], [220, 270], [440, 200]], pads: [[0.12, 0.3]], slip: [[0.34, -0.45], [0.66, 0.4]] },
  { id: 'skov', laps: 3, theme: 'forest', rivals: ['bear', 'hedgehog', 'fox'], fart: [249, 237, 222],
    pts: [[700, 930], [300, 920], [180, 720], [320, 530], [560, 540], [640, 380], [500, 200], [760, 170], [1000, 300], [1020, 560], [1230, 640], [1350, 430], [1380, 210], [1600, 260], [1630, 600], [1500, 880], [1120, 930]], pads: [[0.55, 0]], slip: [[0.2, 0.4], [0.78, -0.4]] },
  { id: 'oerken', laps: 3, theme: 'desert', rivals: ['lion', 'giraffe', 'kangaroo'], fart: [256, 243, 228],
    pts: [[1000, 190], [1420, 190], [1630, 340], [1560, 560], [1290, 520], [1080, 640], [1250, 820], [1180, 950], [860, 930], [720, 720], [500, 700], [400, 920], [190, 850], [180, 560], [420, 450], [380, 250], [600, 190]], pads: [[0.05, -0.3], [0.62, 0]], slip: [[0.3, 0.4], [0.85, -0.3]] },
  { id: 'sne', laps: 2, theme: 'snow', rivals: ['penguin', 'panda', 'bear'], fart: [262, 249, 234],
    pts: [[850, 950], [450, 950], [170, 910], [170, 720], [380, 660], [600, 660], [710, 530], [600, 400], [380, 410], [170, 360], [180, 170], [480, 160], [780, 210], [890, 480], [930, 730], [1130, 730], [1190, 480], [1190, 220], [1440, 160], [1640, 280], [1630, 600], [1560, 880], [1300, 950]], pads: [[0.3, 0], [0.7, 0.2]], slip: [[0.14, 0.3], [0.45, -0.4], [0.84, 0.3]] },
  { id: 'slik', laps: 2, theme: 'candy', rivals: ['unicorn', 'cat', 'bunny'], fart: [268, 255, 239],
    pts: [[900, 170], [1250, 160], [1620, 170], [1650, 420], [1400, 440], [1130, 430], [1120, 680], [1380, 690], [1640, 700], [1630, 950], [1250, 960], [910, 920], [900, 640], [800, 420], [590, 440], [600, 700], [560, 930], [250, 950], [170, 700], [200, 400], [200, 180], [520, 160]], pads: [[0.07, 0.3], [0.52, 0]], slip: [[0.25, -0.35], [0.6, 0.4], [0.9, 0]] },
  { id: 'rummet', laps: 3, theme: 'space', rivals: ['dragon', 'unicorn', 'dino'], fart: [276, 262, 246],     // ottetal: vejen krydser sig selv
    pts: [[420, 930], [200, 800], [200, 560], [420, 430], [720, 480], [1020, 720], [1280, 920], [1560, 880], [1630, 620], [1420, 460], [1460, 220], [1180, 170], [960, 330], [860, 620], [840, 900], [660, 950]], pads: [[0.4, 0], [0.62, 0]], slip: [[0.14, 0.3], [0.5, -0.4], [0.72, 0.4]] },
];

export const PRIZE = [5, 3, 2, 1];              // mønter for 1., 2., 3. og 4. plads
export const PRICES = [3, 5, 8];                // pris for trin 1, 2 og 3
export const UPGRADES = ['motor', 'daek', 'turbo'];
// Hjælp: kommer hun sidst, bliver modstanderne lidt langsommere i næste løb, og vinder hun, bliver de hurtigere igen.
export const HELP = { start: 2, max: 12, step: 0.03, after: [-1, 0, 1, 2] };
export const PAINT = 2;
export const COLORS = ['#ff6f9c', '#4a9ae8', '#a873d8', '#5cbf62', '#f7c83c', '#f0604a', '#37c2b4'];
// Modstandernes biler, så de er lette at kende fra hinanden
export const RIVAL_COLORS = { pig: '#f7994a', bunny: '#8fc7f5', dog: '#5cbf62', turtle: '#f7c83c', duck: '#4a9ae8', cat: '#a873d8', zebra: '#f0604a', fox: '#37c2b4', bear: '#f7c83c', hedgehog: '#e57fb8',
  lion: '#7a6fe0', giraffe: '#5cbf62', kangaroo: '#4a9ae8', penguin: '#f7994a', panda: '#f0604a', unicorn: '#c9a2ee', dragon: '#f0604a', dino: '#f7c83c' };
