// Figuren hun styrer med piletasterne. Bærer æbler, som vises over hovedet,
// så hun kan se (og tælle) hvor mange hun har.

const SPEED = 70;
export const MAX_CARRY = 20;

export default class Player extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y) {
    super(scene, x, y, 'ninja', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setOrigin(0.5, 1);
    this.body.setSize(10, 6).setOffset(3, 10);
    this.setCollideWorldBounds(true);

    this.shadow = scene.add.image(x, y, 'shadow').setOrigin(0.5, 0.5).setAlpha(0.6);
    this.facing = 'down';
    this.carried = 0;
    this.carryKey = 'apple';
    // Lille mellemrumstast over hovedet, når der er noget at gøre, hvor hun står.
    this.hint = scene.add.image(x, y, window.controller.known ? 'ctrl_button' : 'key_space').setDepth(950).setVisible(false);
    scene.tweens.add({ targets: this.hint, scale: 1.15, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.carryIcons = scene.add.container(x, y - 22);
    this.carryIcons.setDepth(900);
    this.frozen = false;

    this.cursors = scene.input.keyboard.createCursorKeys();
  }

  update() {
    const { left, right, up, down } = this.cursors;
    const stick = window.controller.stick;
    let vx = 0;
    let vy = 0;
    if (!this.frozen) {
      if (left.isDown) vx -= 1;
      if (right.isDown) vx += 1;
      if (up.isDown) vy -= 1;
      if (down.isDown) vy += 1;
      if (!vx && !vy) { vx = stick.x; vy = stick.y; }
    }
    // Piletaster giver altid fuld fart; med joysticket går hun langsommere, når hun kun skubber lidt.
    const len = Math.max(1, Math.hypot(vx, vy));
    this.setVelocity((vx / len) * SPEED, (vy / len) * SPEED);

    if (vx !== 0 || vy !== 0) {
      if (Math.abs(vx) > Math.abs(vy)) this.facing = vx < 0 ? 'left' : 'right';
      else this.facing = vy < 0 ? 'up' : 'down';
      this.anims.play(`walk-${this.facing}`, true);
    } else {
      this.anims.stop();
      const col = { down: 0, up: 1, left: 2, right: 3 }[this.facing];
      this.setFrame(col);
    }

    this.setDepth(this.y);
    this.shadow.setPosition(this.x, this.y - 1).setDepth(this.y - 1);
    // Hoppet er kun et billede: selve figuren bliver på jorden, så hun ikke hopper gennem vægge.
    const lift = this.hopSprite ? Math.round(this.hopSprite.lift) : 0;
    if (this.hopSprite) this.hopSprite.setPosition(this.x, this.y - lift).setFrame(this.frame.name).setDepth(this.y);
    this.carryIcons.setPosition(Math.round(this.x), Math.round(this.y - 22 - lift));
    const rows = Math.ceil(this.carried / 5);
    this.hint.setPosition(Math.round(this.x), Math.round(this.y - 24 - rows * 7));
  }

  // Joystick-klik (H): figuren hopper. Det ændrer intet i spillet.
  hop() {
    if (this.hopSprite) return;
    const s = this.scene.add.image(this.x, this.y, this.texture.key, this.frame.name).setOrigin(0.5, 1).setDepth(this.y);
    s.lift = 0;
    this.hopSprite = s;
    this.setAlpha(0);
    this.scene.sfx.boing();
    this.scene.tweens.add({
      targets: s, lift: 18, duration: 190, yoyo: true, ease: 'Quad.Out',
      onComplete: () => { s.destroy(); this.hopSprite = null; this.setAlpha(1); },
    });
  }

  // Skubber hun opad? Bruges til at gå ind ad en dør.
  get pushingUp() {
    return this.cursors.up.isDown || window.controller.stick.y < -0.5;
  }

  showHint(visible) {
    this.hint.setVisible(visible && !this.frozen);
  }

  get isMoving() {
    return this.body.velocity.lengthSq() > 0;
  }

  addItem(key = 'apple') {
    if (this.carryKey !== key) {
      this.carried = 0;
      this.carryKey = key;
    }
    if (this.carried >= MAX_CARRY) return false;
    this.carried += 1;
    this.drawCarry(true);
    return true;
  }

  // Bruges til broen: hun tager en hel stak planker på én gang.
  setCarry(n, key) {
    this.carryKey = key;
    this.carried = n;
    this.drawCarry(false);
  }

  clearCarry() {
    this.carried = 0;
    this.drawCarry(false);
  }

  // Æbler over hovedet i rækker á 5, ligesom i tankeboblen.
  drawCarry(popLast) {
    this.carryIcons.removeAll(true);
    const perRow = 5;
    const step = this.carryKey === 'plank' ? 10 : 7;
    const rowStep = this.carryKey === 'plank' ? 5 : 7;
    for (let i = 0; i < this.carried; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const inRow = Math.min(perRow, this.carried - row * perRow);
      const x = -((inRow - 1) * step) / 2 + col * step;
      const img = this.scene.add.image(x, -row * rowStep, this.carryKey);
      this.carryIcons.add(img);
      if (popLast && i === this.carried - 1) {
        img.setScale(0);
        this.scene.tweens.add({ targets: img, scale: 1, duration: 180, ease: 'Back.Out' });
      }
    }
  }

  // Verdenskoordinater for hvert båret æble (bruges når de flyver hen til dyret).
  carryWorldPositions() {
    return this.carryIcons.list.map((img) => ({
      x: this.carryIcons.x + img.x,
      y: this.carryIcons.y + img.y,
    }));
  }
}
