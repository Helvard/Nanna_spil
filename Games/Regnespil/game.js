import BootScene from './src/scenes/BootScene.js';
import OverworldScene from './src/scenes/OverworldScene.js';
import ZoneScene from './src/scenes/ZoneScene.js';

// Lav intern opløsning (40 x 22 fliser á 16 px), skaleret op. Holder Pi 3B glad.
// Hovedkortet vises i 1:1, så hele kortet kan ses. Zonerne zoomer 2x ind.
const config = {
  type: Phaser.AUTO,
  width: 640,
  height: 352,
  parent: 'game-container',
  backgroundColor: '#9bb848',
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
  scene: [BootScene, OverworldScene, ZoneScene],
};

// Gemmes på window, så man kan kigge i spillet fra browserens konsol.
window.regnespil = new Phaser.Game(config);
