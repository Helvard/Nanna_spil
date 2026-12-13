// En zone (fx Plus-land): et kort med 5 destinationer, hver med sit eget regnestykke.
// Hun plukker æbler fra træerne og giver dem til væsenet ved stubben.
// Når alle 5 er mætte, er zonen klaret, og næste zone åbner på hovedkortet.
import Player from '../objects/Player.js';
import Destination from '../objects/Destination.js';
import Sfx from '../systems/sfx.js';
import { T, paintGround, scatterDecor, hedgeBorder } from '../systems/terrain.js';
import { startMusic, setupKeys, sparkle, goTo, followCamera } from '../systems/kit.js';
import { makeTask } from '../systems/tasks.js';
import { zoneById, DIFFICULTY, DESTINATIONS_PER_ZONE } from '../data/zones.js';
import { loadProgress, saveProgress, resetProgress } from '../systems/progress.js';

const COLS = 48;
const ROWS = 32;
const W = COLS * T;
const H = ROWS * T;
const EXIT_X = 384;

const IDLE_HINT_MS = 3500; // prikkerne kommer frem, når hun står stille så længe

// Kortet over en zone. x/y er væsenets fødder; træerne står 100 px til hver side.
// Rækkefølgen er sværhedsgraden: nr. 1 nederst ved indgangen, nr. 5 øverst.
const LAYOUT = {
  paths: [[23, 8, 2, 24], [10, 8, 28, 2], [4, 18, 40, 2], [4, 27, 40, 2]],
  destinations: [
    { critter: 'pig', x: 220, y: 424 },
    { critter: 'piglet', x: 548, y: 424 },
    { critter: 'frog', x: 220, y: 280 },
    { critter: 'samurai_green', x: 548, y: 280 },
    { critter: 'samurai_blue', x: 384, y: 120 },
  ],
};

export default class ZoneScene extends Phaser.Scene {
  constructor() {
    super('Zone');
  }

  init(data) {
    this.zone = zoneById((data && data.zoneId) || 'plus');
  }

  create() {
    this.leaving = false;
    this.busy = false;
    this.pendingPicks = 0;
    this.sfx = new Sfx(this);
    this.sfx.muted = this.sound.mute;

    this.progress = loadProgress();
    const zp = this.progress.zones[this.zone.id];
    // Er alle klaret i forvejen, starter en ny runde (zonen forbliver gennemført).
    if (zp.solved.every(Boolean)) {
      zp.solved = zp.solved.map(() => false);
      saveProgress(this.progress);
    }

    this.physics.world.setBounds(0, 0, W, H);
    this.blockers = this.physics.add.staticGroup();
    this.ground = paintGround(this, COLS, ROWS, LAYOUT.paths, `zone-${this.zone.id}`);

    this.destinations = LAYOUT.destinations.map((spec, i) =>
      new Destination(this, i, spec, DIFFICULTY[i], this.blockers));
    const tasks = [];
    this.destinations.forEach((d, i) => {
      if (zp.solved[i]) {
        d.markSolved(false);
      } else {
        const task = makeTask(this.zone.op, this.zone.max, tasks);
        tasks.push(task);
        d.setTask(task, false);
      }
    });

    this.buildDecor();
    this.buildExit();

    this.player = new Player(this, EXIT_X, H - 40);
    this.player.facing = 'up';
    this.physics.add.collider(this.player, this.blockers);
    followCamera(this, this.player, W, H);

    this.buildHud();
    setupKeys(this, {
      onAction: () => this.interact(),
      onParentUnlock: () => this.parentSolveAll(),
      onParentReset: () => { resetProgress(); goTo(this, 'Overworld'); },
    });
    startMusic(this);
    this.lastMoveAt = this.time.now;
    this.cameras.main.fadeIn(500, 0, 0, 0);
  }

  // ---------- kort ----------

  buildDecor() {
    hedgeBorder(this, this.blockers, W, H, [[EXIT_X - 28, H - 30, 56, 60]]);
    const keepClear = LAYOUT.destinations.map((d) => [d.x - 140, d.y - 76, 280, 96]);
    keepClear.push([EXIT_X - 40, H - 60, 80, 60]);
    scatterDecor(this, this.blockers, this.ground, {
      width: W, height: H - 18, count: 40, seed: `zone-${this.zone.id}-pynt`, keepClear,
    });
  }

  buildExit() {
    // En gul pil ved stien ned mod hovedkortet.
    this.exitArrow = this.add.image(EXIT_X, H - 14, 'arrow').setDepth(H).setOrigin(0.5, 1);
    this.tweens.add({ targets: this.exitArrow, y: H - 10, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
  }

  buildHud() {
    this.starSlots = [];
    const sw = this.scale.width;
    for (let i = 0; i < DESTINATIONS_PER_ZONE; i++) {
      const x = sw - 8 - (DESTINATIONS_PER_ZONE - 1 - i) * 11;
      const s = this.add.image(x, 8, 'star_empty').setDepth(3000).setScrollFactor(0);
      this.starSlots.push(s);
    }
    this.refreshStars();
  }

  refreshStars() {
    const solved = this.progress.zones[this.zone.id].solved;
    this.starSlots.forEach((s, i) => s.setTexture(solved[i] ? 'star' : 'star_empty'));
  }

  // ---------- handling ----------

  interact() {
    if (this.busy || this.leaving) return;
    const p = this.player;
    for (const d of this.destinations) {
      if (!d.critter.isNear(p.x, p.y)) continue;
      if (d.solved) {
        d.critter.bounce();
        d.critter.hearts(2);
      } else if (p.carried > 0 && !this.pendingPicks) {
        this.deliver(d);
      } else {
        d.critter.bounce();
      }
      return;
    }
    for (const d of this.destinations) {
      for (const tree of d.trees) {
        if (tree.isNear(p.x, p.y)) {
          this.pickFrom(tree);
          return;
        }
      }
    }
  }

  pickFrom(tree) {
    const p = this.player;
    if (tree.count === 0 || p.carried + this.pendingPicks >= 10) {
      this.sfx.bump();
      tree.shake();
      return;
    }
    this.pendingPicks += 1;
    tree.pickOne(p.x, p.y - 18, () => {
      this.pendingPicks -= 1;
      if (p.addApple()) this.sfx.pick(p.carried);
    });
  }

  deliver(d) {
    const p = this.player;
    const n = p.carried;
    this.busy = true;
    p.frozen = true;
    const from = p.carryWorldPositions();
    p.clearApples();

    // Æblerne flyver ét ad gangen over på stubben, med stigende toner.
    const onStump = from.map((pos, i) => {
      const a = this.add.image(pos.x, pos.y, 'apple').setDepth(1100);
      const tx = d.critter.dropPoint.x - 8 + (i % 5) * 4;
      const ty = d.critter.dropPoint.y - Math.floor(i / 5) * 4;
      this.tweens.add({
        targets: a, x: tx, y: ty, duration: 220, delay: i * 180, ease: 'Quad.Out',
        onStart: () => this.sfx.count(i + 1),
      });
      return a;
    });

    this.time.delayedCall(n * 180 + 450, () => {
      if (n === d.task.answer) this.onCorrect(d, onStump);
      else this.onWrong(d, onStump);
    });
  }

  onCorrect(d, onStump) {
    this.sfx.happy();
    d.critter.celebrate();
    onStump.forEach((a, i) => {
      this.tweens.add({
        targets: a, scale: 0, duration: 200, delay: 300 + i * 90, onComplete: () => a.destroy(),
      });
    });
    this.solve(d, true);

    const done = this.progress.zones[this.zone.id].solved.every(Boolean);
    this.time.delayedCall(1600, () => {
      this.player.frozen = false;
      this.busy = false;
      if (done) this.zoneComplete();
    });
  }

  solve(d, animate) {
    const zp = this.progress.zones[this.zone.id];
    zp.solved[d.index] = true;
    saveProgress(this.progress);
    d.markSolved(animate);
    this.flyStar(d);
  }

  onWrong(d, onStump) {
    this.sfx.nope();
    d.critter.shakeHead();
    d.wrongCount += 1;

    // Æblerne ruller tilbage til træerne, så hun kan prøve igen.
    this.time.delayedCall(500, () => {
      onStump.forEach((a) => a.destroy());
      d.returnApples(onStump.length, d.critter.dropPoint.x, d.critter.dropPoint.y);
      if (d.wrongCount >= 2 && d.support !== 'apples') {
        d.helpUsed = true;
        d.bubble.switchToApples();
      }
      this.time.delayedCall(500, () => {
        this.player.frozen = false;
        this.busy = false;
      });
    });
  }

  flyStar(d) {
    const slot = this.starSlots[d.index];
    const cam = this.cameras.main;
    // Stjernen starter over væsenet (skærmkoordinater) og flyver op i hjørnet.
    const sx = d.critter.homeX - cam.scrollX;
    const sy = d.critter.homeY - 30 - cam.scrollY;
    const s = this.add.image(sx, sy, 'star').setDepth(3100).setScale(2).setScrollFactor(0);
    this.tweens.add({
      targets: s, x: slot.x, y: slot.y, scale: 1, duration: 800, delay: 500, ease: 'Cubic.InOut',
      onComplete: () => {
        s.destroy();
        this.sfx.star();
        this.refreshStars();
        this.tweens.add({ targets: slot, scale: 1.6, duration: 120, yoyo: true });
      },
    });
  }

  zoneComplete() {
    const zp = this.progress.zones[this.zone.id];
    zp.complete = true;
    saveProgress(this.progress);

    // Fest: stjernerne hopper, der drysser stjerner over skærmen, og pilen hjem vokser.
    this.sfx.gate();
    this.cameras.main.flash(250, 255, 240, 180);
    const sw = this.scale.width;
    const sh = this.scale.height;
    for (let k = 0; k < 4; k++) {
      this.time.delayedCall(k * 250, () => sparkle(this, Phaser.Math.Between(60, sw - 60),
        Phaser.Math.Between(40, sh - 40), 10, { radius: 30, depth: 3200, scrollFactor: 0 }));
    }
    this.starSlots.forEach((s, i) => {
      this.tweens.add({ targets: s, y: 4, duration: 160, yoyo: true, delay: i * 90, repeat: 2 });
    });
    this.exitArrow.setScale(1.5);
  }

  parentSolveAll() {
    if (this.busy) return;
    this.destinations.filter((d) => !d.solved).forEach((d) => {
      d.critter.celebrate();
      this.solve(d, true);
    });
    this.time.delayedCall(1500, () => this.zoneComplete());
  }

  // ---------- løkke ----------

  update() {
    this.player.update();
    if (this.player.isMoving) this.lastMoveAt = this.time.now;

    // Prikkerne kommer frem i boblen, hvis hun står stille et øjeblik.
    if (!this.busy && this.time.now - this.lastMoveAt > IDLE_HINT_MS) {
      for (const d of this.destinations) {
        if (!d.solved && d.support === 'dots' && !d.bubble.supportVisible) d.bubble.setSupportVisible(true);
      }
    }

    // Ned ad stien forbi pilen = tilbage til hovedkortet.
    if (!this.leaving && this.player.y > H - 6 && Math.abs(this.player.x - EXIT_X) < 24) {
      this.player.frozen = true;
      goTo(this, 'Overworld');
    }
  }
}
