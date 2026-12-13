// Et sultent væsen ved en destination. Står ved sin stub og venter på æbler.
// Typer: gris, grisling, frø (statue fra landsbyen), grøn og blå samurai.

const TYPES = {
  pig: { sheet: 'pig', anim: 'pig-idle', scale: 1, facesLeft: true, body: [14, 8] },
  piglet: { sheet: 'pig', anim: 'pig-idle', scale: 0.75, facesLeft: true, body: [10, 6] },
  frog: { image: 'frog', scale: 0.75, facesLeft: false, body: [20, 8] },
  samurai_green: { sheet: 'samurai_green', person: true, scale: 1, body: [10, 6] },
  samurai_blue: { sheet: 'samurai_blue', person: true, scale: 1, body: [10, 6] },
};

export default class Critter {
  // stumpSide: -1 = stubben står til venstre for væsenet, 1 = til højre.
  constructor(scene, type, x, y, collisionGroup, stumpSide = -1) {
    this.scene = scene;
    this.type = type;
    this.cfg = TYPES[type];
    this.homeX = x;
    this.homeY = y;
    this.stumpSide = stumpSide;

    const cfg = this.cfg;
    if (cfg.image) {
      this.sprite = scene.add.image(x, y, 'village', cfg.image);
    } else {
      this.sprite = scene.add.sprite(x, y, cfg.sheet, 0);
      if (cfg.anim) this.sprite.anims.play(cfg.anim);
    }
    this.sprite.setOrigin(0.5, 1).setScale(cfg.scale).setDepth(y);
    this.shadow = scene.add.image(x, y - 1, 'shadow').setAlpha(0.6).setDepth(y - 1)
      .setScale(cfg.body[0] / 12, 1);
    this.faceStump();

    // Stubben er "bordet", hvor æblerne lægges.
    const sx = x + stumpSide * 22;
    this.stump = scene.add.image(sx, y + 2, 'village', 'stump').setOrigin(0.5, 1).setDepth(y + 2);
    this.dropPoint = { x: sx, y: y - 10 };
    collisionGroup.add(scene.add.zone(sx, y - 3, 14, 8));
    collisionGroup.add(scene.add.zone(x, y - 4, cfg.body[0], cfg.body[1]));

    // Hvor hun skal stå for at aflevere: tæt på stubben eller væsenet.
    this.deliverPoint = { x: sx, y: y + 6 };
    this.mood = 'waiting';
    this.idleTimer = scene.time.addEvent({
      delay: Phaser.Math.Between(1800, 2600), loop: true, callback: () => this.idleWiggle(),
    });
  }

  isNear(px, py) {
    const d1 = Phaser.Math.Distance.Between(px, py, this.deliverPoint.x, this.deliverPoint.y);
    const d2 = Phaser.Math.Distance.Between(px, py, this.homeX, this.homeY + 6);
    return Math.min(d1, d2) < 26;
  }

  // Kig hen mod stubben (left = -1, right = 1).
  faceStump() { this.face(this.stumpSide); }

  face(dir) {
    const cfg = this.cfg;
    if (cfg.person) {
      this.sprite.setFrame(dir < 0 ? 2 : 3);
    } else if (!cfg.image) {
      // Grisen kigger til venstre uden flip.
      this.sprite.setFlipX(cfg.facesLeft ? dir > 0 : dir < 0);
    } else {
      this.sprite.setFlipX(dir < 0);
    }
  }

  idleWiggle() {
    if (this.mood !== 'waiting') return;
    const cfg = this.cfg;
    if (cfg.person) {
      // kigger ned mod hende eller hen mod stubben
      if (this.sprite.frame.name === 0) this.faceStump();
      else this.sprite.setFrame(0);
    } else if (cfg.image) {
      // frøen "trækker vejret"
      this.scene.tweens.add({
        targets: this.sprite, scaleY: cfg.scale * 1.08, scaleX: cfg.scale * 0.96,
        duration: 260, yoyo: true, ease: 'Sine.InOut',
      });
    } else {
      this.sprite.setFlipX(!this.sprite.flipX);
    }
  }

  // Glad: hopper og sender hjerter op.
  celebrate() {
    this.mood = 'happy';
    this.faceStump();
    if (this.cfg.sheet === 'pig') this.sprite.anims.play('pig-eat');
    if (this.cfg.person) this.sprite.anims.play(`${this.cfg.sheet}-walk-down`);
    this.scene.tweens.add({
      targets: this.sprite, y: this.homeY - 6, duration: 160, yoyo: true, repeat: 3, ease: 'Quad.Out',
    });
    this.hearts(6);
    this.scene.time.delayedCall(1400, () => {
      this.mood = 'full';
      if (this.cfg.sheet === 'pig') this.sprite.anims.play('pig-idle');
      if (this.cfg.person) { this.sprite.anims.stop(); this.sprite.setFrame(0); }
    });
  }

  hearts(n) {
    for (let i = 0; i < n; i++) {
      const h = this.scene.add.image(this.homeX + Phaser.Math.Between(-10, 10), this.homeY - 12, 'heart', 4)
        .setDepth(1200).setScale(0.6);
      this.scene.tweens.add({
        targets: h,
        y: h.y - Phaser.Math.Between(20, 36),
        x: h.x + Phaser.Math.Between(-12, 12),
        alpha: 0,
        scale: 0.9,
        duration: 900,
        delay: i * 110,
        onComplete: () => h.destroy(),
      });
    }
  }

  // Venligt "nej tak": ryster på hovedet.
  shakeHead() {
    this.mood = 'nope';
    const x = this.sprite.x;
    this.scene.tweens.add({
      targets: this.sprite, x: x + 2, duration: 70, yoyo: true, repeat: 3,
      onComplete: () => {
        this.sprite.x = x;
        this.mood = 'waiting';
      },
    });
  }

  bounce() {
    this.scene.tweens.add({ targets: this.sprite, y: this.homeY - 3, duration: 100, yoyo: true });
  }
}
