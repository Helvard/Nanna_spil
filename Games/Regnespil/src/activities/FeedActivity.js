import Activity from './Activity.js';
import AppleTree from '../objects/AppleTree.js';
import Pig from '../objects/Pig.js';
import { makeTask, applesForTrees } from '../systems/tasks.js';

// Sultent dyr: pluk det rigtige antal æbler fra to træer og læg dem på stubben.

export default class FeedActivity extends Activity {
  constructor(scene, cfg, blockers) {
    super(scene, cfg);
    this.treeA = new AppleTree(scene, cfg.trees[0][0], cfg.trees[0][1], blockers);
    this.treeB = new AppleTree(scene, cfg.trees[1][0], cfg.trees[1][1], blockers);
    this.pig = new Pig(scene, cfg.animal[0], cfg.animal[1], blockers);
    if (cfg.tint) this.pig.sprite.setTint(cfg.tint);
    this.makeBubble(this.pig.homeX, this.pig.homeY - 16, 'apple');
    this.pendingPicks = 0;
    if (this.cleared) this.showFlag(false);
    this.newTask();
  }

  newTask() {
    super.newTask(makeTask(this.op, this.task, this.max));
    const [na, nb] = applesForTrees(this.task, this.baseSupport === 'items' ? 1 : 2);
    this.treeAStart = na;
    this.treeBStart = nb;
    this.treeA.setApples(na, true);
    this.treeB.setApples(nb, true);
  }

  actionAt(p) {
    if (this.busy) return null;
    if (this.pig.isNear(p.x, p.y)) {
      if (p.carryKey === 'apple' && p.carried > 0 && !this.pendingPicks) return () => this.deliver(p);
      return null;
    }
    for (const tree of [this.treeA, this.treeB]) {
      if (tree.isNear(p.x, p.y) && tree.count > 0) return () => this.pickFrom(tree, p);
    }
    return null;
  }

  pickFrom(tree, p) {
    if (p.carryKey === 'apple' && p.carried + this.pendingPicks >= this.max) {
      this.scene.sfx.bump();
      tree.shake();
      return;
    }
    if (p.carryKey !== 'apple') p.clearCarry();
    this.pendingPicks += 1;
    tree.pickOne(p.x, p.y - 22, () => {
      this.pendingPicks -= 1;
      if (p.addItem('apple')) this.scene.sfx.pick(p.carried);
    });
  }

  deliver(p) {
    const n = p.carried;
    this.busy = true;
    p.frozen = true;
    const from = p.carryWorldPositions();
    p.clearCarry();

    const onStump = [];
    from.forEach((pos, i) => {
      const a = this.scene.add.image(pos.x, pos.y, 'apple').setDepth(1100);
      const tx = this.pig.dropPoint.x - 8 + (i % 5) * 4;
      const ty = this.pig.dropPoint.y - Math.floor(i / 5) * 4;
      this.scene.tweens.add({
        targets: a, x: tx, y: ty, duration: 220, delay: i * 180, ease: 'Quad.Out',
        onStart: () => this.scene.sfx.count(i + 1),
      });
      onStump.push(a);
    });

    this.scene.time.delayedCall(n * 180 + 450, () => {
      if (n === this.task.answer) this.onCorrect(onStump, p);
      else this.onWrong(onStump, p);
    });
  }

  onCorrect(onStump, p) {
    this.pig.celebrate();
    this.bubble.hide();
    onStump.forEach((a, i) => {
      this.scene.tweens.add({
        targets: a, scale: 0, duration: 200, delay: 300 + i * 90, onComplete: () => a.destroy(),
      });
    });
    this.registerCorrect();
    this.scene.time.delayedCall(2000, () => {
      p.frozen = false;
      this.busy = false;
      this.newTask();
    });
  }

  onWrong(onStump, p) {
    this.pig.shakeHead();
    this.registerWrong();
    this.scene.time.delayedCall(500, () => {
      onStump.forEach((a) => a.destroy());
      const n = onStump.length;
      const backA = Math.min(n, Math.max(0, this.treeAStart - this.treeA.count));
      const { x, y } = this.pig.dropPoint;
      this.treeA.returnApples(backA, x, y);
      this.treeB.returnApples(n - backA, x, y);
      this.scene.time.delayedCall(500, () => {
        p.frozen = false;
        this.busy = false;
      });
    });
  }
}
