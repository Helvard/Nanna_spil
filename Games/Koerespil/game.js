import BootScene from './src/scenes/BootScene.js';
import TownScene from './src/scenes/TownScene.js';
import HudScene from './src/scenes/HudScene.js';

// Samme lave interne opløsning som Regnespillet (40 x 22 fliser á 16 px), skaleret op.
// Byen vises med 2x zoom, så bilen er tydelig. Opgaveskærm og hjerter ligger i HudScene uden zoom.
const config = {
  type: Phaser.AUTO,
  width: 640,
  height: 352,
  parent: 'game-container',
  backgroundColor: '#6f9a2e',
  pixelArt: true,
  roundPixels: true,
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false, gravity: { x: 0, y: 0 } },
  },
  fps: { target: 60 },
  scene: [BootScene, TownScene, HudScene],
};

// Gemmes på window, så man kan kigge i spillet fra browserens konsol.
window.koerespil = new Phaser.Game(config);
