// Den sultne gris. Står ved sin stub og viser i en tankeboble, hvor mange æbler den vil have.

export default class Pig {
  constructor(scene, x, y, collisionGroup) {
    this.scene = scene;
    this.homeX = x;
    this.homeY = y;
    this.sprite = scene.add.sprite(x, y, 'pig', 0).setOrigin(0.5, 1).setDepth(y);
    this.sprite.anims.play('pig-idle');
    this.shadow = scene.add.image(x, y - 1, 'shadow').setAlpha(0.6).setDepth(y - 1);

    // Stubben er grisens "bord", hvor æblerne lægges.
    this.stump = scene.add.image(x - 22, y + 2, 'village', 'stump').setOrigin(0.5, 1).setDepth(y + 2);
    this.dropPoint = { x: x - 22, y: y - 10 };
    const stumpBody = scene.add.zone(x - 22, y - 3, 14, 8);
    collisionGroup.add(stumpBody);
    const pigBody = scene.add.zone(x, y - 4, 14, 8);
    collisionGroup.add(pigBody);

    // Hvor hun skal stå for at aflevere: tæt på stubben.
    this.deliverPoint = { x: x - 22, y: y + 6 };
    this.mood = 'waiting';
    this.idleTimer = scene.time.addEvent({
      delay: 2200, loop: true, callback: () => this.idleWiggle(),
    });
  }

  isNear(px, py) {
    const d1 = Phaser.Math.Distance.Between(px, py, this.deliverPoint.x, this.deliverPoint.y);
    const d2 = Phaser.Math.Distance.Between(px, py, this.homeX, this.homeY + 6);
    return Math.min(d1, d2) < 28;
  }

  idleWiggle() {
    if (this.mood !== 'waiting') return;
    // kigger lidt rundt
    this.sprite.setFlipX(!this.sprite.flipX);
  }

  // Glad: hopper, spiser og sender hjerter op.
  celebrate() {
    this.mood = 'happy';
    this.sprite.setFlipX(false); // kig mod stubben (venstre)
    this.sprite.anims.play('pig-eat');
    this.scene.tweens.add({
      targets: this.sprite, y: this.homeY - 6, duration: 160, yoyo: true, repeat: 3, ease: 'Quad.Out',
    });
    for (let i = 0; i < 6; i++) {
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
    this.scene.time.delayedCall(1400, () => {
      this.mood = 'waiting';
      this.sprite.anims.play('pig-idle');
    });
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
}
