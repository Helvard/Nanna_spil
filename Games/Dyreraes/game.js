import { W, H, TRACKS } from './src/data.js';
import { S, startInput } from './src/ui.js';
import { buildAtlas } from './src/art.js';
import { toggleMute } from './src/sfx.js';
import MapScene from './src/scenes/MapScene.js';
import GarageScene from './src/scenes/GarageScene.js';
import RaceScene from './src/scenes/RaceScene.js';

class Boot extends Phaser.Scene {
  constructor() { super('Boot'); }
  create() {
    buildAtlas(this, S);
    startInput(this.game, () => { const m = toggleMute(); this.scene.get('Map').mute?.active && this.scene.get('Map').mute.setFrame(m ? 'mute' : 'sound'); });
    const q = new URLSearchParams(location.search).get('bane');       // ?bane=3 hopper direkte til bane 3 (til test)
    if (q) this.scene.start('Race', { i: Math.max(0, Math.min(TRACKS.length - 1, q - 1)) }); else this.scene.start('Map', {});
  }
}

// Gemmes på window, så man kan kigge i spillet fra browserens konsol.
window.dyreraes = new Phaser.Game({
  type: Phaser.AUTO, width: W * S, height: H * S, parent: 'game-container', backgroundColor: '#a5d66f',
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  render: { powerPreference: 'high-performance' },
  audio: { noAudio: true },                      // spillet laver selv sine lyde (src/sfx.js)
  scene: [Boot, MapScene, GarageScene, RaceScene],
});
