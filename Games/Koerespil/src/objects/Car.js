// Bilen hun styrer. Almindelig bilstyring: op = gas, ned = bremse/bak, venstre/højre drejer.
// Rattet drejer gradvist og retter selv op, når tasten slippes, ligesom forhjulene på en rigtig bil.
// Tegningen drejer frit med bilen (se carArt.js og makeCarTexture i BootScene), så den aldrig peger skævt.

const ACCEL = 150;        // px/s² når hun giver gas
const BRAKE = 280;        // px/s² når hun bremser
const FRICTION = 180;     // px/s² når hun slipper (stopper på godt et halvt sekund)
const MAX_ROAD = 115;     // topfart på vejen
const MAX_GRASS = 55;     // topfart på græs
const MAX_OFFROAD = 80;   // topfart på græs og i mudder med terrænhjul
const MAX_REVERSE = 40;
const TURN = 2.8;         // radianer/s ved fuld fart
const WHEEL_IN = 6;       // pr. sekund: så hurtigt rattet drejes helt ud (1/6 s)
const WHEEL_OUT = 10;     // pr. sekund: så hurtigt rattet retter op, når tasten slippes
const HD = 8;             // car_hd er tegnet 8 gange større end pixeltegningen
export const CAR_SCALE = 1 / HD; // bilen vises i sin egen pixelstørrelse (24 x 34)

export default class Car extends Phaser.Physics.Arcade.Sprite {
  constructor(scene, x, y, angle = 0) {
    super(scene, x, y, 'car_hd_blue');
    scene.add.existing(this);
    scene.physics.add.existing(this);
    this.setScale(CAR_SCALE);
    // Rund krop, så den opfører sig ens i alle retninger (radius 10 px i verden).
    // Cirklen er 10 px i verden og ligger midt i tegningen (192 x 272 i teksturen).
    this.body.setCircle(10 * HD, 2 * HD, 7 * HD);
    // Skygge: samme form, mørk og halvgennemsigtig, lidt forskudt mod højre-ned.
    this.shadow = scene.add.image(x, y, 'car_hd_blue').setScale(CAR_SCALE).setTint(0x000000).setAlpha(0.35);
    this.setCollideWorldBounds(true);

    this.heading = angle;   // radianer, 0 = mod højre
    this.speed = 0;
    this.wheel = 0;         // rattets udslag, -1 (venstre) til 1 (højre)
    this.frozen = false;
    this.cursors = scene.input.keyboard.createCursorKeys();

    // Lille boble over bilen med passageren i, så man kan se, hvem der er med.
    // Ved siden af er en boble med det, passageren skal hen efter (is, bog ...).
    this.passengerFace = scene.add.sprite(0, -1, 'char_boy', 0).setScale(0.85);
    this.passengerBubble = scene.add.image(0, 0, 'bubble');
    this.itemBubble = scene.add.image(11, 0, 'bubble');
    this.passengerItem = scene.add.image(11, -2, 'item_ice');
    this.passenger = scene.add.container(x, y, [this.passengerBubble, this.passengerFace, this.itemBubble, this.passengerItem])
      .setVisible(false).setDepth(5000);
    this.hasWheels = false;
    this.color = 'blue';
    this.trailer = null;
    this.updateFrame();
  }

  // `ground` er 'road', 'grass' eller 'mud'.
  update(dt, ground) {
    const { left, right, up, down } = this.cursors;
    let max = MAX_ROAD;
    if (ground !== 'road') max = this.hasWheels ? MAX_OFFROAD : MAX_GRASS;
    // Controllerens joystick styrer blødt: lidt frem er langsom kørsel, helt frem er fuld fart.
    const stick = window.controller.stick;
    const push = up.isDown ? 1 : Phaser.Math.Clamp((-stick.y - 0.15) / 0.5, 0, 1);
    const gas = !this.frozen && push > 0;
    const brake = !this.frozen && !gas && (down.isDown || stick.y > 0.5);
    if (gas) max *= 0.4 + 0.6 * push;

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
      let steer = stick.x;
      if (left.isDown) steer -= 1;
      if (right.isDown) steer += 1;
      steer = Phaser.Math.Clamp(steer, -1, 1);
      // Rattet går gradvist ud mod tasten og retter hurtigt op, når den slippes.
      // Bilen kører så ligeud i den retning, den peger i lige nu.
      const rate = steer === 0 ? WHEEL_OUT : WHEEL_IN;
      const d = steer - this.wheel;
      this.wheel += Math.sign(d) * Math.min(Math.abs(d), rate * dt);
    } else {
      this.wheel = 0;
    }
    // Rattet virker kun, når bilen ruller, og drejer modsat når den bakker.
    const grip = Phaser.Math.Clamp(Math.abs(this.speed) / 35, 0, 1);
    this.heading += this.wheel * TURN * grip * Math.sign(this.speed || 1) * dt;

    this.setVelocity(Math.cos(this.heading) * this.speed, Math.sin(this.heading) * this.speed);
    this.updateFrame();
    this.setDepth(this.y + 8);
    this.updateTrailer();
    // Boblen vipper blidt op og ned.
    const bob = Math.round(Math.sin(this.scene.time.now / 250));
    this.passenger.setPosition(Math.round(this.x), Math.round(this.y - 26) + bob);
  }

  updateFrame() {
    // Tegningen peger opad, så den drejes en kvart omgang ekstra.
    this.setRotation(this.heading + Math.PI / 2);
    this.shadow.setPosition(this.x + 2, this.y + 2).setRotation(this.rotation).setDepth(this.depth - 1);
    if (this.lamps) this.lamps.setPosition(this.x, this.y).setRotation(this.rotation).setDepth(this.y + 8.5);
  }

  // Kaldt når bilen rammer et hus eller et træ: blødt stop, ingen skade.
  bump() {
    this.speed *= 0.5;
  }

  get isStopped() {
    return Math.abs(this.speed) < 14;
  }

  showPassenger(name, itemKey = null) {
    if (name) this.passengerFace.setTexture(`char_${name}`, 0);
    // Med en ting står de to bobler side om side; ellers står ansigtet alene i midten.
    const dx = itemKey ? -11 : 0;
    this.passengerBubble.setX(dx);
    this.passengerFace.setX(dx);
    this.itemBubble.setVisible(!!itemKey);
    this.passengerItem.setVisible(!!itemKey);
    if (itemKey) {
      this.passengerItem.setTexture(itemKey).setScale(0);
      this.scene.tweens.add({ targets: this.passengerItem, scale: 1, duration: 250, ease: 'Back.Out' });
    }
    this.passenger.setVisible(!!name);
  }

  // Hvor tingen i passager-boblen sidder (i verden).
  passengerItemPos() {
    return { x: this.x + 11, y: this.y - 28 };
  }

  // Små streger ud fra fronten, når hun dytter.
  honk() {
    const scene = this.scene;
    for (const off of [-0.5, 0, 0.5]) {
      const a = this.heading + off;
      const line = scene.add.rectangle(this.x + Math.cos(a) * 14, this.y + Math.sin(a) * 14, 5, 2, 0xffffff)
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
    const img = s.add.image(this.x, this.y, 'trailer_hd').setScale(1.4 / HD);
    const shadow = s.add.image(this.x, this.y, 'trailer_hd').setScale(1.4 / HD).setTint(0x000000).setAlpha(0.35);
    const cargo = s.add.image(0, 0, 'cargo_fridge').setVisible(false);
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
    const rot = t.angle + Math.PI / 2;
    // Dybden følger y ligesom bilen, så det, der er længst nede på skærmen, tegnes øverst.
    t.img.setPosition(t.x, t.y).setRotation(rot).setDepth(t.y + 7);
    t.shadow.setPosition(t.x + 2, t.y + 2).setRotation(rot).setDepth(Math.min(t.y, this.y));
    t.cargo.setPosition(Math.round(t.x), Math.round(t.y)).setDepth(t.y + 7.5);
  }

  // Hvor en ting skal hen for at komme op på traileren.
  trailerSpot() {
    return this.trailer ? { x: this.trailer.x, y: this.trailer.y } : { x: this.x, y: this.y };
  }

  // Viser en stor ting på traileren (`c` = { key, frame }), eller tømmer den (null).
  setCargo(c) {
    if (!this.trailer) return;
    const img = this.trailer.cargo;
    if (!c) { img.setVisible(false); return; }
    img.setTexture(c.key, c.frame).setOrigin(0.5, 0.5).setScale(0.6).setVisible(true);
  }

  setLights(on) {
    if (!on || this.lamps) return;
    this.hasLights = true;
    this.lamps = this.scene.add.image(this.x, this.y, 'headlamps_hd').setScale(CAR_SCALE);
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
    const key = `car_hd${this.hasWheels ? '_wheels' : ''}_${this.color}`;
    this.setTexture(key);
    this.shadow.setTexture(key);
  }
}
