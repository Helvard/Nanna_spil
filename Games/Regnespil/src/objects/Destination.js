// En destination i en zone: et sultent væsen, dets stub, to æbletræer og en tankeboble
// med sit eget regnestykke. Træ A (første tal) står til venstre, træ B (andet tal) til
// højre, og væsenet med boblen i midten, så "4 + 2" kan ses lige ud af kortet.
import AppleTree from './AppleTree.js';
import Critter from './Critter.js';
import TaskBubble from './TaskBubble.js';
import { applesForTrees } from '../systems/tasks.js';

export default class Destination {
  // spec: { critter, x, y }. Træerne står langt nok ude til, at boblen ikke dækker æblerne.
  constructor(scene, index, spec, difficulty, blockers) {
    this.scene = scene;
    this.index = index;
    this.difficulty = difficulty;
    const { x, y } = spec;
    this.treeA = new AppleTree(scene, x - 100, y - 14, blockers);
    this.treeB = new AppleTree(scene, x + 100, y - 14, blockers);
    this.trees = [this.treeA, this.treeB];
    this.critter = new Critter(scene, spec.critter, x, y, blockers, -1);
    this.bubble = new TaskBubble(scene, x, y - 16);
    this.solved = false;
    this.task = null;
  }

  get support() {
    return this.bubble.support;
  }

  setTask(task, animateTrees = true) {
    this.task = task;
    this.wrongCount = 0;
    this.helpUsed = false;
    const [na, nb] = applesForTrees(task, this.difficulty.extra);
    this.treeStart = [na, nb];
    this.treeA.setApples(na, animateTrees);
    this.treeB.setApples(nb, animateTrees);
    this.bubble.show(task, this.difficulty.support);
  }

  // Allerede klaret (fx når zonen åbnes igen): mæt væsen med en stjerne over hovedet.
  markSolved(animate = false) {
    this.solved = true;
    this.critter.mood = 'full';
    if (this.bubble.visible) {
      if (animate) this.bubble.hide();
      else this.bubble.setVisible(false);
    }
    if (!animate) {
      this.treeA.setApples(0, false);
      this.treeB.setApples(0, false);
    }
    const { homeX, homeY } = this.critter;
    const top = homeY - this.critter.sprite.displayHeight - 8;
    this.badge = this.scene.add.image(homeX, top, 'star').setDepth(1000);
    if (animate) {
      this.badge.setScale(0);
      this.scene.tweens.add({ targets: this.badge, scale: 1.4, duration: 400, ease: 'Back.Out', delay: 900 });
    } else {
      this.badge.setScale(1.4);
    }
    this.scene.tweens.add({
      targets: this.badge, y: top - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut',
    });
  }

  // Æbler tilbage på træerne efter et forkert svar. Overskud (fx æbler fra en anden
  // destination) kan ikke være der og forsvinder med et lille puf.
  returnApples(n, fromX, fromY) {
    const roomA = Math.max(0, this.treeStart[0] - this.treeA.count);
    const backA = Math.min(n, roomA);
    const roomB = Math.max(0, 10 - this.treeB.count);
    const backB = Math.min(n - backA, roomB);
    this.treeA.returnApples(backA, fromX, fromY);
    this.treeB.returnApples(backB, fromX, fromY);
  }
}
