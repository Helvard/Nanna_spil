import Player from '../objects/Player.js';
import Sfx from '../systems/sfx.js';
import { paintGround, T } from '../systems/ground.js';
import { WORLD } from '../systems/world.js';
import { sparkle, bindCommonKeys, startMusic } from '../systems/fx.js';
import {
  loadProgress, saveProgress, resetProgress, isZoneDone, isZoneUnlocked, ZONES, DESTINATIONS_PER_ZONE,
} from '../systems/progress.js';

// Hovedkortet: stier mellem zonernes indgange. Låste zoner har stammer og en hængelås.

const COLS = 40;
const ROWS = 22;

// Hvor zonernes huse står (bunden af huset), og hvor døren er.
const ENTRANCES = {
  plus: { frame: 'house', x: 128, y: 136, doorDx: -10 },
  minus: { frame: 'hut', x: 512, y: 136, doorDx: 0 },
  blandet: { frame: 'clayhut', x: 320, y: 104, doorDx: 0 },
  storplus: { frame: 'ruin', x: 320, y: 312, doorDx: 0 },
  // Stave-land
  bogstav: { frame: 'house', x: 128, y: 136, doorDx: -10 },
  forlyd: { frame: 'clayhut', x: 512, y: 136, doorDx: 0 },
  ord: { frame: 'ruin', x: 320, y: 312, doorDx: 0 },
};

// Hovedkortets jord og stier for hver verden.
const MAPS = {
  regne: {
    ground: 'grass',
    paths: [
      [6, 9, 30, 2], // hovedvej øst-vest
      [6, 8, 3, 3], // op til Plus-land
      [30, 8, 3, 3], // op til Minus-land
      [19, 9, 2, 10], // ned mod Store Plus-land
      [19, 6, 2, 4], // op til Blandet land
    ],
  },
  stave: {
    ground: 'forest',
    paths: [
      [6, 9, 30, 2],
      [6, 8, 3, 3], // op til Bogstav-land
      [30, 8, 3, 3], // op til Første-bogstav-land
      [19, 9, 2, 10], // ned mod Ord-land
    ],
  },
};

export default class OverworldScene extends Phaser.Scene {
  constructor() {
    super('Overworld');
  }

  init(data) {
    this.from = data && data.from;
  }

  create() {
    this.progress = loadProgress();
    this.sfx = new Sfx(this);
    this.entering = false;
    window.gemteSpil?.vis(true);

    const W = COLS * T;
    const H = ROWS * T;
    this.physics.world.setBounds(0, 0, W, H);
    this.blockers = this.physics.add.staticGroup();

    const map = MAPS[WORLD];
    paintGround(this, COLS, ROWS, { seed: WORLD === 'regne' ? 'hovedkort' : 'hovedkort-stave', paths: map.paths, ground: map.ground });
    this.buildScenery();

    this.doors = [];
    for (const z of ZONES) this.buildEntrance(z);

    const startDoor = this.doors.find((d) => d.zoneId === this.from) || this.doors[0];
    this.player = new Player(this, startDoor.x, startDoor.y + 22);
    this.player.facing = 'down';
    this.physics.add.collider(this.player, this.blockers);

    const cam = this.cameras.main;
    cam.setBounds(0, 0, W, H);
    cam.startFollow(this.player, true, 0.15, 0.15);
    cam.setRoundPixels(true);

    this.buildHud();
    bindCommonKeys(this, {
      onReset: () => { resetProgress(); this.scene.restart(); },
      onUnlock: () => this.parentUnlockNext(),
    });
    this.input.keyboard.on('keydown-SPACE', () => this.tryEnter());
    this.input.keyboard.on('keydown-ENTER', () => this.tryEnter());
    startMusic(this);

    // Kommer hun tilbage fra en zone, hun lige har klaret, åbner den næste med en lille fest.
    this.celebrateNewUnlocks();
    cam.fadeIn(500, 0, 0, 0);
  }

  buildScenery() {
    const rng = new Phaser.Math.RandomDataGenerator(['hovedkort-pynt']);
    // Træer langs kanten
    for (let x = 16; x < COLS * T; x += 40) {
      this.addTree(x + rng.between(-6, 6), 40 + rng.between(0, 10));
      this.addTree(x + 20 + rng.between(-6, 6), ROWS * T - 4);
    }
    for (let y = 80; y < ROWS * T - 40; y += 48) {
      this.addTree(12, y);
      this.addTree(COLS * T - 12, y + 20);
    }
    // Buske og blomster spredt ud
    const spots = [[200, 120], [260, 200], [420, 120], [440, 220], [120, 240], [560, 240], [600, 200],
      [80, 300], [200, 290], [470, 300], [560, 320], [380, 80]];
    spots.forEach(([x, y], i) => {
      this.add.image(x, y, 'village', i % 2 ? 'bush' : 'bush2').setOrigin(0.5, 1).setDepth(y);
      this.blockers.add(this.add.zone(x, y - 4, 12, 8));
    });
    [[240, 170], [360, 200], [150, 200], [500, 180], [280, 260], [400, 280]].forEach(([x, y]) => {
      this.add.image(x, y, 'village', 'flower').setOrigin(0.5, 1).setDepth(-60);
    });
  }

  addTree(x, y) {
    this.add.image(x, y, 'village', 'tree_small').setOrigin(0.5, 1).setDepth(y);
    this.blockers.add(this.add.zone(x, y - 4, 16, 8));
  }

  buildEntrance(zone) {
    const e = ENTRANCES[zone.id];
    const house = this.add.image(e.x, e.y, 'village', e.frame).setOrigin(0.5, 1).setDepth(e.y);
    const w = house.width;
    // Huset blokerer, men døren er fri
    this.blockers.add(this.add.zone(e.x, e.y - 14, w - 8, 24));
    const door = { zoneId: zone.id, x: e.x + e.doorDx, y: e.y, house };

    const unlocked = isZoneUnlocked(this.progress, zone.id);
    door.open = unlocked && zone.built;
    // Netop låst op: vis stammerne, så de kan rulle væk i celebrateNewUnlocks
    const zi = ZONES.findIndex((z) => z.id === zone.id);
    const prev = ZONES[zi - 1];
    door.reveal = door.open && prev && this.from === prev.id
      && isZoneDone(this.progress, prev.id) && !this.progress.zones[prev.id].unlockShown;
    if (door.reveal) {
      door.logs = [-9, 9].map((dx) => this.add.image(door.x + dx, e.y + 10, 'village', 'log')
        .setOrigin(0.5, 1).setDepth(e.y + 10).setAngle(dx > 0 ? 8 : -8));
    }
    if (!door.open) {
      // stammer foran døren + et skilt: hængelås (låst) eller hammer (kommer snart)
      door.logs = [-9, 9].map((dx) => this.add.image(door.x + dx, e.y + 10, 'village', 'log')
        .setOrigin(0.5, 1).setDepth(e.y + 10).setAngle(dx > 0 ? 8 : -8));
      door.icon = this.add.image(door.x, e.y - 8, unlocked ? 'hammer' : 'padlock').setDepth(e.y + 20);
      this.tweens.add({ targets: door.icon, y: door.icon.y - 3, duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
      door.blocker = this.add.zone(door.x, e.y + 4, 30, 12);
      this.blockers.add(door.blocker);
    }

    // Klarede zoner får et flag ved huset
    if (isZoneDone(this.progress, zone.id)) {
      this.add.image(e.x + w / 2 - 4, e.y, 'flag').setOrigin(0.15, 1).setDepth(e.y + 1);
    }
    this.doors.push(door);
  }

  // Hvilken dør står hun ved?
  doorAt(p) {
    return this.doors.find((d) => Math.abs(p.x - d.x) < 14 && p.y > d.y - 4 && p.y < d.y + 20);
  }

  tryEnter() {
    if (this.entering) return;
    const d = this.doorAt(this.player);
    if (!d) return;
    if (!d.open) {
      this.sfx.bump();
      this.tweens.add({ targets: d.icon, scale: 1.6, duration: 120, yoyo: true });
      return;
    }
    this.entering = true;
    window.gemteSpil?.vis(false);
    this.player.frozen = true;
    this.sfx.star();
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(450, () => this.scene.start('Zone', { zoneId: d.zoneId }));
  }

  celebrateNewUnlocks() {
    if (!this.from) return;
    const zone = this.progress.zones[this.from];
    if (!isZoneDone(this.progress, this.from) || zone.unlockShown) return;
    zone.unlockShown = true;
    saveProgress(this.progress);
    const i = ZONES.findIndex((z) => z.id === this.from);
    const next = this.doors[i + 1];
    if (!next) return;
    this.time.delayedCall(800, () => {
      this.sfx.gate();
      sparkle(this, next.x, next.y - 20, 14);
      if (next.reveal && next.logs) {
        next.logs.forEach((log, k) => this.tweens.add({
          targets: log, x: log.x + (k ? 40 : -40), y: log.y + 18, angle: k ? 360 : -360, alpha: 0,
          duration: 900, ease: 'Quad.In', onComplete: () => log.destroy(),
        }));
      }
      if (next.icon) this.tweens.add({ targets: next.icon, scale: 2, duration: 300, yoyo: true, repeat: 2 });
    });
  }

  parentUnlockNext() {
    // Klarer alle destinationer i den første ikke-klarede zone.
    const z = ZONES.find((zz) => zz.built && !isZoneDone(this.progress, zz.id));
    if (!z) return;
    this.progress.zones[z.id].cleared = Array(DESTINATIONS_PER_ZONE).fill(true);
    saveProgress(this.progress);
    this.scene.restart({ from: z.id });
  }

  buildHud() {
    // Ét flag pr. zone, der er klaret
    ZONES.forEach((z, i) => {
      const done = isZoneDone(this.progress, z.id);
      const f = this.add.image(this.scale.width - 14 - (ZONES.length - 1 - i) * 20, 20, 'flag')
        .setScrollFactor(0).setDepth(3000).setScale(2);
      if (!done) f.setTint(0x555555).setAlpha(0.45);
    });
  }

  update() {
    this.player.update();
    const d = this.doorAt(this.player);
    this.player.showHint(!!(d && d.open));
    // Går hun op mod en åben dør, går hun bare ind.
    if (d && d.open && this.player.pushingUp) this.tryEnter();
  }
}
