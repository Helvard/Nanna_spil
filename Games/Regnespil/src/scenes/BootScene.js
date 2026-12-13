import { createGeneratedTextures } from '../systems/sprites.js';
import { createPictureTextures } from '../systems/pictures.js';

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const w = this.scale.width;
    const h = this.scale.height;
    const bar = this.add.rectangle(w / 2 - 60, h / 2, 0, 6, 0xffd53d).setOrigin(0, 0.5);
    this.add.rectangle(w / 2, h / 2, 122, 8).setStrokeStyle(1, 0xffffff);
    this.load.on('progress', (p) => { bar.width = 120 * p; });

    this.load.spritesheet('floor', 'assets/tileset_floor.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('village', 'assets/tileset_village_abandoned.png');
    this.load.spritesheet('ninja', 'assets/ninja.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('pig', 'assets/pig.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('heart', 'assets/heart.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('leaf', 'assets/leaf.png', { frameWidth: 8, frameHeight: 7 });
    this.load.image('shadow', 'assets/Shadow.png');
    this.load.audio('music', 'assets/theme_plain.ogg');
  }

  create() {
    createGeneratedTextures(this);
    createPictureTextures(this);

    // Udsnit af landsby-arket (koordinater i pixels).
    const village = this.textures.get('village');
    village.add('tree_big', 0, 0, 96, 64, 48);
    village.add('tree_small', 0, 64, 96, 32, 32);
    village.add('bush', 0, 64, 80, 16, 16);
    village.add('bush2', 0, 80, 80, 16, 16);
    village.add('stump', 0, 96, 128, 16, 16);
    village.add('log', 0, 96, 96, 16, 32);
    village.add('flower', 0, 64, 128, 16, 16);
    village.add('house', 0, 192, 96, 64, 80);
    village.add('hut', 0, 256, 80, 64, 80);
    village.add('ruin', 0, 176, 0, 48, 48);
    village.add('clayhut', 0, 64, 0, 48, 48);

    // Ninja-arket: kolonner = retning (ned, op, venstre, højre), rækker 0-3 = gå-cyklus.
    const dirs = ['down', 'up', 'left', 'right'];
    dirs.forEach((dir, col) => {
      this.anims.create({
        key: `walk-${dir}`,
        frames: [0, 1, 2, 3].map((row) => ({ key: 'ninja', frame: row * 4 + col })),
        frameRate: 8,
        repeat: -1,
      });
    });
    this.anims.create({
      key: 'pig-idle',
      frames: this.anims.generateFrameNumbers('pig', { start: 0, end: 1 }),
      frameRate: 3,
      repeat: -1,
    });
    this.anims.create({
      key: 'pig-eat',
      frames: this.anims.generateFrameNumbers('pig', { start: 0, end: 1 }),
      frameRate: 10,
      repeat: -1,
    });

    this.scene.start('Overworld');
  }
}
