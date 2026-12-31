import BootScene    from './scenes/BootScene.js';
import MenuScene    from './scenes/MenuScene.js';
import RaceScene    from './scenes/RaceScene.js';
import ResultsScene from './scenes/ResultsScene.js';
import EditorScene  from './scenes/EditorScene.js';

const config = {
  type: Phaser.AUTO,
  width: 2560,
  height: 1920,
  parent: 'game-container',
  backgroundColor: '#3a7d44',
  scale: {
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
  },
  physics: {
    default: 'arcade',
    arcade: { debug: false, gravity: { x: 0, y: 0 } },
  },
  scene: [BootScene, MenuScene, RaceScene, ResultsScene, EditorScene],
};

// Gemmes på window, så man kan kigge i spillet fra browserens konsol.
window.racerspil = new Phaser.Game(config);
