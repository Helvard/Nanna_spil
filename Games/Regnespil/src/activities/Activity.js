import TaskBubble from '../objects/TaskBubble.js';

// Fælles for alle destinationer: regnestykke, tankeboble, hjælp og flag.
// support: 'items' (genstande i boblen), 'dots' (prikker når hun står stille), 'none' (kun tal)

export default class Activity {
  constructor(scene, cfg) {
    this.scene = scene;
    this.index = cfg.index;
    this.baseSupport = cfg.support;
    this.op = cfg.op || '+';
    this.max = cfg.max || 10; // største tal i zonen (10 eller 20)
    this.cleared = !!cfg.cleared;
    this.flagAt = cfg.flagAt;
    this.task = null;
    this.wrongCount = 0;
    this.busy = false;
  }

  makeBubble(x, y, itemIcon) {
    this.bubble = new TaskBubble(this.scene, x, y, itemIcon);
  }

  get support() {
    return this.bubble.support;
  }

  // Lav et nyt regnestykke. Underklasser kalder super og stiller så scenen op.
  newTask(task) {
    this.task = task;
    this.wrongCount = 0;
    this.bubble.show(task, this.baseSupport);
  }

  // Kaldes af underklassen efter et forkert svar.
  registerWrong() {
    this.wrongCount += 1;
    this.scene.sfx.nope();
    if (this.wrongCount >= 2 && this.bubble.support !== 'items') {
      this.bubble.switchToItems();
    }
  }

  // Kaldes af underklassen efter et rigtigt svar.
  registerCorrect() {
    this.scene.sfx.happy();
    const firstTime = !this.cleared;
    this.cleared = true;
    if (firstTime) this.showFlag(true);
    this.scene.onDestinationCleared(this.index, firstTime);
  }

  showFlag(animate) {
    if (!this.flagAt || this.flag) return;
    const [x, y] = this.flagAt;
    this.flag = this.scene.add.image(x, y, 'flag').setOrigin(0.15, 1).setDepth(y);
    if (animate) {
      this.flag.setScale(1, 0);
      this.scene.tweens.add({ targets: this.flag, scaleY: 1, duration: 500, ease: 'Back.Out' });
      this.scene.sparkle(x, y - 8, 10);
    }
    this.scene.tweens.add({
      targets: this.flag, scaleX: 0.85, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut',
    });
  }

  // Niveau "dots": prikkerne kommer frem, når hun har stået stille et stykke tid.
  updateIdleHint(idleMs) {
    if (this.bubble.support === 'dots' && !this.bubble.supportVisible && !this.busy && idleMs > 3500) {
      this.bubble.setSupportVisible(true);
    }
  }

  update(/* player */) {}

  // Underklasser: returnér en funktion, hvis spilleren står ved noget, der kan bruges.
  actionAt(/* player */) {
    return null;
  }
}
