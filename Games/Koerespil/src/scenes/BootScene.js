// Henter musikken og tegner al grafikken (se src/art), før byen vises.
import { buildAtlas } from '../art/atlas.js';
import { PEOPLE } from '../art/people.js';
import { DENSITY } from '../systems/view.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const w = this.scale.width;
    const h = this.scale.height;
    this.add.rectangle(w / 2, h / 2, w * 0.3, 22, 0xfffaf0).setStrokeStyle(4, 0xc9a06a);
    const bar = this.add.rectangle(w / 2 - w * 0.145, h / 2, 0, 12, 0xffc93c).setOrigin(0, 0.5);
    this.load.on('progress', (p) => { bar.width = w * 0.29 * p; });
    // Versionsnummeret fra index.html, så nye filer ikke blandes med gamle fra browserens lager.
    this.load.audio('music', `assets/music.ogg?v=${window.KORESPIL_VERSION || 0}`);
  }

  create() {
    buildAtlas(this, DENSITY);
    for (const name of PEOPLE) {
      for (const dir of ['down', 'up']) {
        this.anims.create({
          key: `walk-${name}-${dir}`,
          frames: [0, 1].map((i) => ({ key: 'art', frame: `${name}_${dir}${i}` })),
          frameRate: 7,
          repeat: -1,
        });
      }
    }
    this.makeLightCone();
    this.scene.start('Town');
  }

  // Lyset fra forlygterne: en blød kegle fremad og et lille skær rundt om bilen.
  // Den bruges til at viske mørket ud, så formen er hvid med blød kant. Peger mod højre.
  makeLightCone() {
    const W = 200;
    const H = 140;
    const tex = this.textures.createCanvas('light_cone', W, H);
    const c = tex.getContext();
    const cx = 40;
    const cy = H / 2;
    let g = c.createRadialGradient(cx, cy, 4, cx, cy, 38);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(cx, cy, 10, cx, cy, W - cx);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(cx + 6, cy - 6);
    c.lineTo(W, cy - 62);
    c.lineTo(W, cy + 62);
    c.lineTo(cx + 6, cy + 6);
    c.closePath();
    c.fill();
    tex.refresh();

    // Rundt lampeskær ved husene i skoven.
    const glow = this.textures.createCanvas('glow', 96, 96);
    const gc = glow.getContext();
    const gg = gc.createRadialGradient(48, 48, 6, 48, 48, 48);
    gg.addColorStop(0, 'rgba(255,255,255,0.9)');
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    gc.fillStyle = gg;
    gc.fillRect(0, 0, 96, 96);
    glow.refresh();

    // Blød overgang fra dag til skovens mørke. Skæve mål, for ellers gentager grafikkortet billedet i kanten.
    const fade = this.textures.createCanvas('dark_fade', 5, 33);
    const fc = fade.getContext();
    const fg = fc.createLinearGradient(0, 0, 0, 33);
    fg.addColorStop(0, 'rgba(28,34,84,0)');
    fg.addColorStop(1, 'rgba(28,34,84,0.72)');
    fc.fillStyle = fg;
    fc.fillRect(0, 0, 5, 33);
    fade.refresh();
  }
}
