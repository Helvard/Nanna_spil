// Bilen hun styrer. Den kører, hvor hun peger: skubber hun mod højre, kører den mod højre på skærmen.
// Bilen svinger sig selv blødt rundt og holder, når hun slipper. Den behøver aldrig bakke.
// Tegningen drejer frit med bilen (se car i src/art/things.js), så den aldrig peger skævt.

import { touchStick } from '../systems/touch.js';

const ACCEL = 150;        // px/s² når den sætter i gang
const BRAKE = 240;        // px/s² når den skal ned i fart (græs, skarpe sving)
const FRICTION = 180;     // px/s² når hun slipper (stopper på godt et halvt sekund)
const MAX_ROAD = 115;     // topfart på vejen
const MAX_GRASS = 55;     // topfart på græs
const MAX_OFFROAD = 80;   // topfart på græs og i mudder med terrænhjul
const MAX_WALL = 40;      // topfart, mens den glider langs et hus eller et træ
const TURN = 5;           // radianer/s, når den skal langt rundt
const TURN_EASE = 7;      // jo mindre der er igen, jo blødere drejer den det sidste stykke
const DEAD = 0.15;        // så lidt må joysticket være skævt, uden at bilen kører

export default class Car extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, angle = 0) {
    super(scene, x, y, 'art', 'car_blue');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    // Rund krop, så den opfører sig ens i alle retninger (radius 10 px i verden).
    this.body.setCircle(10, this.width / 2 - 10, this.height / 2 - 10);
    // Skygge: samme form, lidt forskudt mod højre-ned.
    this.shadow = scene.add.image(x, y, 'art', 'car_shadow');
    this.setCollideWorldBounds(true);

    this.heading = angle;   // radianer, 0 = mod højre
    this.speed = 0;
    this.moving = 0;        // så hurtigt den faktisk flytter sig (0, når den skubber mod en mur)
    this.frozen = false;
    this.cursors = scene.input.keyboard.createCursorKeys();

    // Lille boble over bilen med passageren i, så man kan se, hvem der er med.
    // Ved siden af er en boble med det, passageren skal hen efter (is, bog ...).
    this.passengerFace = scene.add.image(0, -1, 'art', 'head_boy');
    this.passengerBubble = scene.add.image(0, 0, 'art', 'bubble');
    this.itemBubble = scene.add.image(12, 0, 'art', 'bubble');
    this.passengerItem = scene.add.image(12, -1, 'art', 'item_ice');
    this.passenger = scene.add.container(x, y, [this.passengerBubble, this.passengerFace, this.itemBubble, this.passengerItem])
      .setVisible(false).setDepth(5000);
    this.hasWheels = false;
    this.color = 'blue';
    this.trailer = null;
    this.updateFrame();
  }

  // Den vej, hun peger: joystick, piletaster eller finger på iPad.
  steering() {
    const { left, right, up, down } = this.cursors;
    const stick = window.controller.stick;
    return {
      x: stick.x + touchStick.x + (right.isDown ? 1 : 0) - (left.isDown ? 1 : 0),
      y: stick.y + touchStick.y + (down.isDown ? 1 : 0) - (up.isDown ? 1 : 0),
    };
  }

  measure(dt) {
    if (dt > 0 && this.lastX !== undefined) {
      const v = Math.hypot(this.x - this.lastX, this.y - this.lastY) / dt;
      this.moving += (v - this.moving) * Math.min(1, dt * 10);
    }
    this.lastX = this.x;
    this.lastY = this.y;
  }

  // `ground` er 'road', 'grass' eller 'mud'.
  update(dt, ground) {
    this.measure(dt);
    let max = MAX_ROAD;
    if (ground !== 'road') max = this.hasWheels ? MAX_OFFROAD : MAX_GRASS;

    const want = this.steering();
    // Lidt frem er langsom kørsel, helt frem er fuld fart.
    const push = this.frozen ? 0 : Phaser.Math.Clamp((Math.hypot(want.x, want.y) - DEAD) / 0.5, 0, 1);
    let goal = 0;
    if (push > 0) {
      const diff = Phaser.Math.Angle.Wrap(Math.atan2(want.y, want.x) - this.heading);
      const turn = Phaser.Math.Clamp(diff * TURN_EASE, -TURN, TURN) * dt;
      this.heading = Phaser.Math.Angle.Wrap(this.heading + (Math.abs(turn) > Math.abs(diff) ? diff : turn));
      // Peger bilen forkert, kører den langsomt, til den er kommet rundt. Så svinger den på et lille stykke.
      goal = max * (0.4 + 0.6 * push) * Math.max(0.2, Math.cos(diff));
    }
    if (this.speed < goal) this.speed = Math.min(goal, this.speed + ACCEL * dt);
    else this.speed = Math.max(goal, this.speed - (push > 0 ? BRAKE : FRICTION) * dt);

    this.setVelocity(Math.cos(this.heading) * this.speed, Math.sin(this.heading) * this.speed);
    this.updateFrame();
    this.setDepth(this.y + 8);
    this.updateTrailer();
    // Boblen vipper blidt op og ned.
    this.passenger.setPosition(this.x, this.y - 31 + Math.sin(this.scene.time.now / 250));
  }

  updateFrame() {
    this.setRotation(this.heading);
    this.shadow.setPosition(this.x + 2, this.y + 2).setRotation(this.rotation).setDepth(this.depth - 1);
    if (this.lamps) this.lamps.setPosition(this.x, this.y).setRotation(this.rotation).setDepth(this.y + 8.5);
  }

  // Kaldt når bilen rammer et hus eller et træ: den glider langsomt langs kanten, ingen skade.
  bump() {
    this.speed = Math.min(this.speed, MAX_WALL);
  }

  // Skubber hun mod en mur uden at komme videre, holder bilen også stille.
  get isStopped() {
    return Math.min(this.speed, this.moving) < 14;
  }

  showPassenger(name, itemKey = null) {
    if (name) this.passengerFace.setFrame(`head_${name}`);
    // Med en ting står de to bobler side om side; ellers står ansigtet alene i midten.
    const dx = itemKey ? -12 : 0;
    this.passengerBubble.setX(dx);
    this.passengerFace.setX(dx);
    this.itemBubble.setVisible(!!itemKey);
    this.passengerItem.setVisible(!!itemKey);
    if (itemKey) {
      this.passengerItem.setFrame(itemKey).setScale(0);
      this.scene.tweens.add({ targets: this.passengerItem, scale: 0.9, duration: 250, ease: 'Back.Out' });
    }
    this.passenger.setVisible(!!name);
  }

  // Hvor tingen i passager-boblen sidder (i verden).
  passengerItemPos() {
    return { x: this.x + 12, y: this.y - 32 };
  }

  // Små streger ud fra fronten, når hun dytter.
  honk() {
    const scene = this.scene;
    for (const off of [-0.5, 0, 0.5]) {
      const a = this.heading + off;
      const line = scene.add.image(this.x + Math.cos(a) * 20, this.y + Math.sin(a) * 20, 'art', 'honk')
        .setRotation(a).setDepth(6000);
      scene.tweens.add({
        targets: line,
        x: line.x + Math.cos(a) * 8,
        y: line.y + Math.sin(a) * 8,
        alpha: 0,
        duration: 300,
        onComplete: () => line.destroy(),
      });
    }
  }

  // Traileren hænger i en krog bag bilen og trækkes efter den, så den svinger pænt i sving.
  setTrailer(on) {
    if (!on || this.trailer) return;
    const s = this.scene;
    const img = s.add.image(this.x, this.y, 'art', 'trailer');
    const shadow = s.add.image(this.x, this.y, 'art', 'trailer_shadow');
    const cargo = s.add.image(0, 0, 'art', 'cargo_fridge').setVisible(false);
    this.trailer = {
      img, shadow, cargo,
      x: this.x - Math.cos(this.heading) * 26,
      y: this.y - Math.sin(this.heading) * 26,
      angle: this.heading,
    };
    this.updateTrailer();
  }

  updateTrailer() {
    const t = this.trailer;
    if (!t) return;
    const hx = this.x - Math.cos(this.heading) * 16;
    const hy = this.y - Math.sin(this.heading) * 16;
    let dx = t.x - hx;
    let dy = t.y - hy;
    const d = Math.hypot(dx, dy) || 1;
    const L = 10;
    t.x = hx + (dx / d) * L;
    t.y = hy + (dy / d) * L;
    t.angle = Math.atan2(hy - t.y, hx - t.x);
    // Dybden følger y ligesom bilen, så det, der er længst nede på skærmen, tegnes øverst.
    t.img.setPosition(t.x, t.y).setRotation(t.angle).setDepth(t.y + 7);
    t.shadow.setPosition(t.x + 2, t.y + 2).setRotation(t.angle).setDepth(Math.min(t.y, this.y));
    // Ladet sidder lidt bag midten, fordi trækstangen er foran.
    t.cargo.setPosition(t.x - Math.cos(t.angle) * 2.7, t.y - Math.sin(t.angle) * 2.7 - 2).setDepth(t.y + 7.5);
  }

  // Hvor en ting skal hen for at komme op på traileren.
  trailerSpot() {
    return this.trailer ? { x: this.trailer.x, y: this.trailer.y } : { x: this.x, y: this.y };
  }

  // Viser en stor ting på traileren (fx 'fridge'), eller tømmer den (null).
  setCargo(name) {
    if (!this.trailer) return;
    const img = this.trailer.cargo;
    if (!name) { img.setVisible(false); return; }
    img.setFrame(`cargo_${name}`).setOrigin(0.5, 0.5).setScale(0.8).setVisible(true);
  }

  setLights(on) {
    if (!on || this.lamps) return;
    this.hasLights = true;
    this.lamps = this.scene.add.image(this.x, this.y, 'art', 'headlamps');
    this.updateFrame();
  }

  setWheels(on) {
    this.hasWheels = on;
    this.refreshTexture();
  }

  setColor(color) {
    this.color = color;
    this.refreshTexture();
  }

  refreshTexture() {
    const wheels = this.hasWheels ? '_wheels' : '';
    this.setFrame(`car_${this.color}${wheels}`);
    this.shadow.setFrame(`car_shadow${wheels}`);
  }
}
