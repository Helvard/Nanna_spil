export default class ResultsScene extends Phaser.Scene {
  constructor() { super('ResultsScene'); }

  init(data) {
    this.results   = data.results   ?? [];
    this.trackData = data.trackData;
    this.numHumans = data.numHumans ?? 1;
    this.numAI     = data.numAI     ?? 1;
    this.totalLaps = data.totalLaps ?? 3;
    this.difficulty = data.difficulty ?? 'normal';
  }

  create() {
    const W = this.cameras.main.width;
    const H = this.cameras.main.height;
    const cx = W / 2;

    // Background
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x0f3460, 0x0f3460, 1);
    bg.fillRect(0, 0, W, H);

    // Title
    this.add.text(cx, 130, '🏆  RESULTAT', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '140px',
      color: '#f1c40f',
      stroke: '#000',
      strokeThickness: 12,
    }).setOrigin(0.5);

    // Confetti burst
    this._spawnConfetti();

    // Podium / results list
    const medals  = ['🥇', '🥈', '🥉', '4.', '5.'];
    const carIcons = ['🚗', '🚙', '🏎️', '🚕', '🚐'];
    const yStart   = 340;
    const rowH     = 160;

    this.results.forEach((r, i) => {
      const y    = yStart + i * rowH;
      const isWinner = i === 0;

      // Row background
      const rowBg = this.add.graphics();
      rowBg.fillStyle(isWinner ? 0x1a3a00 : 0x1a1a3a, isWinner ? 0.85 : 0.5);
      rowBg.fillRoundedRect(cx - 700, y, 1400, rowH - 10, 16);
      if (isWinner) {
        rowBg.lineStyle(4, 0xf1c40f);
        rowBg.strokeRoundedRect(cx - 700, y, 1400, rowH - 10, 16);
      }

      const medal = medals[i] ?? `${i + 1}.`;
      const icon  = carIcons[i % carIcons.length];
      this.add.text(cx - 650, y + rowH / 2 - 10, medal, {
        fontFamily: 'Arial',
        fontSize: isWinner ? '100px' : '80px',
      }).setOrigin(0, 0.5);

      this.add.text(cx - 530, y + rowH / 2 - 10, icon, {
        fontFamily: 'Arial', fontSize: '80px',
      }).setOrigin(0, 0.5);

      this.add.text(cx - 420, y + rowH / 2 - 10, r.label, {
        fontFamily: 'Arial Black, Arial',
        fontSize: isWinner ? '72px' : '60px',
        color: isWinner ? '#f1c40f' : '#ffffff',
      }).setOrigin(0, 0.5);

      const lapStr = r.rank === 999
        ? `${r.laps} omg.`
        : `✓ Færdig`;
      this.add.text(cx + 580, y + rowH / 2 - 10, lapStr, {
        fontFamily: 'Arial Black, Arial',
        fontSize: '56px',
        color: r.rank === 999 ? '#aaa' : '#2ecc71',
      }).setOrigin(1, 0.5);
    });

    // Buttons
    const btnY = H - 240;
    this._button(cx - 420, btnY, 700, 130, '🔄  Spil igen',     '#2ecc71', () => this._playAgain());
    this._button(cx + 420, btnY, 700, 130, '🏠  Vælg ny bane',  '#3498db', () => this._toMenu());
  }

  _button(x, y, w, h, text, color, onClick) {
    const hex = parseInt(color.replace('#', ''), 16);
    const bg  = this.add.graphics();
    bg.fillStyle(hex, 1);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 20);

    const lbl = this.add.text(x, y, text, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '60px',
      color: '#fff',
      stroke: '#000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    const zone = this.add.zone(x, y, w, h).setInteractive();
    zone.on('pointerdown', onClick);
    zone.on('pointerover', () => lbl.setScale(1.06));
    zone.on('pointerout',  () => lbl.setScale(1));
  }

  _playAgain() {
    this.scene.start('RaceScene', {
      trackData:  this.trackData,
      numHumans:  this.numHumans,
      numAI:      this.numAI,
      totalLaps:  this.totalLaps,
      difficulty: this.difficulty,
    });
  }

  _toMenu() {
    this.scene.start('MenuScene');
  }

  _spawnConfetti() {
    const W = this.cameras.main.width;
    const colors = [0xf1c40f, 0xe74c3c, 0x3498db, 0x2ecc71, 0x9b59b6];
    for (let i = 0; i < 80; i++) {
      const g = this.add.graphics();
      g.fillStyle(colors[i % colors.length], 1);
      g.fillRect(0, 0, 24, 12);
      g.x = Phaser.Math.Between(0, W);
      g.y = -20;
      this.tweens.add({
        targets: g,
        y: this.cameras.main.height + 20,
        x: g.x + Phaser.Math.Between(-200, 200),
        angle: Phaser.Math.Between(0, 720),
        duration: Phaser.Math.Between(2000, 5000),
        delay: Phaser.Math.Between(0, 2000),
        ease: 'Linear',
        onComplete: () => g.destroy(),
      });
    }
  }
}
