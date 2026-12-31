import Player from '../objects/Player.js';
import FeedActivity from '../activities/FeedActivity.js';
import BridgeActivity from '../activities/BridgeActivity.js';
import StonesActivity from '../activities/StonesActivity.js';
import WordActivity from '../activities/WordActivity.js';
import Sfx from '../systems/sfx.js';
import { paintGround, T } from '../systems/ground.js';
import { sparkle, bindCommonKeys, startMusic } from '../systems/fx.js';
import {
  loadProgress, saveProgress, resetProgress, clearDestination, isZoneDone, DESTINATIONS_PER_ZONE,
} from '../systems/progress.js';
import plusZone from '../zones/plus.js';
import minusZone from '../zones/minus.js';
import storplusZone from '../zones/storplus.js';
import blandetZone from '../zones/blandet.js';
import bogstavZone from '../zones/bogstav.js';
import forlydZone from '../zones/forlyd.js';
import ordZone from '../zones/ord.js';

const ZONE_CONFIGS = {
  plus: plusZone, minus: minusZone, storplus: storplusZone, blandet: blandetZone,
  bogstav: bogstavZone, forlyd: forlydZone, ord: ordZone,
};
const ACTIVITY_TYPES = { feed: FeedActivity, bridge: BridgeActivity, stones: StonesActivity, word: WordActivity };
const ZOOM = 1.5; // zonekortet vises lidt tættere på end hovedkortet, som vises helt

// Zonekortet: 5 destinationer, hun kan gå frit imellem. Kameraet følger hende.

export default class ZoneScene extends Phaser.Scene {
  constructor() {
    super('Zone');
  }

  init(data) {
    this.zoneId = (data && data.zoneId) || 'plus';
  }

  create() {
    const cfg = ZONE_CONFIGS[this.zoneId];
    this.cfg = cfg;
    this.progress = loadProgress();
    this.sfx = new Sfx(this);
    this.leaving = false;

    const W = cfg.cols * T;
    const H = cfg.rows * T;
    this.physics.world.setBounds(0, 0, W, H);
    this.blockers = this.physics.add.staticGroup();

    paintGround(this, cfg.cols, cfg.rows, {
      paths: cfg.paths,
      water: cfg.rivers,
      seed: cfg.seed,
      ground: cfg.ground,
    });
    this.buildRiverBlockers();
    this.buildDecorations();

    const cleared = this.progress.zones[this.zoneId].cleared;
    this.activities = cfg.destinations.map((d, index) => {
      const Type = ACTIVITY_TYPES[d.type];
      return new Type(this, {
        tint: cfg.animalTint, ...d, op: cfg.op, max: cfg.max, index, cleared: cleared[index],
      }, this.blockers);
    });

    this.buildTreasure();

    this.player = new Player(this, cfg.start[0], cfg.start[1]);
    this.physics.add.collider(this.player, this.blockers);
    if (isZoneDone(this.progress, this.zoneId)) this.showExitDoor(false);

    this.exitZone = this.add.zone(cfg.exit.x + cfg.exit.w / 2, cfg.exit.y + cfg.exit.h / 2, cfg.exit.w, cfg.exit.h);
    this.physics.add.existing(this.exitZone, true);
    this.physics.add.overlap(this.player, this.exitZone, () => this.leave());

    const cam = this.cameras.main;
    cam.setBounds(0, 0, W, H);
    cam.setZoom(ZOOM);
    cam.startFollow(this.player, true, 0.15, 0.15);
    cam.setRoundPixels(true);

    this.buildHud();
    this.input.keyboard.on('keydown-SPACE', () => this.interact());
    this.input.keyboard.on('keydown-ENTER', () => this.interact());
    // Tilbage til hovedkortet (knap 2 på controlleren).
    this.input.keyboard.on('keydown-ESC', (e) => { e.preventDefault(); this.leave(); });
    bindCommonKeys(this, {
      onReset: () => { resetProgress(); this.scene.start('Overworld'); },
      onUnlock: () => this.parentClearAll(),
    });
    startMusic(this);

    this.lastMoveAt = this.time.now;
    cam.fadeIn(500, 0, 0, 0);
  }

  // Floderne blokerer, undtagen hvor broerne skal ligge (de har deres egen væg).
  buildRiverBlockers() {
    const gaps = this.cfg.destinations.filter((d) => d.type === 'bridge').map((d) => d.gap);
    for (const [c, r, w, h] of this.cfg.rivers) {
      const x = c * T;
      const width = w * T;
      // del floden op i stykker over og under hvert hul
      const cuts = gaps.filter((g) => g.x >= x && g.x < x + width).sort((a, b) => a.y - b.y);
      let y = r * T;
      const end = (r + h) * T;
      for (const g of cuts) {
        if (g.y > y) this.addBlock(x, y, width, g.y - y);
        y = g.y + g.h;
      }
      if (end > y) this.addBlock(x, y, width, end - y);
    }
  }

  addBlock(x, y, w, h) {
    this.blockers.add(this.add.zone(x + w / 2, y + h / 2, w, h));
  }

  buildDecorations() {
    const { bushes, smallTrees, flowers } = this.cfg.decorations;
    bushes.forEach(([x, y], i) => {
      this.add.image(x, y, 'village', i % 2 ? 'bush' : 'bush2').setOrigin(0.5, 1).setDepth(y);
      this.addBlock(x - 6, y - 8, 12, 8);
    });
    smallTrees.forEach(([x, y]) => {
      this.add.image(x, y, 'village', 'tree_small').setOrigin(0.5, 1).setDepth(y);
      this.addBlock(x - 7, y - 8, 14, 8);
    });
    flowers.forEach(([x, y]) => {
      this.add.image(x, y, 'village', 'flower').setOrigin(0.5, 1).setDepth(-60).setAlpha(0.9);
    });
  }

  buildTreasure() {
    const [x, y] = this.cfg.treasure;
    const done = isZoneDone(this.progress, this.zoneId);
    this.treasure = this.add.image(x, y, done ? 'chest_open' : 'chest_closed').setOrigin(0.5, 1)
      .setScale(2).setDepth(y);
    this.addBlock(x - 14, y - 10, 28, 10);
  }

  // Døren ved kisten: dukker op, når zonen er klaret, og fører ud til hovedkortet.
  showExitDoor(animate) {
    if (this.exitDoor) return;
    const [x, y] = this.cfg.door;
    this.exitDoor = this.add.image(x, y, 'door').setOrigin(0.5, 1).setDepth(y).setScale(2);
    this.tweens.add({ targets: this.exitDoor, alpha: 0.75, duration: 500, yoyo: true, repeat: -1 });
    if (animate) {
      this.exitDoor.setScale(2, 0);
      this.tweens.add({ targets: this.exitDoor, scaleY: 2, duration: 700, ease: 'Back.Out' });
      sparkle(this, x, y - 10, 14);
    }
    const zone = this.add.zone(x, y - 6, 16, 12);
    this.physics.add.existing(zone, true);
    this.physics.add.overlap(this.player, zone, () => this.leave());
    // En stjerne der hopper over døren, så hun kan se, hvor hun skal hen
    const star = this.add.image(x, y - 40, 'star').setDepth(y + 1);
    this.tweens.add({ targets: star, y: y - 45, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  // ---------- HUD: 5 flag øverst til højre, ét pr. destination ----------

  // HUD-ting ligger fast på skærmen. Med zoom skal positionen regnes om:
  // (sx, sy) er et punkt på skærmen målt i zoomede pixels fra øverste venstre hjørne.
  hudPos(sx, sy) {
    const cx = this.scale.width / 2;
    const cy = this.scale.height / 2;
    return [cx + (sx * ZOOM - cx) / ZOOM, cy + (sy * ZOOM - cy) / ZOOM];
  }

  buildHud() {
    this.hudFlags = [];
    const viewW = this.scale.width / ZOOM;
    for (let i = 0; i < DESTINATIONS_PER_ZONE; i++) {
      const [x, y] = this.hudPos(viewW - 10 - (DESTINATIONS_PER_ZONE - 1 - i) * 11, 16);
      const f = this.add.image(x, y, 'flag').setScrollFactor(0).setDepth(3000);
      this.hudFlags.push(f);
    }
    this.refreshHud();
  }

  refreshHud() {
    const cleared = this.progress.zones[this.zoneId].cleared;
    this.hudFlags.forEach((f, i) => {
      if (cleared[i]) f.clearTint().setAlpha(1);
      else f.setTint(0x555555).setAlpha(0.45);
    });
  }

  // ---------- handlinger ----------

  currentAction() {
    for (const a of this.activities) {
      const fn = a.actionAt(this.player);
      if (fn) return fn;
    }
    return null;
  }

  interact() {
    if (this.player.frozen || this.leaving) return;
    const fn = this.currentAction();
    if (fn) fn();
  }

  onDestinationCleared(index, firstTime) {
    if (!firstTime) return;
    const zoneDone = clearDestination(this.progress, this.zoneId, index);
    this.time.delayedCall(600, () => {
      this.sfx.star();
      this.refreshHud();
      const f = this.hudFlags[index];
      this.tweens.add({ targets: f, scale: 1.8, duration: 150, yoyo: true });
    });
    if (zoneDone) this.time.delayedCall(1600, () => this.celebrateZone());
  }

  celebrateZone() {
    this.sfx.gate();
    this.treasure.setTexture('chest_open');
    this.time.delayedCall(900, () => this.showExitDoor(true));
    const cam = this.cameras.main;
    cam.flash(400, 255, 240, 180);
    // stjerneregn over hele skærmen
    const view = cam.worldView;
    for (let i = 0; i < 30; i++) {
      const s = this.add.image(view.x + Phaser.Math.Between(0, view.width), view.y - 10, 'star').setDepth(3100);
      this.tweens.add({
        targets: s, y: view.bottom + 10, angle: 360, duration: Phaser.Math.Between(1200, 2200),
        delay: i * 60, onComplete: () => s.destroy(),
      });
    }
    this.progress.zones[this.zoneId].celebrated = true;
    saveProgress(this.progress);
  }

  parentClearAll() {
    let done = false;
    this.activities.forEach((a, i) => {
      if (!a.cleared) {
        a.cleared = true;
        a.showFlag(true);
        if (a.buildBridge) a.buildBridge(8, true);
        done = clearDestination(this.progress, this.zoneId, i) || done;
      }
    });
    this.refreshHud();
    if (done) this.celebrateZone();
  }

  sparkle(x, y, count) {
    sparkle(this, x, y, count);
  }

  leave() {
    if (this.leaving) return;
    this.leaving = true;
    this.player.frozen = true;
    this.cameras.main.fadeOut(400, 0, 0, 0);
    this.time.delayedCall(450, () => this.scene.start('Overworld', { from: this.zoneId }));
  }

  update() {
    this.player.update();
    if (this.player.isMoving) this.lastMoveAt = this.time.now;
    const idle = this.time.now - this.lastMoveAt;
    for (const a of this.activities) {
      a.update(this.player);
      a.updateIdleHint(idle);
    }
    this.player.showHint(!!this.currentAction());
  }
}
