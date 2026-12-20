// Dyr og ting, der reagerer på bilen, ligesom legetøj: høns, der flygter og kagler,
// fugle, der letter fra vejen, og træer, der rasler og taber blade, når bilen kører ind i dem.

import { sfx } from './sfx.js';

const SCARE = 34; // så tæt skal bilen være, før dyrene bliver forskrækkede

export class Critters {
  constructor(scene) {
    this.scene = scene;
    this.chickens = [];
    this.birds = [];
  }

  // Høns, der går rundt i et område og løber væk fra bilen.
  addChickens(n, area) {
    for (let i = 0; i < n; i++) {
      const c = this.scene.add.image(
        Phaser.Math.Between(area.x, area.x + area.w),
        Phaser.Math.Between(area.y, area.y + area.h),
        'chicken0',
      ).setOrigin(0.5, 1);
      c.area = area;
      c.nextMove = 0;
      c.scared = 0;
      this.chickens.push(c);
    }
  }

  // Små fugle, der sidder på vejen og flyver, når bilen kommer.
  addBirds(spots) {
    for (const [x, y] of spots) {
      const b = this.scene.add.image(x, y, 'bird0').setScale(1.4).setDepth(y);
      b.home = { x, y };
      b.flying = false;
      this.birds.push(b);
    }
  }

  update(time, car) {
    for (const c of this.chickens) {
      const d = Phaser.Math.Distance.Between(c.x, c.y, car.x, car.y);
      // Gå-animation: skift mellem to billeder, mens hønen bevæger sig.
      const moving = this.scene.tweens.isTweening(c);
      c.setTexture(moving && Math.floor(time / 120) % 2 ? 'chicken1' : 'chicken0');
      c.setDepth(c.y);
      if (d < SCARE && time > c.scared) {
        // Løb væk fra bilen og kagl.
        c.scared = time + 700;
        const a = Phaser.Math.Angle.Between(car.x, car.y, c.x, c.y) + Phaser.Math.FloatBetween(-0.5, 0.5);
        const tx = Phaser.Math.Clamp(c.x + Math.cos(a) * 30, c.area.x, c.area.x + c.area.w);
        const ty = Phaser.Math.Clamp(c.y + Math.sin(a) * 30, c.area.y, c.area.y + c.area.h);
        c.setFlipX(tx < c.x);
        this.scene.tweens.killTweensOf(c);
        this.scene.tweens.add({ targets: c, x: tx, y: ty, duration: 450, ease: 'Quad.Out' });
        this.scene.tweens.add({ targets: c, scaleY: 1.25, duration: 90, yoyo: true, repeat: 1 });
        sfx.cluck();
        c.nextMove = time + 1500;
      } else if (time > c.nextMove && !moving) {
        // Pikke lidt rundt.
        c.nextMove = time + Phaser.Math.Between(1200, 3500);
        const tx = Phaser.Math.Clamp(c.x + Phaser.Math.Between(-14, 14), c.area.x, c.area.x + c.area.w);
        const ty = Phaser.Math.Clamp(c.y + Phaser.Math.Between(-8, 8), c.area.y, c.area.y + c.area.h);
        c.setFlipX(tx < c.x);
        this.scene.tweens.add({ targets: c, x: tx, y: ty, duration: 700 });
      }
    }

    for (const b of this.birds) {
      if (b.flying) continue;
      if (Phaser.Math.Distance.Between(b.x, b.y, car.x, car.y) < SCARE + 10) this.flyAway(b);
    }
  }

  flyAway(b) {
    b.flying = true;
    sfx.flap();
    const dir = Math.random() < 0.5 ? -1 : 1;
    b.setFlipX(dir < 0).setDepth(6000);
    const flap = this.scene.time.addEvent({
      delay: 90, loop: true, callback: () => b.setTexture(b.texture.key === 'bird0' ? 'bird1' : 'bird0'),
    });
    this.scene.tweens.add({
      targets: b, x: b.x + dir * 120, y: b.y - 90, alpha: 0, duration: 1600, ease: 'Quad.In',
      onComplete: () => {
        flap.remove();
        // Kommer tilbage senere og lander igen samme sted.
        this.scene.time.delayedCall(Phaser.Math.Between(6000, 12000), () => {
          b.setPosition(b.home.x - dir * 60, b.home.y - 60).setTexture('bird1');
          this.scene.tweens.add({
            targets: b, x: b.home.x, y: b.home.y, alpha: 1, duration: 1200, ease: 'Quad.Out',
            onComplete: () => { b.setTexture('bird0').setDepth(b.y); b.flying = false; },
          });
        });
      },
    });
  }

  // Bilen kørte ind i et træ: det rasler, og et par blade falder.
  shakeTree(tree) {
    const now = this.scene.time.now;
    if (tree.lastShake && now - tree.lastShake < 500) return;
    tree.lastShake = now;
    this.scene.tweens.add({ targets: tree, angle: { from: -4, to: 4 }, duration: 70, yoyo: true, repeat: 2, onComplete: () => tree.setAngle(0) });
    sfx.rustle();
    for (let i = 0; i < 4; i++) {
      const leaf = this.scene.add.rectangle(
        tree.x + Phaser.Math.Between(-10, 10), tree.y - Phaser.Math.Between(18, 28), 3, 2,
        Phaser.Utils.Array.GetRandom([0x6fae3a, 0x9cc25a, 0x4f8a2a]),
      ).setDepth(tree.y + 1);
      this.scene.tweens.add({
        targets: leaf, y: tree.y + Phaser.Math.Between(-2, 6), x: leaf.x + Phaser.Math.Between(-8, 8),
        angle: Phaser.Math.Between(-180, 180), duration: Phaser.Math.Between(700, 1100), ease: 'Sine.In',
        onComplete: () => this.scene.tweens.add({ targets: leaf, alpha: 0, duration: 400, onComplete: () => leaf.destroy() }),
      });
    }
  }
}
