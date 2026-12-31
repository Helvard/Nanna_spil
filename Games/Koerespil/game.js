import BootScene from './src/scenes/BootScene.js';
import TownScene from './src/scenes/TownScene.js';
import HudScene from './src/scenes/HudScene.js';
import { VIEW_W, VIEW_H, K } from './src/systems/view.js';

// Byen vises med 2x zoom, så bilen er tydelig. Opgaveskærm og hjerter ligger i HudScene uden zoom.
// Hvor skarpt det tegnes, afgøres i view.js.
const config = {
  type: Phaser.AUTO,
  width: VIEW_W * K,
  height: VIEW_H * K,
  parent: 'game-container',
  backgroundColor: '#a5d66f',
  render: { powerPreference: 'high-performance' },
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
