import Activity from './Activity.js';
import { makeSpellingTask, letterChoices } from '../systems/words.js';

// Ord (Stave-land): et skilt viser et billede, fx en kat. Foran skiltet er der et tomt felt
// pr. bogstav. Rundt om ligger trækloder med bogstaver. Hun bærer dem hen én ad gangen,
// i rækkefølge fra venstre. Den rigtige klods sætter sig fast; en forkert hopper tilbage.

const SLOT_STEP = 16;

export default class WordActivity extends Activity {
  constructor(scene, cfg, blockers) {
    super(scene, cfg);
    const [sx, sy] = cfg.sign;
    this.signPos = { x: sx, y: sy };
    this.sign = scene.add.image(sx, sy, 'sign').setOrigin(0.5, 1).setDepth(sy);
    blockers.add(scene.add.zone(sx, sy - 3, 12, 6));
    this.makeBubble(sx, sy - 12, 'dot');
    this.blockSpots = cfg.blocks; // [x, y] hvor klodserne ligger
    this.slots = [];
    this.blocks = [];
    this.carrying = null;
    if (this.cleared) this.showFlag(false);
    this.newTask();
  }

  newTask() {
    super.newTask(makeSpellingTask('word', this.task));
    this.next = 0;
    this.carrying = null;
    this.buildSlots();
    this.buildBlocks();
  }

  buildSlots() {
    this.slots.forEach((s) => { s.img.destroy(); if (s.block) s.block.destroy(); });
    const word = [...this.task.word];
    const y = this.signPos.y + 16;
    this.slots = word.map((ch, i) => {
      const x = this.signPos.x + (i - (word.length - 1) / 2) * SLOT_STEP;
      const img = this.scene.add.image(x, y, 'slot').setDepth(-40);
      return { x, y, ch, img, block: null };
    });
  }

  buildBlocks() {
    this.blocks.forEach((b) => b.img.destroy());
    const word = [...this.task.word];
    const n = Math.min(this.blockSpots.length, word.length + 2);
    const letters = letterChoices(word, n);
    const spots = Phaser.Utils.Array.Shuffle([...this.blockSpots]).slice(0, n);
    this.blocks = letters.map((ch, i) => {
      const [x, y] = spots[i];
      const img = this.scene.add.image(x, y, `blk_${ch}`).setOrigin(0.5, 1).setDepth(y).setScale(0);
      this.scene.tweens.add({ targets: img, scale: 1, duration: 250, delay: i * 70, ease: 'Back.Out' });
      return { ch, x, y, img, taken: false };
    });
  }

  nearSlots(p) {
    const s = this.slots[this.next];
    if (!s) return false;
    return Math.abs(p.x - s.x) < 40 && Math.abs(p.y - s.y) < 18;
  }

  actionAt(p) {
    if (this.busy) return null;
    if (this.carrying && p.carryKey === `blk_${this.carrying.ch}` && this.nearSlots(p)) {
      return () => this.place(p);
    }
    for (const b of this.blocks) {
      if (!b.taken && Phaser.Math.Distance.Between(p.x, p.y, b.x, b.y) < 16) return () => this.take(b, p);
    }
    return null;
  }

  // Lægger hun klodsen fra sig for at bære noget andet, går den hjem igen.
  update(p) {
    const b = this.carrying;
    if (b && !this.busy && p.carryKey !== `blk_${b.ch}`) this.returnHome(b);
  }

  returnHome(b) {
    b.taken = false;
    b.img.setVisible(true);
    if (this.carrying === b) this.carrying = null;
  }

  take(b, p) {
    if (this.carrying) this.returnHome(this.carrying);
    b.taken = true;
    b.img.setVisible(false);
    this.carrying = b;
    p.setCarry(1, `blk_${b.ch}`);
    this.scene.sfx.pick(1);
  }

  place(p) {
    const b = this.carrying;
    const slot = this.slots[this.next];
    const [from] = p.carryWorldPositions();
    p.clearCarry();
    this.carrying = null;
    const fly = this.scene.add.image(from.x, from.y, `blk_${b.ch}`).setDepth(1100);

    if (b.ch === slot.ch) {
      this.scene.tweens.add({
        targets: fly, x: slot.x, y: slot.y + 6, duration: 250, ease: 'Quad.Out',
        onComplete: () => {
          fly.setOrigin(0.5, 1).setDepth(-39);
          slot.block = fly;
          this.scene.sparkle(slot.x, slot.y, 5);
        },
      });
      this.scene.sfx.pick(this.next + 2);
      this.bubble.fillLetter(this.next);
      this.next += 1;
      if (this.next === this.slots.length) this.wordDone(p);
      return;
    }

    // forkert bogstav: klodsen hopper hjem igen
    this.busy = true;
    p.frozen = true;
    this.scene.tweens.add({
      targets: fly, x: slot.x, y: slot.y, duration: 200, ease: 'Quad.Out',
      onComplete: () => {
        this.scene.tweens.add({
          targets: fly, x: b.x, y: b.y - 6, duration: 450, ease: 'Sine.InOut',
          onComplete: () => { fly.destroy(); this.returnHome(b); },
        });
      },
    });
    this.registerWrong();
    this.scene.time.delayedCall(500, () => {
      p.frozen = false;
      this.busy = false;
    });
  }

  wordDone(p) {
    this.busy = true;
    p.frozen = true;
    this.scene.time.delayedCall(400, () => {
      // klodserne hopper af glæde
      this.slots.forEach((s, i) => s.block && this.scene.tweens.add({
        targets: s.block, y: s.block.y - 6, duration: 150, delay: i * 90, yoyo: true,
      }));
      this.bubble.hide();
      this.registerCorrect();
      this.scene.time.delayedCall(2000, () => {
        p.frozen = false;
        this.busy = false;
        this.newTask();
      });
    });
  }
}
