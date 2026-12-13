// Et æbletræ med 0-10 æbler i kronen. Hun plukker ét ad gangen med mellemrum.

// Æblernes pladser i kronen, målt fra træets øverste venstre hjørne (64 x 48 px).
const SPOTS = [
  [13, 18], [24, 11], [32, 6], [40, 11], [51, 18],
  [8, 26], [20, 22], [32, 17], [44, 22], [56, 26],
];

export default class AppleTree {
  constructor(scene, x, y, collisionGroup) {
    this.scene = scene;
    this.x = x;
    this.y = y; // bunden af træet
    this.sprite = scene.add.image(x, y, 'village', 'tree_big').setOrigin(0.5, 1).setDepth(y);
    this.left = x - 32;
    this.top = y - 48;
    // Kun stammen/rødderne blokerer, så hun kan gå "bag" kronen.
    const trunk = scene.add.zone(x, y - 6, 40, 10);
    collisionGroup.add(trunk);
    this.apples = [];
    // Hvor hun skal stå for at plukke: lige under træet.
    this.pickPoint = { x, y: y + 6 };
  }

  setApples(n, animate = true) {
    this.apples.forEach((a) => a.destroy());
    this.apples = [];
    for (let i = 0; i < n; i++) {
      const [sx, sy] = SPOTS[i];
      const a = this.scene.add.image(this.left + sx, this.top + sy, 'apple').setDepth(this.y + 1);
      if (animate) {
        a.setScale(0);
        this.scene.tweens.add({
          targets: a, scale: 1, duration: 250, delay: i * 60, ease: 'Back.Out',
        });
      }
      this.apples.push(a);
    }
  }

  get count() {
    return this.apples.length;
  }

  isNear(px, py) {
    return Phaser.Math.Distance.Between(px, py, this.pickPoint.x, this.pickPoint.y) < 26;
  }

  // Fjerner et æble og lader det hoppe ned til (tx, ty). Kalder done når det lander.
  pickOne(tx, ty, done) {
    const a = this.apples.pop();
    if (!a) return false;
    this.scene.tweens.add({
      targets: a,
      x: tx,
      y: ty,
      duration: 260,
      ease: 'Quad.In',
      onComplete: () => {
        a.destroy();
        done && done();
      },
    });
    this.shake();
    return true;
  }

  // Lægger æbler tilbage (efter et forkert svar) fra en position.
  returnApples(n, fromX, fromY) {
    for (let i = 0; i < n; i++) {
      const idx = this.apples.length;
      if (idx >= SPOTS.length) break;
      const [sx, sy] = SPOTS[idx];
      const a = this.scene.add.image(fromX, fromY, 'apple').setDepth(this.y + 1);
      this.apples.push(a);
      this.scene.tweens.add({
        targets: a, x: this.left + sx, y: this.top + sy, duration: 500, delay: i * 70, ease: 'Sine.Out',
      });
    }
  }

  shake() {
    this.scene.tweens.add({
      targets: this.sprite, angle: { from: -1.5, to: 1.5 }, duration: 60, yoyo: true, repeat: 1,
      onComplete: () => this.sprite.setAngle(0),
    });
    // et blad falder af
    const leaf = this.scene.add.image(this.x + Phaser.Math.Between(-20, 20), this.top + 20, 'leaf', 0)
      .setDepth(this.y + 2);
    this.scene.tweens.add({
      targets: leaf,
      y: this.y + 4,
      x: leaf.x + Phaser.Math.Between(-10, 10),
      angle: 180,
      alpha: 0,
      duration: 1200,
      onComplete: () => leaf.destroy(),
    });
  }
}
