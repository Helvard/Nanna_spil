// Bilen hun styrer. Almindelig bilstyring: op = gas, ned = bremse/bak, venstre/højre drejer.
// Bilen drejer frit, men tegningen viser den nærmeste af 8 retninger (frame 0 = op, med uret).

const ACCEL = 150;        // px/s² når hun giver gas
const BRAKE = 280;        // px/s² når hun bremser
const FRICTION = 180;     // px/s² når hun slipper (stopper på godt et halvt sekund)
const MAX_ROAD = 115;     // topfart på vejen
const MAX_GRASS = 55;     // topfart på græs
const MAX_REVERSE = 40;
const TURN = 2.8;         // radianer/s ved fuld fart
const SNAP = 7;           // radianer/s: så hurtigt retter bilen sig ind efter rattet slippes
const STEP = Math.PI / 4; // tegningen har 8 retninger

export default class Car extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, angle = 0) {
    super(scene, x, y, 'car', 0);
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(2);
    // Rund krop, så den opfører sig ens i alle retninger.
    this.body.setCircle(5, 3, 3);
    this.setCollideWorldBounds(true);

    this.heading = angle;   // radianer, 0 = mod højre
    this.speed = 0;
    this.frozen = false;
    this.cursors = scene.input.keyboard.createCursorKeys();

    // Lille boble over bilen med passageren i, så man kan se, hvem der er med.
    this.passenger = scene.add.container(x, y, [
      scene.add.image(0, 0, 'bubble'),
      scene.add.sprite(0, -1, 'ninja', 0).setScale(0.85),
    ]).setVisible(false).setDepth(5000);
    this.updateFrame();
  }

  update(dt, onRoad) {
    const { left, right, up, down } = this.cursors;
    const max = onRoad ? MAX_ROAD : MAX_GRASS;
    const gas = !this.frozen && up.isDown;
    const brake = !this.frozen && down.isDown;

    if (gas) {
      this.speed += ACCEL * dt;
    } else if (brake) {
      this.speed -= (this.speed > 0 ? BRAKE : ACCEL * 0.6) * dt;
    } else {
      const f = Math.min(Math.abs(this.speed), FRICTION * dt);
      this.speed -= Math.sign(this.speed) * f;
    }
    // Kører hun fra vejen ud på græsset, bremser bilen blødt ned til græs-fart.
    if (this.speed > max) this.speed = Math.max(max, this.speed - 200 * dt);
    if (this.speed < -MAX_REVERSE) this.speed = -MAX_REVERSE;

    if (!this.frozen) {
      let steer = 0;
      if (left.isDown) steer -= 1;
      if (right.isDown) steer += 1;
      // Rattet virker kun, når bilen ruller, og drejer modsat når den bakker.
      const grip = Phaser.Math.Clamp(Math.abs(this.speed) / 35, 0, 1);
      this.heading += steer * TURN * grip * Math.sign(this.speed || 1) * dt;
      // Når rattet slippes, retter bilen sig ind efter den nærmeste af de 8 tegnede retninger.
      // Ellers kører den fx 20 grader skævt, mens tegningen peger lige ud, og det ligner drift.
      if (steer === 0) {
        const target = Math.round(this.heading / STEP) * STEP;
        const diff = target - this.heading;
        const maxStep = SNAP * dt;
        this.heading = Math.abs(diff) <= maxStep ? target : this.heading + Math.sign(diff) * maxStep;
      }
    }

    this.setVelocity(Math.cos(this.heading) * this.speed, Math.sin(this.heading) * this.speed);
    this.updateFrame();
    this.setDepth(this.y + 8);
    // Boblen vipper blidt op og ned.
    const bob = Math.round(Math.sin(this.scene.time.now / 250));
    this.passenger.setPosition(Math.round(this.x), Math.round(this.y - 26) + bob);
  }

  updateFrame() {
    const deg = Phaser.Math.RadToDeg(this.heading) + 90;
    const idx = ((Math.round(deg / 45) % 8) + 8) % 8;
    this.setFrame(idx);
  }

  // Kaldt når bilen rammer et hus eller et træ: blødt stop, ingen skade.
  bump() {
    this.speed *= 0.5;
  }

  get isStopped() {
    return Math.abs(this.speed) < 14;
  }

  showPassenger(visible) {
    this.passenger.setVisible(visible);
  }
}
