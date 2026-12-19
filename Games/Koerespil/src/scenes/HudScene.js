// Det, der ligger fast på skærmen: hjerter øverst til venstre og opgaveskærmen øverst til højre.
// Ingen tekst: opgaven vises som "vennen -> pil -> stedet".

import { HOUSES } from '../systems/town.js';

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
    this.face = this.add.image(-48, 4, 'ninja', 0).setScale(2.5);
    this.panelArrow = this.add.image(-6, 2, 'arrow').setScale(1.5);
    this.place = this.add.image(46, 4, 'houses', 'shop_blue').setScale(0.75);
    this.check = this.add.image(46, -16, 'heart', 4).setVisible(false);
    this.panel.add([bg, this.face, this.panelArrow, this.place, this.check]);
    this.panel.setVisible(false);

    // Mellemrumstast under skærmen, når en ny opgave venter.
    this.keyHint = this.add.image(this.panel.x, this.panel.y + PANEL_H / 2 + 16, 'key_space').setVisible(false);
    this.tweens.add({ targets: this.keyHint, scale: 1.15, duration: 400, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    const town = this.scene.get('Town');
    town.events.on('task-offer', this.onOffer, this);
    town.events.on('task-accepted', this.onAccepted, this);
    town.events.on('task-picked-up', this.onPickedUp, this);
    town.events.on('task-done', this.onDone, this);
  }

  onOffer(task) {
    this.place.setTexture('houses', HOUSES[task.to].key);
    this.face.setAlpha(1);
    this.check.setVisible(false);
    this.panel.setVisible(true).setScale(0);
    this.tweens.add({ targets: this.panel, scale: 1, duration: 350, ease: 'Back.Out' });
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
    this.hearts = hearts;
    this.heartText.setText(String(hearts));
    this.tweens.add({ targets: [this.heartIcon], scale: 3, duration: 160, yoyo: true, ease: 'Quad.Out' });
    this.check.setVisible(true);
    this.time.delayedCall(1400, () => {
      this.tweens.add({ targets: this.panel, scale: 0, duration: 250, ease: 'Back.In', onComplete: () => this.panel.setVisible(false) });
    });
  }
}
