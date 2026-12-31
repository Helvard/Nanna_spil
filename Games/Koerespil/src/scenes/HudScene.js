// Det, der ligger fast på skærmen: hjerter øverst til venstre og opgaveskærmen øverst til højre.
// Ingen tekst: opgaven vises som "vennen -> pil -> stedet".

import { PLACES } from '../systems/town.js';
import { CARGO } from './TownScene.js';

const MAX_PRICE = 6;

// Hjælpen viser controllerens knap, når den har været i brug, og ellers tasten.
const OK_KEY = () => (window.controller.known ? 'ctrl_button' : 'key_space');

const PANEL_W = 150;
const PANEL_H = 58;

export default class HudScene extends Phaser.Scene {
  constructor() {
    super('Hud');
  }

  init(data) {
    this.hearts = data.hearts || 0;
  }

  create() {
    const w = this.scale.width;

    // Hjerte-tæller.
    this.heartIcon = this.add.image(22, 22, 'heart', 4).setScale(2);
    this.heartText = this.add.text(42, 22, String(this.hearts), {
      fontFamily: 'Arial Black, Arial, sans-serif',
      fontSize: '22px',
      color: '#ffffff',
      stroke: '#5a2020',
      strokeThickness: 5,
    }).setOrigin(0, 0.5);

    // Opgaveskærmen.
    this.panel = this.add.container(w - PANEL_W / 2 - 10, PANEL_H / 2 + 10);
    const bg = this.add.graphics();
    bg.fillStyle(0x283048, 0.92);
    bg.fillRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 10);
    bg.lineStyle(3, 0xffffff, 1);
    bg.strokeRoundedRect(-PANEL_W / 2, -PANEL_H / 2, PANEL_W, PANEL_H, 10);
    this.face = this.add.image(-48, 2, 'face_boy').setScale(1.1);
    this.panelArrow = this.add.image(-6, 2, 'arrow').setScale(1.5);
    this.place = this.add.image(46, 4, 'houses', 'shop_blue').setScale(0.75);
    this.check = this.add.image(46, -16, 'heart', 4).setVisible(false);
    this.panel.add([bg, this.face, this.panelArrow, this.place, this.check]);

    // Garage-skærmen: hjulet og prisen i hjerter (grå hjerter = dem, hun mangler).
    // Nederst på skærmen, så garagen og bilen kan ses ovenover.
    const shopY = this.scale.height - 84;
    this.shop = this.add.container(w / 2, shopY);
    const sbg = this.add.graphics();
    sbg.fillStyle(0x283048, 0.92);
    sbg.fillRoundedRect(-90, -40, 180, 80, 10);
    sbg.lineStyle(3, 0xffffff, 1);
    sbg.strokeRoundedRect(-90, -40, 180, 80, 10);
    this.shopIcon = this.add.image(0, -12, 'wheel_icon').setScale(1.5);
    this.shopSpin = this.tweens.add({ targets: this.shopIcon, angle: 360, duration: 2000, repeat: -1 });
    this.priceHearts = [];
    for (let i = 0; i < MAX_PRICE; i++) this.priceHearts.push(this.add.image(0, 24, 'heart', 4).setScale(1.4));
    this.shop.add([sbg, this.shopIcon, ...this.priceHearts]);
    this.shop.setVisible(false);
    this.shopKey = this.add.image(w / 2, shopY + 40 + 14, OK_KEY()).setVisible(false);
    this.tweens.add({ targets: this.shopKey, scale: 1.15, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.panel.setVisible(false);

    // Mellemrumstast under skærmen, når en ny opgave venter.
    this.keyHint = this.add.image(this.panel.x, this.panel.y + PANEL_H / 2 + 16, OK_KEY()).setVisible(false);
    this.tweens.add({ targets: this.keyHint, scale: 1.15, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Første gang: piletasterne vises og vipper, indtil hun giver gas.
    this.arrowsHint = this.add.image(w / 2, this.scale.height - 50, window.controller.known ? 'ctrl_stick' : 'key_arrows').setScale(1.5).setVisible(false);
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

  // Lægger et billede i en firkant af en given størrelse.
  fit(img, size, max = 2) {
    img.setScale(Math.min(max, size / img.width, size / img.height));
  }

  // Næste opgave kræver en opgradering: skærmen viser den -> garage.
  onGarageTask({ icon }) {
    this.panelMode = 'garage';
    this.face.setTexture(icon).setAlpha(1);
    this.fit(this.face, 40);
    this.place.setTexture('houses', PLACES.garage.key).setScale(0.6);
    this.showPanel();
    this.keyHint.setVisible(false);
  }

  onGarageOpen({ hearts, price, icon, frame }) {
    this.shopIcon.setTexture(icon, frame).setAngle(0);
    this.fit(this.shopIcon, 44, 3);
    // Kun hjulet drejer rundt.
    if (icon === 'wheel_icon') this.shopSpin.resume(); else this.shopSpin.pause();
    this.priceHearts.forEach((h, i) => {
      h.setVisible(i < price).setX((i - (price - 1) / 2) * 25).setScale(1.4);
      if (i < hearts) h.clearTint().setAlpha(1); else h.setTint(0x555555).setAlpha(0.6);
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
      const fly = this.add.image(m.tx, m.ty, 'heart', 4).setScale(1.4);
      h.setAlpha(0);
      this.tweens.add({ targets: fly, x: 22, y: 22, scale: 1, duration: 450, delay: i * 120, ease: 'Quad.In', onComplete: () => fly.destroy() });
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
    this.place.setTexture(`sign_${task.to}`).setScale(1.2);
    if (task.cargo) {
      const c = CARGO[task.cargo];
      this.face.setTexture(c.key, c.frame).setAlpha(1);
      this.fit(this.face, 36, 2.5);
    } else {
      this.face.setTexture(`face_${task.who}`).setScale(1.1).setAlpha(1);
    }
    this.showPanel();
    this.keyHint.setVisible(true);
    this.panelArrow.setTint(0xffffff);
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
