import Player from '../objects/Player.js';
import AppleTree from '../objects/AppleTree.js';
import Pig from '../objects/Pig.js';
import TaskBubble from '../objects/TaskBubble.js';
import Sfx from '../systems/sfx.js';
import { makeAdditionTask, applesForTrees } from '../systems/tasks.js';
import {
  loadProgress, saveProgress, resetProgress, registerCorrect, MASTERY_STARS,
} from '../systems/progress.js';

// Zone 1, Plus-land: første skærm med den sultne gris.

const T = 16;
const COLS = 20;
const ROWS = 11;

// Fliser i tileset_floor.png (22 kolonner): indeks = række * 22 + kolonne
const tile = (col, row) => row * 22 + col;
const GRASS = tile(0, 12);
const GRASS_VARIANTS = [tile(1, 12), tile(2, 12), tile(3, 12), tile(4, 12), tile(2, 11), tile(3, 11)];
const PATH = {
  T: tile(1, 7), B: tile(1, 9), C: tile(1, 8),
  TL: tile(0, 7), TR: tile(2, 7), BL: tile(0, 9), BR: tile(2, 9), L: tile(0, 8), R: tile(2, 8),
};

const IDLE_HINT_MS = 3500; // niveau 2: prikkerne kommer frem, når hun står stille så længe

export default class WorldScene extends Phaser.Scene {
  constructor() {
    super('World');
  }

  create() {
    this.progress = loadProgress();
    this.sfx = new Sfx(this);
    this.busy = false;

    this.physics.world.setBounds(0, 0, COLS * T, ROWS * T);
    this.blockers = this.physics.add.staticGroup();

    this.buildGround();
    this.buildDecorations();

    this.treeA = new AppleTree(this, 64, 80, this.blockers);
    this.treeB = new AppleTree(this, 144, 80, this.blockers);
    this.pig = new Pig(this, 262, 104, this.blockers);
    this.bubble = new TaskBubble(this, this.pig.homeX, this.pig.homeY - 16);
    this.buildGate();

    this.player = new Player(this, 112, 140);
    this.physics.add.collider(this.player, this.blockers);

    this.buildHud();
    this.setupKeys();
    this.startMusic();

    this.lastMoveAt = this.time.now;
    this.newTask(false);

    this.cameras.main.fadeIn(600, 0, 0, 0);
  }

  // ---------- verden ----------

  buildGround() {
    const rng = new Phaser.Math.RandomDataGenerator(['plusland']);
    const pathTop = 8;
    const pathBottom = 9;
    for (let r = 0; r < ROWS; r++) {
      for (let c = 0; c < COLS; c++) {
        let frame = GRASS;
        if (r === pathTop) frame = PATH.T;
        else if (r === pathBottom) frame = PATH.B;
        else if (rng.frac() < 0.18) frame = rng.pick(GRASS_VARIANTS);
        this.add.image(c * T, r * T, 'floor', frame).setOrigin(0, 0).setDepth(-10);
      }
    }
    // Lille sti op til grisen
    const pc = 14;
    for (let r = 6; r < pathTop; r++) {
      this.add.image(pc * T, r * T, 'floor', PATH.L).setOrigin(0, 0).setDepth(-9);
      this.add.image((pc + 1) * T, r * T, 'floor', PATH.R).setOrigin(0, 0).setDepth(-9);
    }
    this.add.image(pc * T, 5 * T, 'floor', PATH.TL).setOrigin(0, 0).setDepth(-9);
    this.add.image((pc + 1) * T, 5 * T, 'floor', PATH.TR).setOrigin(0, 0).setDepth(-9);
    this.add.image(pc * T, pathTop * T, 'floor', PATH.C).setOrigin(0, 0).setDepth(-9);
    this.add.image((pc + 1) * T, pathTop * T, 'floor', PATH.C).setOrigin(0, 0).setDepth(-9);
  }

  buildDecorations() {
    const solid = (x, y, w, h) => this.blockers.add(this.add.zone(x, y, w, h));
    // Buske langs toppen og bunden
    const bushes = [
      [8, 14], [24, 10], [104, 12], [184, 10], [200, 16], [296, 12], [312, 20],
      [8, 172], [40, 174], [72, 170], [200, 172], [232, 174], [280, 170],
    ];
    bushes.forEach(([x, y], i) => {
      this.add.image(x, y, 'village', i % 2 ? 'bush' : 'bush2').setOrigin(0.5, 1).setDepth(y);
      solid(x, y - 4, 12, 8);
    });
    // Små træer i hjørnerne
    [[16, 64], [200, 64], [304, 104]].forEach(([x, y]) => {
      this.add.image(x, y, 'village', 'tree_small').setOrigin(0.5, 1).setDepth(y);
      solid(x, y - 4, 14, 8);
    });
    // Blomster/kviste
    [[96, 100], [184, 96], [40, 120], [240, 156], [168, 160]].forEach(([x, y]) => {
      this.add.image(x, y, 'village', 'flower').setOrigin(0.5, 1).setDepth(-5).setAlpha(0.9);
    });
  }

  buildGate() {
    // Stammer spærrer stien mod næste zone (Minus-land), til grisen er mæt.
    this.gateLogs = [];
    this.gateBodies = [];
    [[312, 160], [312, 144]].forEach(([x, y]) => {
      const log = this.add.image(x, y, 'village', 'log').setOrigin(0.5, 1).setDepth(y);
      this.gateLogs.push(log);
    });
    const body = this.add.zone(308, 136, 24, 40);
    this.blockers.add(body);
    this.gateBodies.push(body);
    if (this.progress.pig.mastered) this.openGate(false);
  }

  openGate(animate = true) {
    if (this.gateOpen) return;
    this.gateOpen = true;
    this.gateBodies.forEach((b) => b.destroy());
    if (!animate) {
      this.gateLogs.forEach((l) => l.destroy());
      return;
    }
    this.sfx.gate();
    this.cameras.main.shake(300, 0.004);
    this.gateLogs.forEach((l, i) => {
      this.tweens.add({
        targets: l, y: l.y + 40, angle: 90, alpha: 0, duration: 900, delay: i * 200, ease: 'Quad.In',
        onComplete: () => l.destroy(),
      });
    });
    this.sparkle(304, 140, 14);
  }

  // ---------- HUD ----------

  buildHud() {
    this.starSlots = [];
    for (let i = 0; i < MASTERY_STARS; i++) {
      const x = COLS * T - 8 - (MASTERY_STARS - 1 - i) * 11;
      const s = this.add.image(x, 8, 'star_empty').setDepth(2000).setScrollFactor(0);
      this.starSlots.push(s);
    }
    this.refreshStars();
  }

  refreshStars() {
    const n = this.progress.pig.stars;
    this.starSlots.forEach((s, i) => s.setTexture(i < n ? 'star' : 'star_empty'));
  }

  // ---------- input ----------

  setupKeys() {
    const kb = this.input.keyboard;
    kb.on('keydown-SPACE', () => this.interact());
    kb.on('keydown-ENTER', () => this.interact());
    kb.on('keydown-M', () => this.toggleMute());
    // Forældre-taster
    kb.on('keydown-F9', () => this.parentUnlock());
    kb.on('keydown-F10', (e) => { if (e.shiftKey) this.parentReset(); });
    kb.addCapture([
      Phaser.Input.Keyboard.KeyCodes.SPACE,
      Phaser.Input.Keyboard.KeyCodes.UP,
      Phaser.Input.Keyboard.KeyCodes.DOWN,
      Phaser.Input.Keyboard.KeyCodes.LEFT,
      Phaser.Input.Keyboard.KeyCodes.RIGHT,
    ]);
  }

  startMusic() {
    this.music = this.sound.get('music') || this.sound.add('music', { loop: true, volume: 0.25 });
    if (!this.music.isPlaying) this.music.play();
  }

  toggleMute() {
    this.sound.mute = !this.sound.mute;
    this.sfx.muted = this.sound.mute;
  }

  parentUnlock() {
    const pig = this.progress.pig;
    pig.level = 3;
    pig.stars = MASTERY_STARS;
    pig.mastered = true;
    saveProgress(this.progress);
    this.refreshStars();
    this.openGate(true);
  }

  parentReset() {
    this.progress = resetProgress();
    this.scene.restart();
  }

  // ---------- opgaver ----------

  supportForLevel(level) {
    return { 1: 'apples', 2: 'dots', 3: 'none' }[level] || 'none';
  }

  newTask(animateTrees = true) {
    this.task = makeAdditionTask(this.task);
    this.wrongCount = 0;
    this.helpUsed = false;
    const level = this.progress.pig.level;
    const [na, nb] = applesForTrees(this.task, level);
    this.treeAStart = na;
    this.treeBStart = nb;
    this.treeA.setApples(na, animateTrees);
    this.treeB.setApples(nb, animateTrees);
    this.bubble.show(this.task, this.supportForLevel(level));
    this.lastMoveAt = this.time.now;
  }

  interact() {
    if (this.busy) return;
    const p = this.player;
    if (this.pig.isNear(p.x, p.y)) {
      if (p.carried > 0 && !this.pendingPicks) this.deliver();
      else this.bounceHint(this.pig.sprite);
      return;
    }
    for (const tree of [this.treeA, this.treeB]) {
      if (tree.isNear(p.x, p.y)) {
        this.pickFrom(tree);
        return;
      }
    }
  }

  pickFrom(tree) {
    const p = this.player;
    this.pendingPicks = this.pendingPicks || 0;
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

  deliver() {
    const p = this.player;
    const n = p.carried;
    this.busy = true;
    p.frozen = true;
    const from = p.carryWorldPositions();
    p.clearApples();

    // Æblerne flyver ét ad gangen over på stubben, med stigende toner.
    const onStump = [];
    from.forEach((pos, i) => {
      const a = this.add.image(pos.x, pos.y, 'apple').setDepth(1100);
      const col = i % 5;
      const row = Math.floor(i / 5);
      const tx = this.pig.dropPoint.x - 8 + col * 4;
      const ty = this.pig.dropPoint.y - row * 4;
      this.tweens.add({
        targets: a, x: tx, y: ty, duration: 220, delay: i * 180, ease: 'Quad.Out',
        onStart: () => this.sfx.count(i + 1),
      });
      onStump.push(a);
    });

    this.time.delayedCall(n * 180 + 450, () => {
      if (n === this.task.answer) this.onCorrect(onStump);
      else this.onWrong(onStump);
    });
  }

  onCorrect(onStump) {
    this.sfx.happy();
    this.pig.celebrate();
    this.bubble.hide();
    // Grisen spiser æblerne
    onStump.forEach((a, i) => {
      this.tweens.add({
        targets: a, scale: 0, duration: 200, delay: 300 + i * 90, onComplete: () => a.destroy(),
      });
    });

    const firstTry = this.wrongCount === 0 && !this.helpUsed;
    const result = registerCorrect(this.progress.pig, firstTry);
    saveProgress(this.progress);

    if (result.star) this.flyStar();
    if (result.levelUp) this.sparkle(this.pig.homeX, this.pig.homeY - 20, 8);

    const wait = result.mastered ? 3200 : 2000;
    if (result.mastered) {
      this.time.delayedCall(1300, () => this.openGate(true));
    }
    this.time.delayedCall(wait, () => {
      this.player.frozen = false;
      this.busy = false;
      this.newTask(true);
    });
  }

  onWrong(onStump) {
    this.sfx.nope();
    this.pig.shakeHead();
    this.wrongCount += 1;

    // Æblerne ruller tilbage til træerne, så hun kan prøve igen.
    this.time.delayedCall(500, () => {
      onStump.forEach((a) => a.destroy());
      const n = onStump.length;
      const roomA = Math.max(0, this.treeAStart - this.treeA.count);
      const backA = Math.min(n, roomA);
      const backB = n - backA;
      const { x, y } = this.pig.dropPoint;
      this.treeA.returnApples(backA, x, y);
      this.treeB.returnApples(backB, x, y);

      if (this.wrongCount >= 2 && this.bubble.support !== 'apples') {
        this.helpUsed = true;
        this.bubble.switchToApples();
      }
      this.time.delayedCall(500, () => {
        this.player.frozen = false;
        this.busy = false;
      });
    });
  }

  flyStar() {
    const n = this.progress.pig.stars;
    const slot = this.starSlots[n - 1];
    const s = this.add.image(this.pig.homeX, this.pig.homeY - 30, 'star').setDepth(2100).setScale(2);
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

  sparkle(x, y, count) {
    for (let i = 0; i < count; i++) {
      const s = this.add.image(x, y, 'star').setDepth(2000).setScale(0.6);
      const ang = (i / count) * Math.PI * 2;
      this.tweens.add({
        targets: s,
        x: x + Math.cos(ang) * 24,
        y: y + Math.sin(ang) * 18,
        alpha: 0,
        angle: 180,
        duration: 700,
        ease: 'Quad.Out',
        onComplete: () => s.destroy(),
      });
    }
  }

  bounceHint(target) {
    this.tweens.add({ targets: target, y: target.y - 3, duration: 100, yoyo: true });
  }

  // ---------- løkke ----------

  update() {
    this.player.update();
    if (this.player.isMoving) this.lastMoveAt = this.time.now;

    // Niveau 2: prikkerne kommer frem, hvis hun står stille et øjeblik.
    if (this.bubble.support === 'dots' && !this.bubble.supportVisible && !this.busy
        && this.time.now - this.lastMoveAt > IDLE_HINT_MS) {
      this.bubble.setSupportVisible(true);
    }
  }
}
