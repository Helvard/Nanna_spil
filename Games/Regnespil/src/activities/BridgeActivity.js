import Activity from './Activity.js';
import { makeTask } from '../systems/tasks.js';
import { makeSpellingTask, letterChoices } from '../systems/words.js';

// Broen: skiltet viser fx 2 + 5. Ved bredden ligger tre stakke planker.
// Hun tager den stak, hun tror passer, og bærer den hen til hullet i broen.

const STACK_SPACING = 2; // px mellem planker i en stak
const LETTER_PLANKS = 5; // Stave-land: hver stak har 5 planker og et bogstav

export default class BridgeActivity extends Activity {
  constructor(scene, cfg, blockers) {
    super(scene, cfg);
    this.gap = cfg.gap; // { x, y, w, h } i pixels: stykket af floden broen skal dække
    this.approach = cfg.approach; // [x, y] hvor hun står for at lægge planker
    this.stackSpots = cfg.stacks; // tre [x, y]
    this.spell = cfg.spell; // Stave-land: 'letter' eller 'first'

    const [sx, sy] = cfg.sign;
    this.sign = scene.add.image(sx, sy, 'sign').setOrigin(0.5, 1).setDepth(sy);
    this.makeBubble(sx, sy - 12, 'plank');

    // Usynlig væg over hullet, indtil broen er bygget.
    this.gapBlocker = scene.add.zone(this.gap.x + this.gap.w / 2, this.gap.y + this.gap.h / 2, this.gap.w, this.gap.h);
    blockers.add(this.gapBlocker);

    this.bridgeParts = [];
    this.stacks = [];
    if (this.cleared) {
      this.buildBridge(8, false);
      this.showFlag(false);
    }
    this.newTask();
  }

  newTask() {
    const task = this.spell ? makeSpellingTask(this.spell, this.task) : makeTask(this.op, this.task, this.max);
    super.newTask(task);
    this.makeStacks();
  }

  makeStacks() {
    this.stacks.forEach((s) => s.container.destroy());
    this.stacks = [];
    const ans = this.task.answer;
    let values;
    if (this.spell) {
      values = letterChoices([ans], 3);
    } else {
      const options = new Set([ans]);
      const candidates = Phaser.Utils.Array.Shuffle([ans - 2, ans - 1, ans + 1, ans + 2].filter((n) => n >= 1 && n <= this.max));
      for (const c of candidates) {
        if (options.size >= 3) break;
        options.add(c);
      }
      values = Phaser.Utils.Array.Shuffle([...options]);
    }
    values.forEach((n, i) => {
      const [x, y] = this.stackSpots[i];
      const container = this.scene.add.container(x, y).setDepth(y);
      const planks = this.spell ? LETTER_PLANKS : n;
      for (let k = 0; k < planks; k++) {
        const pl = this.scene.add.image(0, -3 - k * STACK_SPACING, 'plank');
        container.add(pl);
      }
      // tallet på en lille hvid plade foran stakken
      const plate = this.scene.add.rectangle(0, 6, String(n).length > 1 ? 15 : 11, 11, 0xffffff).setStrokeStyle(1, 0x3b2a20);
      container.add(plate);
      const digits = String(n);
      [...digits].forEach((d, j) => {
        const gx = (j - (digits.length - 1) / 2) * 6;
        container.add(this.scene.add.image(gx, 6, 'glyphs', d));
      });
      container.setScale(0);
      this.scene.tweens.add({ targets: container, scale: 1, duration: 250, delay: i * 80, ease: 'Back.Out' });
      this.stacks.push({ n, x, y, container, taken: false });
    });
  }

  actionAt(p) {
    if (this.busy) return null;
    const nearApproach = Phaser.Math.Distance.Between(p.x, p.y, this.approach[0], this.approach[1]) < 26;
    if (nearApproach && p.carryKey === 'plank' && p.carried > 0) return () => this.deliver(p);
    for (const s of this.stacks) {
      if (!s.taken && Phaser.Math.Distance.Between(p.x, p.y, s.x, s.y + 8) < 18) {
        return () => this.takeStack(s, p);
      }
    }
    return null;
  }

  // Lægger hun plankerne fra sig et andet sted (fx samler æbler), kommer stakken tilbage.
  update(p) {
    const s = this.carryingStack;
    const planks = this.spell ? LETTER_PLANKS : s && s.n;
    if (s && s.taken && !this.busy && !(p.carryKey === 'plank' && p.carried === planks)) {
      s.taken = false;
      s.container.setVisible(true);
      this.carryingStack = null;
    }
  }

  takeStack(stack, p) {
    // Bærer hun allerede en stak, lægges den tilbage først.
    const carrying = this.stacks.find((s) => s.taken);
    if (carrying) {
      carrying.taken = false;
      carrying.container.setVisible(true);
    }
    stack.taken = true;
    stack.container.setVisible(false);
    p.setCarry(this.spell ? LETTER_PLANKS : stack.n, 'plank');
    this.scene.sfx.pick(1);
    this.carryingStack = stack;
  }

  deliver(p) {
    const n = p.carried;
    const stack = this.carryingStack;
    this.busy = true;
    p.frozen = true;
    const from = p.carryWorldPositions();
    p.clearCarry();

    const midY = this.gap.y + this.gap.h / 2;
    const flying = from.map((pos, i) => {
      const pl = this.scene.add.image(pos.x, pos.y, 'plank').setDepth(1100);
      this.scene.tweens.add({
        targets: pl,
        x: this.gap.x + 4 + (i % 5) * ((this.gap.w - 8) / 4),
        y: midY - 6 + Math.floor(i / 5) * 8,
        angle: 90,
        duration: 220,
        delay: i * 160,
        ease: 'Quad.Out',
        onStart: () => this.scene.sfx.count(i + 1),
      });
      return pl;
    });

    this.scene.time.delayedCall(n * 160 + 450, () => {
      flying.forEach((pl) => pl.destroy());
      const value = this.spell ? stack && stack.n : n;
      if (value === this.task.answer) {
        this.buildBridge(n, true);
        this.bubble.hide();
        this.registerCorrect();
        this.scene.time.delayedCall(1800, () => {
          p.frozen = false;
          this.busy = false;
          this.newTask();
        });
      } else {
        this.splash(n);
        this.registerWrong();
        if (stack) {
          stack.taken = false;
          stack.container.setVisible(true);
        }
        this.scene.time.delayedCall(700, () => {
          p.frozen = false;
          this.busy = false;
        });
      }
    });
  }

  // Planker falder i vandet og flyder væk. Ingen straf: stakken ligger klar igen.
  splash(n) {
    for (let i = 0; i < n; i++) {
      const pl = this.scene.add.image(this.gap.x + 6 + (i % 5) * 5, this.gap.y + this.gap.h / 2, 'plank')
        .setDepth(-80).setAngle(90);
      this.scene.tweens.add({
        targets: pl, y: pl.y + 30 + i * 3, alpha: 0, angle: 140, duration: 900, delay: i * 60,
        onComplete: () => pl.destroy(),
      });
    }
  }

  buildBridge(n, animate) {
    if (this.bridgeBuilt) {
      if (animate) this.scene.sparkle(this.gap.x + this.gap.w / 2, this.gap.y + this.gap.h / 2, 8);
      return;
    }
    this.bridgeBuilt = true;
    this.gapBlocker.destroy();
    // Broen: planker på tværs, side om side hen over floden.
    const count = Math.ceil(this.gap.w / 5) + 1;
    for (let i = 0; i < count; i++) {
      const x = this.gap.x - 2 + i * 5;
      for (let row = 0; row < Math.ceil(this.gap.h / 9); row++) {
        const pl = this.scene.add.image(x + 2, this.gap.y + 4 + row * 9, 'plank').setAngle(90).setDepth(-85);
        this.bridgeParts.push(pl);
        if (animate) {
          pl.setAlpha(0).setY(pl.y - 8);
          this.scene.tweens.add({ targets: pl, alpha: 1, y: pl.y + 8, duration: 200, delay: i * 50 });
        }
      }
    }
    if (animate) this.scene.cameras.main.shake(200, 0.003);
  }
}
