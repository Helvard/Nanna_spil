// Små ting, der gør byen levende: støv bag bilen, mudderstænk, sommerfugle og konfetti.
// Alt er simple figurer og tweens, så det koster næsten intet.

const DUST = { road: 0xd8b98a, grass: 0xb6d77a, mud: 0x8a6a4a };

export class Effects {
  constructor(scene) {
    this.scene = scene;
    this.nextPuff = 0;
  }

  // Kaldes hvert billede: en lille sky bag baghjulene, når bilen kører stærkt nok.
  trail(car, ground) {
    const now = this.scene.time.now;
    const speed = Math.abs(car.speed);
    if (speed < 40 || now < this.nextPuff) return;
    const mud = ground === 'mud';
    this.nextPuff = now + (mud ? 60 : 110);
    // Med trailer kommer støvet fra trailerens hjul, ellers fra bilens baghjul.
    const t = car.trailer;
    const ox = t ? t.x : car.x;
    const oy = t ? t.y : car.y;
    const dir = t ? t.angle : car.heading;
    const back = dir + Math.PI;
    for (const side of [-1, 1]) {
      const a = back + side * 0.6;
      const x = ox + Math.cos(a) * 11;
      const y = oy + Math.sin(a) * 11;
      const r = mud ? 2.5 : 2 + Math.random();
      const puff = this.scene.add.circle(x, y, r, DUST[ground] || DUST.road, 0.85).setDepth(oy + 10);
      this.scene.tweens.add({
        targets: puff,
        x: x + Math.cos(back) * 6 + Phaser.Math.Between(-3, 3),
        y: y + Math.sin(back) * 6 + Phaser.Math.Between(-3, 3) - (mud ? 4 : 0),
        scale: mud ? 0.6 : 2,
        alpha: 0,
        duration: mud ? 350 : 500,
        onComplete: () => puff.destroy(),
      });
    }
  }

  // Sommerfugle, der flagrer rundt i et område.
  butterflies(count, area) {
    const colors = [0xffffff, 0xffd53d, 0xf29bd0, 0x8fd3ff];
    for (let i = 0; i < count; i++) {
      const color = colors[i % colors.length];
      const b = this.scene.add.container(
        Phaser.Math.Between(area.x, area.x + area.w),
        Phaser.Math.Between(area.y, area.y + area.h),
      ).setDepth(5500);
      const l = this.scene.add.rectangle(-1.5, 0, 2, 3, color);
      const r = this.scene.add.rectangle(1.5, 0, 2, 3, color);
      b.add([l, r]);
      this.scene.tweens.add({ targets: [l, r], scaleX: 0.2, duration: 120, yoyo: true, repeat: -1, delay: i * 37 });
      const fly = () => {
        this.scene.tweens.add({
          targets: b,
          x: Phaser.Math.Clamp(b.x + Phaser.Math.Between(-60, 60), area.x, area.x + area.w),
          y: Phaser.Math.Clamp(b.y + Phaser.Math.Between(-40, 40), area.y, area.y + area.h),
          duration: Phaser.Math.Between(1800, 3200),
          ease: 'Sine.InOut',
          onComplete: fly,
        });
      };
      fly();
    }
  }

  // Konfetti, der springer op fra et punkt.
  confetti(x, y, n = 24) {
    const colors = [0xff5a5a, 0xffd53d, 0x5ad1ff, 0x7ee07e, 0xf29bd0, 0xffffff];
    for (let i = 0; i < n; i++) {
      const c = this.scene.add.rectangle(x, y, 3, 2, colors[i % colors.length]).setDepth(6500);
      const a = -Math.PI / 2 + Phaser.Math.FloatBetween(-1.2, 1.2);
      const v = Phaser.Math.Between(25, 60);
      this.scene.tweens.add({
        targets: c,
        x: x + Math.cos(a) * v,
        y: y + Math.sin(a) * v + 30,
        angle: Phaser.Math.Between(-360, 360),
        alpha: 0,
        duration: Phaser.Math.Between(700, 1100),
        ease: 'Quad.Out',
        onComplete: () => c.destroy(),
      });
    }
  }
}
