// Det, der ligger fast på skærmen: hjerter øverst til venstre og opgaveskærmen øverst til højre.
// Ingen tekst: opgaven vises som "vennen -> pil -> stedet".

import { setupCamera, watchSpeed, VIEW_W, VIEW_H, K } from '../systems/view.js';
import { isIPad, startTouch } from '../systems/touch.js';

const MAX_PRICE = 6;
const FULL = 2; // tegningerne er lavet til byens 2x zoom, så her på skærmen er 2 deres rigtige størrelse
const KEY = 1.2;

// Hjælpen viser controllerens knap, når den har været i brug, en finger på iPad og ellers tasten.
const hint = (ctrl, touch, key) => (window.controller.known ? ctrl : isIPad ? touch : key);
const OK_KEY = () => hint('ctrl_button', 'touch_tap', 'key_space');

export default class HudScene extends Phaser.Scene {
  constructor() {
    super('Hud');
  }

  init(data) {
    this.hearts = data.hearts || 0;
  }

  create() {
    setupCamera(this, 1, true);
    watchSpeed(this);
    const w = VIEW_W;
    const img = (x, y, frame, scale = FULL) => this.add.image(x, y, 'art', frame).setScale(scale);

    // Hjerte-tæller.
    img(54, 26, 'panel_hearts');
    this.heartIcon = img(33, 26, 'heart');
    this.heartText = this.add.text(68, 26, String(this.hearts), {
      fontFamily: '"Arial Rounded MT Bold","Nunito","Baloo 2","DejaVu Sans",Arial,sans-serif',
      fontStyle: 'bold',
      fontSize: '21px',
      color: '#4a3428',
      resolution: K,
    }).setOrigin(0.5);

    // Opgaveskærmen.
    this.panel = this.add.container(w - 84, 38);
    this.faceTile = img(-46, 0, 'tile_item');
    this.face = img(-46, 0, 'face_boy');
    this.place = img(46, 0, 'garage');
    this.check = img(63, -18, 'heart', 1.6).setVisible(false);
    this.panel.add([img(0, 0, 'panel_task'), this.faceTile, this.face, img(-1, 0, 'arrow', 1.45), this.place, this.check]);

    // Garage-skærmen: hjulet og prisen i hjerter (tomme hjerter = dem, hun mangler).
    // Nederst på skærmen, så garagen og bilen kan ses ovenover.
    const shopY = VIEW_H - 88;
    this.shop = this.add.container(w / 2, shopY);
    this.shopIcon = img(0, -14, 'wheel_icon');
    this.shopSpin = this.tweens.add({ targets: this.shopIcon, angle: 360, duration: 2000, repeat: -1 });
    this.priceHearts = [];
    for (let i = 0; i < MAX_PRICE; i++) this.priceHearts.push(img(0, 26, 'heart', 1.5));
    this.shop.add([img(0, 0, 'panel_shop'), this.shopIcon, ...this.priceHearts]);
    this.shop.setVisible(false);
    this.shopKey = img(w / 2, shopY + 62, OK_KEY(), KEY).setVisible(false);
    this.panel.setVisible(false);

    // Mellemrumstast under skærmen, når en ny opgave venter.
    this.keyHint = img(this.panel.x, 84, OK_KEY(), KEY).setVisible(false);
    this.tweens.add({ targets: [this.shopKey, this.keyHint], scale: KEY * 1.15, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Første gang: piletasterne (eller joystick/finger) vises og vipper, indtil hun giver gas.
    this.arrowsHint = img(w / 2, VIEW_H - 50, hint('ctrl_stick', 'touch_drag', 'key_arrows')).setVisible(false);
    this.tweens.add({ targets: this.arrowsHint, y: '-=4', duration: 450, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    const town = this.scene.get('Town');
    town.events.on('show-arrows-hint', (on) => this.arrowsHint.setVisible(on), this);
    town.events.on('task-offer', this.onOffer, this);
    town.events.on('task-accepted', this.onAccepted, this);
    town.events.on('task-picked-up', this.onPickedUp, this);
    town.events.on('task-done', this.onDone, this);
    town.events.on('task-garage', this.onGarageTask, this);
    town.events.on('garage-open', this.onGarageOpen, this);
    town.events.on('garage-close', this.onGarageClose, this);
    town.events.on('garage-too-poor', this.onTooPoor, this);
    town.events.on('upgrade-bought', this.onUpgradeBought, this);

    startTouch({ tap: (x, y) => this.tap(town, x, y), honk: () => town.honk() });
  }

  // iPad: et tryk på opgaven tager den, og et tryk på det, garagen sælger, køber det. Felterne er lidt større
  // end billederne, så de er lette at ramme. Svarer false, når der ikke er noget at trykke på.
  tap(town, clientX, clientY) {
    const r = this.game.canvas.getBoundingClientRect();
    const x = ((clientX - r.left) / r.width) * VIEW_W;
    const y = ((clientY - r.top) / r.height) * VIEW_H;
    if (this.keyHint.visible && x > VIEW_W - 180 && y < 116) { town.pressTask(); return true; }
    if (this.shop.visible && Math.abs(x - this.shop.x) < 110 && y > this.shop.y - 60) { town.pressShop(); return true; }
    return false;
  }

  setHearts(hearts) {
    this.hearts = hearts;
    this.heartText.setText(String(hearts));
  }

  showPanel() {
    this.check.setVisible(false);
    this.panel.setVisible(true).setScale(0);
    this.tweens.add({ targets: this.panel, scale: 1, duration: 350, ease: 'Back.Out' });
  }

  // Viser en tegning midt i en firkant af en given størrelse.
  fit(img, frame, size, max = FULL) {
    img.setFrame(frame).setOrigin(0.5).setAngle(0).setScale(Math.min(max, size / img.width, size / img.height));
  }

  // Næste opgave kræver en opgradering: skærmen viser den -> garage.
  onGarageTask({ icon }) {
    this.panelMode = 'garage';
    this.faceTile.setVisible(true);
    this.face.setAlpha(1);
    this.fit(this.face, icon, 38);
    this.fit(this.place, 'garage', 48);
    this.showPanel();
    this.keyHint.setVisible(false);
  }

  onGarageOpen({ hearts, price, icon }) {
    this.fit(this.shopIcon, icon, 50, 3);
    // Kun hjulet drejer rundt.
    if (icon === 'wheel_icon') this.shopSpin.resume(); else this.shopSpin.pause();
    this.priceHearts.forEach((h, i) => {
      h.setVisible(i < price).setX((i - (price - 1) / 2) * 25).setScale(1.5).setAlpha(1)
        .setFrame(i < hearts ? 'heart' : 'heart_empty');
    });
    this.shop.setVisible(true).setScale(0);
    this.tweens.add({ targets: this.shop, scale: 1, duration: 300, ease: 'Back.Out' });
    this.shopKey.setVisible(hearts >= price);
  }

  onGarageClose() {
    this.shopKey.setVisible(false);
    this.tweens.add({ targets: this.shop, scale: 0, duration: 200, ease: 'Back.In', onComplete: () => this.shop.setVisible(false) });
  }

  onTooPoor() {
    this.tweens.add({ targets: this.shop, x: '+=6', duration: 50, yoyo: true, repeat: 3 });
  }

  onUpgradeBought(hearts) {
    // Hjerterne i prisen flyver op til tælleren, og tælleren går ned.
    const shown = this.priceHearts.filter((h) => h.visible);
    shown.forEach((h, i) => {
      const m = h.getWorldTransformMatrix();
      const fly = this.add.image(m.tx, m.ty, 'art', 'heart').setScale(1.5);
      h.setAlpha(0);
      this.tweens.add({ targets: fly, x: 33, y: 26, scale: 1, duration: 450, delay: i * 120, ease: 'Quad.In', onComplete: () => fly.destroy() });
    });
    this.time.delayedCall(450 + shown.length * 120, () => this.setHearts(hearts));
    this.shopKey.setVisible(false);
    this.tweens.add({ targets: this.shopIcon, scale: this.shopIcon.scale * 1.6, duration: 250, yoyo: true });
    this.time.delayedCall(1300, () => this.onGarageClose());
    // Opgaveskærmen lukkes kun, hvis den viste vej til garagen; en igangværende opgave bliver stående.
    if (this.panelMode === 'garage') {
      this.tweens.add({ targets: this.panel, scale: 0, duration: 250, ease: 'Back.In', onComplete: () => this.panel.setVisible(false) });
    }
  }

  onOffer(task) {
    this.panelMode = 'task';
    // Målet vises som skiltet på bygningen (tingen dér, eller ansigtet på den, der bor dér).
    this.fit(this.place, `sign_${task.to}`, 46);
    if (task.cargo) {
      this.fit(this.face, `cargo_${task.cargo}`, 38);
    } else {
      this.fit(this.face, `face_${task.who}`, 50);
    }
    this.face.setAlpha(1);
    this.faceTile.setVisible(!!task.cargo);
    this.showPanel();
    this.keyHint.setVisible(true);
  }

  onAccepted() {
    this.keyHint.setVisible(false);
    this.tweens.add({ targets: this.panel, scale: 0.85, duration: 150, yoyo: true });
  }

  onPickedUp() {
    // Vennen sidder i bilen: ansigtet dæmpes, og målet hopper lidt.
    this.face.setAlpha(0.5);
    this.tweens.add({ targets: this.place, y: '-=4', duration: 150, yoyo: true, repeat: 2 });
  }

  onDone(hearts) {
    this.setHearts(hearts);
    this.tweens.add({ targets: [this.heartIcon], scale: 3, duration: 160, yoyo: true, ease: 'Quad.Out' });
    this.check.setVisible(true);
    this.time.delayedCall(1400, () => {
      this.tweens.add({ targets: this.panel, scale: 0, duration: 250, ease: 'Back.In', onComplete: () => this.panel.setVisible(false) });
    });
  }
}
