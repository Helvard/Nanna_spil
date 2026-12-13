// Hovedkortet: her går hun mellem zonerne. Hver zone er et hus med et skilt (+, -, ...).
// Går hun ind ad døren til en åben zone, åbner zonens eget kort.
import Player from '../objects/Player.js';
import Sfx from '../systems/sfx.js';
import { T, paintGround, addProp, scatterDecor, hedgeBorder } from '../systems/terrain.js';
import { startMusic, setupKeys, sparkle, goTo, followCamera } from '../systems/kit.js';
import { ZONES, DESTINATIONS_PER_ZONE } from '../data/zones.js';
import {
  loadProgress, saveProgress, resetProgress, isUnlocked, solvedCount,
} from '../systems/progress.js';

const COLS = 40;
const ROWS = 24;
const W = COLS * T;
const H = ROWS * T;
const HOUSE_BOTTOM = 192; // husenes nederste kant (y)
const PATH_Y = 240;       // midt på hovedstien

// Hvor langt døren sidder fra midten af huset (i pixels).
const DOOR_OFFSET = { hut: 0, ruin: -8, bighouse: -8 };
const SIGN_TINT = { plus: 0xc8f0b0, minus: 0xb8dcff, bigplus: 0xffe27a };

export default class OverworldScene extends Phaser.Scene {
  constructor() {
    super('Overworld');
  }

  create() {
    this.leaving = false;
    this.progress = loadProgress();
    this.sfx = new Sfx(this);
    this.sfx.muted = this.sound.mute;
    this.busy = false;
    this.bumpCooldown = 0;

    this.physics.world.setBounds(0, 0, W, H);
    this.blockers = this.physics.add.staticGroup();

    const paths = [[2, 14, 36, 2]];
    ZONES.forEach((z) => paths.push([Math.floor(z.door.x / T) - 1, 12, 2, 2]));
    this.ground = paintGround(this, COLS, ROWS, paths, 'hovedkort');

    this.houses = ZONES.map((z, i) => this.buildHouse(z, i));
    this.buildDecor();

    // Start ved døren hun sidst kom ud af, ellers på stien foran Plus-land.
    const last = this.houses.find((h) => h.zone.id === this.progress.lastDoor);
    const sx = last ? last.zone.door.x : ZONES[0].door.x;
    const sy = last ? HOUSE_BOTTOM + 22 : PATH_Y;
    this.player = new Player(this, sx, sy);
    this.player.facing = 'down';
    this.physics.add.collider(this.player, this.blockers);
    followCamera(this, this.player, W, H);

    setupKeys(this, {
      onAction: () => this.tryDoors(true),
      onParentUnlock: () => this.parentUnlock(),
      onParentReset: () => { resetProgress(); this.scene.restart(); },
    });
    startMusic(this);
    this.cameras.main.fadeIn(500, 0, 0, 0);

    // Er en ny zone lige blevet åbnet, så vis det.
    const fresh = this.houses.find((h) => h.unlocked && !this.progress.revealed.includes(h.zone.id));
    if (fresh) this.time.delayedCall(700, () => this.revealZone(fresh));
  }

  // ---------- huse ----------

  buildHouse(zone, index) {
    const offset = DOOR_OFFSET[zone.building] || 0;
    const cx = zone.door.x - offset;
    const img = this.add.image(cx, HOUSE_BOTTOM, 'village', zone.building).setOrigin(0.5, 1).setDepth(HOUSE_BOTTOM);
    const w = img.width;
    // Huset blokerer, men døren er åben nedadtil.
    this.blockers.add(this.add.zone(cx, HOUSE_BOTTOM - 14, w - 6, 24));

    const unlocked = isUnlocked(this.progress, index);
    const revealed = this.progress.revealed.includes(zone.id);
    const house = {
      zone, index, img, unlocked, top: HOUSE_BOTTOM - img.height,
      door: { x: zone.door.x, y: HOUSE_BOTTOM + 4 },
    };

    // Skilt med regnetegnet ved siden af stien op til døren.
    const sx = zone.door.x + 30;
    const sy = HOUSE_BOTTOM + 20;
    house.sign = this.add.container(sx, sy).setDepth(sy);
    house.sign.add(this.add.image(0, 0, 'sign').setOrigin(0.5, 1).setTint(SIGN_TINT[zone.id] || 0xffffff));
    house.sign.add(this.add.image(0, -15, 'glyphs', zone.op).setOrigin(0.5, 0));
    this.blockers.add(this.add.zone(sx, sy - 2, 6, 4));

    // Stjerner over huset: hvor mange destinationer der er klaret.
    if (zone.built) {
      const n = this.progress.zones[zone.id].complete ? DESTINATIONS_PER_ZONE : solvedCount(this.progress, zone.id);
      for (let i = 0; i < DESTINATIONS_PER_ZONE; i++) {
        const x = cx + (i - (DESTINATIONS_PER_ZONE - 1) / 2) * 10;
        this.add.image(x, house.top - 6, i < n ? 'star' : 'star_empty').setDepth(1500);
      }
    } else {
      // Ikke bygget endnu: brædder for døren.
      const g = this.add.graphics().setDepth(HOUSE_BOTTOM + 1);
      const dx = zone.door.x;
      const dy = HOUSE_BOTTOM - 8;
      g.lineStyle(4, 0x4a2f1b, 1);
      g.lineBetween(dx - 9, dy - 7, dx + 9, dy + 5);
      g.lineBetween(dx - 9, dy + 5, dx + 9, dy - 7);
      g.lineStyle(2, 0xc98a4b, 1);
      g.lineBetween(dx - 8, dy - 6, dx + 8, dy + 4);
      g.lineBetween(dx - 8, dy + 4, dx + 8, dy - 6);
    }

    // Låst: stammer spærrer stien op til huset.
    if (!unlocked || !revealed) {
      house.logs = [-8, 8].map((dx) => this.add.image(zone.door.x + dx, HOUSE_BOTTOM + 30, 'village', 'log')
        .setOrigin(0.5, 1).setDepth(HOUSE_BOTTOM + 30));
      house.gate = this.add.zone(zone.door.x, HOUSE_BOTTOM + 22, 32, 14);
      this.blockers.add(house.gate);
    }
    return house;
  }

  revealZone(house) {
    this.busy = true;
    this.player.frozen = true;
    const cam = this.cameras.main;
    cam.stopFollow();
    cam.pan(house.door.x, HOUSE_BOTTOM, 900, 'Sine.easeInOut');
    this.time.delayedCall(1100, () => {
      this.sfx.gate();
      cam.shake(300, 0.004);
      house.gate.destroy();
      house.gate = null;
      house.logs.forEach((l, i) => {
        this.tweens.add({
          targets: l, y: l.y + 30, x: l.x + (i ? 20 : -20), angle: i ? 90 : -90, alpha: 0,
          duration: 900, delay: i * 200, ease: 'Quad.In', onComplete: () => l.destroy(),
        });
      });
      sparkle(this, house.door.x, HOUSE_BOTTOM + 16, 14);
      this.progress.revealed.push(house.zone.id);
      saveProgress(this.progress);
    });
    this.time.delayedCall(2600, () => {
      cam.pan(this.player.x, this.player.y, 700, 'Sine.easeInOut');
      this.time.delayedCall(750, () => {
        followCamera(this, this.player, W, H);
        this.player.frozen = false;
        this.busy = false;
      });
    });
  }

  // ---------- pynt ----------

  buildDecor() {
    hedgeBorder(this, this.blockers, W, H);
    // Store æbletræer i rækken med husene.
    [[64, 150], [236, 140], [420, 150], [604, 150]].forEach(([x, y]) => {
      addProp(this, this.blockers, 'tree_big', x, y, [40, 10]);
    });
    const keepClear = this.houses.map((h) => [h.img.x - h.img.width / 2 - 8, h.top - 12, h.img.width + 50, h.img.height + 50]);
    keepClear.push([0, 100, W, 60]); // rækken med de store træer
    scatterDecor(this, this.blockers, this.ground, {
      width: W, height: H - 18, count: 34, seed: 'hovedkort-pynt', keepClear,
    });
  }

  // ---------- døre ----------

  doorAt(px, py) {
    return this.houses.find((h) => Math.abs(px - h.door.x) < 12 && py - h.door.y < 12 && py - h.door.y > -8);
  }

  // Når hun står i en dør: gå ind (åben zone) eller få et venligt "ikke endnu".
  tryDoors(pressed = false) {
    if (this.busy || this.leaving) return;
    const house = this.doorAt(this.player.x, this.player.y);
    if (!house) return;
    const walkingIn = this.player.cursors.up.isDown;
    if (!pressed && !walkingIn) return;
    if (house.zone.built && house.unlocked && !house.gate) {
      this.progress.lastDoor = house.zone.id;
      saveProgress(this.progress);
      this.sfx.star();
      this.player.frozen = true;
      goTo(this, 'Zone', { zoneId: house.zone.id });
      return;
    }
    if (this.time.now < this.bumpCooldown) return;
    this.bumpCooldown = this.time.now + 700;
    this.sfx.bump();
    this.tweens.add({ targets: house.sign, angle: { from: -8, to: 8 }, duration: 90, yoyo: true, repeat: 2,
      onComplete: () => house.sign.setAngle(0) });
  }

  parentUnlock() {
    const next = ZONES.find((z) => z.built && !this.progress.zones[z.id].complete);
    if (!next) return;
    this.progress.zones[next.id].complete = true;
    saveProgress(this.progress);
    this.scene.restart();
  }

  update() {
    this.player.update();
    this.tryDoors(false);
  }
}
