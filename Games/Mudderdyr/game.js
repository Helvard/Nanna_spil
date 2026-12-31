import { W, H, ANIMALS } from './src/data.js';
import { S } from './src/ui.js';
import { buildAtlas } from './src/art.js';
import MapScene from './src/scenes/MapScene.js';
import PlayScene from './src/scenes/PlayScene.js';

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    buildAtlas(this, S, ANIMALS);
    const level = new URLSearchParams(location.search).get('bane');   // ?bane=3 hopper direkte til bane 3 (til test)
    if (level) this.scene.start('Play', { level: Math.max(0, Math.min(5, level - 1)) });
    else this.scene.start('Map');
  }
}

// Gemmes på window, så man kan kigge i spillet fra browserens konsol.
window.mudderdyr = new Phaser.Game({
  type: Phaser.AUTO, width: W * S, height: H * S, parent: 'game-container', backgroundColor: '#a5d66f',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { powerPreference: 'high-performance' },
  audio: { noAudio: true },                 // spillet laver selv sine lyde (src/sfx.js)
  scene: [Boot, MapScene, PlayScene],
});
