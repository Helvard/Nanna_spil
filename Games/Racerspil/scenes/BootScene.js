export default class BootScene extends Phaser.Scene {
  constructor() { super('BootScene'); }

  preload() {
    // Progress bar background
    const w = this.cameras.main.width;
    const h = this.cameras.main.height;

    const bar = this.add.graphics();
    const label = this.add.text(w / 2, h / 2 - 60, 'Henter biler og baner...', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '64px',
      color: '#f1c40f',
    }).setOrigin(0.5);

    this.load.on('progress', (value) => {
      bar.clear();
      bar.fillStyle(0x333355, 1);
      bar.fillRoundedRect(w / 2 - 500, h / 2, 1000, 60, 12);
      bar.fillStyle(0xf1c40f, 1);
      bar.fillRoundedRect(w / 2 - 500, h / 2, 1000 * value, 60, 12);
    });

    this.load.on('complete', () => {
      bar.destroy();
      label.destroy();
    });

    // Spritesheets med Kenney XML-format
    this.load.atlasXML('tiles',    'assets/spritesheet_tiles.png',    'assets/spritesheet_tiles.xml');
    this.load.atlasXML('vehicles', 'assets/spritesheet_vehicles.png', 'assets/spritesheet_vehicles.xml');
    this.load.atlasXML('objects',  'assets/spritesheet_objects.png',  'assets/spritesheet_objects.xml');

    // Forudbyggede baner
    this.load.json('track_oval',    'data/tracks/track_oval.json');
    this.load.json('track_long',    'data/tracks/track_long.json');
    this.load.json('track_wide',    'data/tracks/track_wide.json');
    this.load.json('track_beach',   'data/tracks/track_beach.json');
    this.load.json('track_dirt',    'data/tracks/track_dirt.json');
  }

  create() {
    this.scene.start('MenuScene');
  }
}
