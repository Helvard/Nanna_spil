import { GLYPH_CELL_W, GLYPH_CELL_H } from '../systems/sprites.js';

// Tankeboblen over dyret: viser regnestykket med billeder og store tal. Ingen tekst.
// support: 'items' (genstande under tallene, fx æbler eller planker),
//          'dots' (prikker, som først vises når hun står stille), 'none' (kun tal)

const SCALE = 2;
const PAD = 5;
const GAP = 4;

export default class TaskBubble extends Phaser.GameObjects.Container {
  constructor(scene, x, y, itemIcon = 'apple') {
    super(scene, x, y);
    this.itemIcon = itemIcon;
    scene.add.existing(this);
    this.setDepth(1000);
    this.bg = scene.add.graphics();
    this.add(this.bg);
    this.content = scene.add.container(0, 0);
    this.add(this.content);
    this.supportItems = [];
    this.task = null;
  }

  show(task, support) {
    this.task = task;
    this.support = support;
    if (this.questionMark) this.scene.tweens.killTweensOf(this.questionMark);
    this.questionMark = null;
    this.scene.tweens.killTweensOf(this);
    this.setVisible(true);
    this.content.removeAll(true);
    this.supportItems = [];
    this.slotGlyphs = [];

    if (task.kind) {
      const { totalW, totalH } = this.layoutSpelling(task, support);
      this.finishLayout(totalW, totalH, support);
      return;
    }

    const parts = [
      { kind: 'num', value: task.a },
      { kind: 'sym', value: task.op || '+' },
      { kind: 'num', value: task.b, takeAway: task.op === '-' },
      { kind: 'sym', value: '=' },
      { kind: 'sym', value: '?' },
    ];

    const glyphW = GLYPH_CELL_W * SCALE;
    const glyphH = GLYPH_CELL_H * SCALE;
    // Hvor meget plads under tallene til æbler/prikker (2 rækker á 5).
    const supportH = support === 'none' ? 0 : 17;
    let x = 0;
    const blocks = [];
    for (const p of parts) {
      if (p.kind === 'num') {
        const digits = String(p.value);
        const numW = digits.length * (glyphW - 2);
        const blockW = Math.max(numW, 30, this.support === 'items' && this.itemIcon === 'plank' ? 50 : 0);
        blocks.push({ ...p, x, w: blockW, numW });
        x += blockW + GAP;
      } else {
        blocks.push({ ...p, x, w: glyphW });
        x += glyphW + GAP;
      }
    }
    const totalW = x - GAP;
    const totalH = glyphH + 2 + supportH;

    for (const b of blocks) {
      if (b.kind === 'num') {
        const digits = String(b.value);
        const startX = b.x + (b.w - b.numW) / 2;
        [...digits].forEach((d, i) => {
          const g = this.scene.add.image(startX + i * (glyphW - 2), 0, 'glyphs', d)
            .setOrigin(0, 0).setScale(SCALE);
          this.content.add(g);
        });
        this.addSupport(b.value, b.x + b.w / 2, glyphH + 2, b.takeAway);
      } else {
        const g = this.scene.add.image(b.x, 0, 'glyphs', b.value).setOrigin(0, 0).setScale(SCALE);
        this.content.add(g);
        if (b.value === '?') {
          this.questionMark = g;
        }
      }
    }

    this.finishLayout(totalW, totalH, support);
  }

  finishLayout(totalW, totalH, support) {
    // Hold boblen inde på skærmen; tankeprikkerne bliver over dyret.
    const margin = 4;
    const half = totalW / 2 + PAD;
    const screenW = this.scene.physics.world.bounds.width;
    let dx = 0;
    if (this.x + half > screenW - margin) dx = screenW - margin - (this.x + half);
    if (this.x - half + dx < margin) dx = margin - (this.x - half);
    this.content.setPosition(-totalW / 2 + dx, -totalH - 10);
    this.drawBackground(totalW, totalH, dx);
    this.setSupportVisible(support === 'items', false);

    // lille "pop" når en ny opgave kommer
    this.setScale(0.2);
    this.scene.tweens.add({ targets: this, scale: 1, duration: 300, ease: 'Back.Out' });
    if (this.questionMark) {
      this.scene.tweens.add({
        targets: this.questionMark, y: -2, duration: 450, yoyo: true, repeat: -1, ease: 'Sine.InOut',
      });
    }
  }

  // Stave-land. Hjælpen (support) er her bogstaverne, svagt eller helt:
  //  letter: bogstavet stort.
  //  first:  billedet, og under det ordet med første bogstav markeret (hjælp).
  //  word:   billedet og et felt pr. bogstav; i felterne står bogstaverne svagt (hjælp).
  layoutSpelling(task, support) {
    const glyphW = GLYPH_CELL_W * SCALE;
    const glyphH = GLYPH_CELL_H * SCALE;
    const letterStep = glyphW - 2;

    if (task.kind === 'letter') {
      const g = this.scene.add.image(0, 0, 'glyphs', task.answer).setOrigin(0, 0).setScale(3);
      this.content.add(g);
      this.questionMark = g;
      return { totalW: GLYPH_CELL_W * 3, totalH: GLYPH_CELL_H * 3 };
    }

    const word = [...task.word];
    const pic = this.scene.add.image(0, 0, `pic_${task.word}`).setOrigin(0, 0).setScale(2);
    this.content.add(pic);
    this.questionMark = pic;

    if (task.kind === 'first') {
      const rowW = word.length * letterStep;
      const totalW = Math.max(32, rowW);
      pic.setX((totalW - 32) / 2);
      if (support === 'none') return { totalW, totalH: 32 };
      const top = 34;
      const left = (totalW - rowW) / 2;
      word.forEach((ch, i) => {
        const x = left + i * letterStep;
        if (i === 0) {
          const hl = this.scene.add.rectangle(x, top, glyphW, glyphH, 0xffd53d).setOrigin(0, 0);
          this.content.add(hl);
          this.supportItems.push(hl);
        }
        const g = this.scene.add.image(x, top, 'glyphs', ch).setOrigin(0, 0).setScale(SCALE);
        if (i > 0) g.setData('alpha', 0.45);
        this.content.add(g);
        this.supportItems.push(g);
      });
      return { totalW, totalH: top + glyphH };
    }

    // word: billede til venstre, felter til højre
    const boxW = glyphW + 2;
    const left = 32 + 6;
    word.forEach((ch, i) => {
      const x = left + i * (boxW + 2);
      const box = this.scene.add.rectangle(x, 8, boxW, glyphH + 2, 0xf3ead8).setOrigin(0, 0)
        .setStrokeStyle(1, 0x3b2a20);
      this.content.add(box);
      const hint = this.scene.add.image(x + 1, 9, 'glyphs', ch).setOrigin(0, 0).setScale(SCALE);
      hint.setData('alpha', 0.3);
      this.content.add(hint);
      this.supportItems.push(hint);
      const solid = this.scene.add.image(x + 1, 9, 'glyphs', ch).setOrigin(0, 0).setScale(SCALE).setVisible(false);
      this.content.add(solid);
      this.slotGlyphs.push(solid);
    });
    return { totalW: left + word.length * (boxW + 2) - 2, totalH: 32 };
  }

  // Ord: bogstav nr. i er lagt på plads, så det står helt sort i boblen.
  fillLetter(i) {
    const g = this.slotGlyphs[i];
    if (!g) return;
    g.setVisible(true).setScale(0);
    this.scene.tweens.add({ targets: g, scale: SCALE, duration: 200, ease: 'Back.Out' });
  }

  // takeAway: minus-stykker viser de æbler, der tages væk, med et rødt kryds over.
  addSupport(n, cx, top, takeAway = false) {
    if (this.support === 'none') return;
    const perRow = 5;
    const key = this.support === 'items' ? this.itemIcon : 'dot';
    const step = this.support === 'items' ? (this.itemIcon === 'plank' ? 10 : 8) : 6;
    for (let i = 0; i < n; i++) {
      const row = Math.floor(i / perRow);
      const col = i % perRow;
      const inRow = Math.min(perRow, n - row * perRow);
      const x = cx - ((inRow - 1) * step) / 2 + col * step;
      const y = top + row * step + 3;
      const img = this.scene.add.image(x, y, key);
      this.content.add(img);
      this.supportItems.push(img);
      if (takeAway) {
        img.setData('alpha', 0.5);
        const x2 = this.scene.add.image(x, y, 'cross');
        this.content.add(x2);
        this.supportItems.push(x2);
      }
    }
  }

  setSupportVisible(visible, animate = true) {
    this.supportVisible = visible;
    for (const img of this.supportItems) {
      if (animate) {
        this.scene.tweens.add({ targets: img, alpha: visible ? (img.getData('alpha') ?? 1) : 0, duration: 400 });
      } else {
        img.setAlpha(visible ? (img.getData('alpha') ?? 1) : 0);
      }
    }
  }

  // Skift til genstande som hjælp (efter to forkerte forsøg).
  switchToItems() {
    if (this.support === 'items') return;
    this.show(this.task, 'items');
  }

  drawBackground(w, h, dx = 0) {
    const g = this.bg;
    g.clear();
    const x = -w / 2 - PAD + dx;
    const y = -h - 10 - PAD;
    const bw = w + PAD * 2;
    const bh = h + PAD * 2;
    g.fillStyle(0x3b2a20, 1);
    g.fillRoundedRect(x - 1, y - 1, bw + 2, bh + 2, 6);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(x, y, bw, bh, 5);
    // tankebobler ned mod dyret
    g.fillStyle(0x3b2a20, 1);
    g.fillCircle(0, -6, 3);
    g.fillCircle(-2, -1, 2);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(0, -6, 2);
    g.fillCircle(-2, -1, 1);
  }

  hide() {
    this.scene.tweens.add({
      targets: this, scale: 0, duration: 200, ease: 'Back.In',
      onComplete: () => this.setVisible(false),
    });
  }

  reveal() {
    this.setVisible(true);
  }
}
