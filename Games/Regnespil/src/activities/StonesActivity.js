import Activity from './Activity.js';
import { makeTask } from '../systems/tasks.js';
import { makeSpellingTask, letterChoices } from '../systems/words.js';

// Talsten: en kiste viser fx 4 + 3 = ?. Foran ligger en sten for hvert muligt svar (fx 0-10).
// Hun stiller sig på stenen med svaret og trykker mellemrum.
// Stave-land (cfg.spell = 'letter' eller 'first'): stenene har bogstaver, som skiftes ved hver opgave.

export default class StonesActivity extends Activity {
  constructor(scene, cfg, blockers) {
    super(scene, cfg);
    const [cx, cy] = cfg.chest;
    this.chest = scene.add.image(cx, cy, 'chest_closed').setOrigin(0.5, 1).setDepth(cy);
    blockers.add(scene.add.zone(cx, cy - 4, 14, 8));
    this.makeBubble(cx, cy - 12, 'dot');

    // Stenene i en bue foran kisten
    // Hvilke tal der ligger sten for: 0-10, eller 10-20 i Store Plus-land.
    const { x0, y0, spacing } = cfg.stones;
    this.spell = cfg.spell;
    this.stones = [];
    if (this.spell) {
      const count = cfg.stones.count ?? 6;
      for (let i = 0; i < count; i++) {
        const x = x0 + i * spacing;
        const y = y0 + Math.round(Math.sin((i / (count - 1)) * Math.PI) * -10);
        const stone = scene.add.image(x, y, 'stone').setDepth(-50);
        const glyph = scene.add.image(x, y - 1, 'glyphs', 'A').setDepth(-49);
        this.stones.push({ n: null, i, x, y, stone, glyphs: [glyph] });
      }
      if (this.cleared) this.showFlag(false);
      this.newTask();
      return;
    }
    const from = cfg.stones.from ?? 0;
    const to = cfg.stones.to ?? this.max;
    for (let n = from; n <= to; n++) {
      const i = n - from;
      const x = x0 + i * spacing;
      const y = y0 + Math.round(Math.sin((i / (to - from)) * Math.PI) * -10);
      const stone = scene.add.image(x, y, 'stone').setDepth(-50).setScale(n >= 10 ? 1.5 : 1, 1);
      const digits = String(n);
      const glyphs = [...digits].map((d, j) => scene.add.image(x + (j - (digits.length - 1) / 2) * 6, y - 1, 'glyphs', d)
        .setDepth(-49));
      this.stones.push({ n, x, y, stone, glyphs });
    }
    if (this.cleared) this.showFlag(false);
    this.newTask();
  }

  newTask() {
    if (!this.spell) {
      super.newTask(makeTask(this.op, this.task, this.max));
      return;
    }
    super.newTask(makeSpellingTask(this.spell, this.task));
    const letters = letterChoices([this.task.answer], this.stones.length);
    this.stones.forEach((st, k) => {
      st.n = letters[k];
      st.glyphs[0].setFrame(letters[k]);
    });
  }

  stoneUnder(p) {
    return this.stones.find((s) => Math.abs(p.x - s.x) < 9 && Math.abs(p.y - (s.y + 3)) < 8);
  }

  actionAt(p) {
    if (this.busy) return null;
    const s = this.stoneUnder(p);
    if (!s) return null;
    return () => this.answer(s, p);
  }

  answer(s, p) {
    this.busy = true;
    p.frozen = true;
    // lille hop på stenen
    this.scene.tweens.add({ targets: p, y: p.y - 5, duration: 120, yoyo: true, ease: 'Quad.Out' });
    this.scene.sfx.count(this.spell ? s.i + 1 : Math.max(1, s.n));
    this.scene.time.delayedCall(450, () => {
      if (s.n === this.task.answer) {
        this.chest.setTexture('chest_open');
        this.scene.sparkle(this.chest.x, this.chest.y - 10, 12);
        this.bubble.hide();
        this.registerCorrect();
        this.scene.time.delayedCall(1800, () => {
          this.chest.setTexture('chest_closed');
          p.frozen = false;
          this.busy = false;
          this.newTask();
        });
      } else {
        // stenen vipper venligt
        const parts = [s.stone, ...s.glyphs];
        this.scene.tweens.add({ targets: parts, angle: { from: -8, to: 8 }, duration: 80, yoyo: true, repeat: 2,
          onComplete: () => parts.forEach((o) => o.setAngle(0)) });
        this.registerWrong();
        this.scene.time.delayedCall(500, () => {
          p.frozen = false;
          this.busy = false;
        });
      }
    });
  }
}
