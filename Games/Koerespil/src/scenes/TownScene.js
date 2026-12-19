import Car from '../objects/Car.js';
import { buildTown, TILE, MAP_W, MAP_H } from '../systems/town.js';
import { loadSave, saveGame } from '../systems/save.js';

// Opgaverne i MVP'en: vennen skal fra sit hus til butikken og hjem igen. De skiftes.
const TASKS = [
  { from: 'home', to: 'shop' },
  { from: 'shop', to: 'home' },
];

const STOP_RADIUS = 20; // hvor tæt bilen skal holde på ringens midte

export default class TownScene extends Phaser.Scene {
  constructor() {
    super('Town');
  }

  create() {
    this.save = loadSave();
    const town = buildTown(this);
    this.grid = town.grid;
    this.houses = town.houses;

    const worldW = MAP_W * TILE;
    const worldH = MAP_H * TILE;
    this.physics.world.setBounds(0, 0, worldW, worldH);

    // Bilen starter på tværvejen ude til venstre og kører mod højre.
    this.car = new Car(this, 5 * TILE, 15 * TILE, 0);
    this.physics.add.collider(this.car, town.walls, () => this.car.bump());

    const cam = this.cameras.main;
    cam.setBounds(0, 0, worldW, worldH);
    cam.setZoom(2);
    cam.startFollow(this.car, true, 0.12, 0.12);
    cam.setRoundPixels(true);

    // Pil ved bilen, der viser vej.
    this.arrow = this.add.image(0, 0, 'arrow').setDepth(6000).setVisible(false);
    // Ring på jorden ved stedet, hvor bilen skal holde.
    this.ring = this.add.image(0, 0, 'ring').setDepth(1).setVisible(false);
    this.tweens.add({ targets: this.ring, scale: 1.12, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    // Hjerte over målet.
    this.goalHeart = this.add.image(0, 0, 'heart', 4).setDepth(6000).setVisible(false);
    this.tweens.add({ targets: this.goalHeart, y: '-=3', duration: 600, yoyo: true, repeat: -1, ease: 'Sine.InOut' });

    // Vennen.
    this.friend = this.add.sprite(0, 0, 'ninja', 0).setOrigin(0.5, 1).setVisible(false);
    this.friendShadow = this.add.image(0, 0, 'shadow').setAlpha(0.6).setVisible(false);

    // Mellemrum eller Enter tager den opgave, der vises på skærmen.
    const accept = () => { if (this.phase === 'offer') this.acceptTask(); };
    this.input.keyboard.on('keydown-SPACE', accept);
    this.input.keyboard.on('keydown-ENTER', accept);

    this.scene.launch('Hud', { hearts: this.save.hearts });
    this.hud = this.scene.get('Hud');

    this.taskIndex = this.save.taskIndex % TASKS.length;
    this.phase = 'idle';
    this.time.delayedCall(600, () => this.offerTask());
  }

  // --- Opgavens faser: offer -> pickup -> deliver -> done ---

  offerTask() {
    const task = TASKS[this.taskIndex];
    this.task = task;
    this.phase = 'offer';
    this.placeFriendAt(task.from);
    this.events.emit('task-offer', task);
  }

  acceptTask() {
    this.phase = 'pickup';
    this.events.emit('task-accepted', this.task);
    this.showStopRing(this.task.from);
  }

  placeFriendAt(houseName) {
    const door = this.houses[houseName].door;
    this.friend.setPosition(door.x, door.y + 2).setFrame(0).setVisible(true).setAlpha(1).setScale(1);
    this.friend.setDepth(door.y + 2);
    this.friendShadow.setPosition(door.x, door.y + 1).setVisible(true).setDepth(door.y + 1);
  }

  // Ringen ligger på vejen lige foran døren.
  stopPoint(houseName) {
    const door = this.houses[houseName].door;
    return { x: door.x, y: door.y + TILE };
  }

  showStopRing(houseName) {
    const p = this.stopPoint(houseName);
    this.ring.setPosition(p.x, p.y).setVisible(true);
  }

  pickUp() {
    this.phase = 'busy';
    this.car.frozen = true;
    this.ring.setVisible(false);
    this.friendShadow.setVisible(false);
    this.friend.anims.play('walk-down', true);
    this.tweens.add({
      targets: this.friend,
      x: this.car.x,
      y: this.car.y + 4,
      duration: 500,
      onComplete: () => {
        this.friend.anims.stop();
        this.tweens.add({
          targets: this.friend,
          scale: 0,
          alpha: 0,
          duration: 200,
          onComplete: () => {
            this.friend.setVisible(false);
            this.car.showPassenger(true);
            this.car.frozen = false;
            this.phase = 'deliver';
            this.events.emit('task-picked-up', this.task);
            this.showStopRing(this.task.to);
            const goal = this.houses[this.task.to];
            this.goalHeart.setPosition(goal.door.x, goal.top - 6).setVisible(true);
          },
        });
      },
    });
  }

  dropOff() {
    this.phase = 'busy';
    this.car.frozen = true;
    this.ring.setVisible(false);
    this.car.showPassenger(false);
    const door = this.houses[this.task.to].door;
    this.friend.setPosition(this.car.x, this.car.y + 4).setVisible(true).setScale(1).setAlpha(1).setDepth(this.car.y + 10);
    this.friend.anims.play('walk-up', true);
    this.tweens.add({
      targets: this.friend,
      x: door.x,
      y: door.y - 2,
      duration: 600,
      onComplete: () => {
        this.friend.anims.stop();
        this.friend.setFrame(0);
        this.giveHeart();
      },
    });
  }

  giveHeart() {
    // Hjertet over målet flyver ned til bilen, og tælleren i hjørnet går én op.
    this.tweens.add({
      targets: this.goalHeart,
      x: this.car.x,
      y: this.car.y - 20,
      scale: 2,
      duration: 500,
      ease: 'Back.In',
      onComplete: () => {
        this.goalHeart.setVisible(false).setScale(1);
        this.save.hearts += 1;
        this.taskIndex = (this.taskIndex + 1) % TASKS.length;
        this.save.taskIndex = this.taskIndex;
        saveGame(this.save);
        this.events.emit('task-done', this.save.hearts);
        this.cameras.main.flash(200, 255, 240, 200);
        this.car.frozen = false;
        this.phase = 'idle';
        // Vennen bliver stående ved døren, til næste tur starter.
        this.time.delayedCall(2500, () => this.offerTask());
      },
    });
  }

  // --- Løkken ---

  isRoad(x, y) {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    return this.grid[ty]?.[tx] ?? false;
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    this.car.update(dt, this.isRoad(this.car.x, this.car.y));

    let target = null;
    if (this.phase === 'pickup') target = this.stopPoint(this.task.from);
    if (this.phase === 'deliver') target = this.stopPoint(this.task.to);

    if (target) {
      const dist = Phaser.Math.Distance.Between(this.car.x, this.car.y, target.x, target.y);
      if (dist < STOP_RADIUS && this.car.isStopped) {
        this.arrow.setVisible(false);
        if (this.phase === 'pickup') this.pickUp();
        else this.dropOff();
        return;
      }
      // Pilen svæver lidt foran bilen og peger mod målet. Tæt på er ringen nok.
      const ang = Phaser.Math.Angle.Between(this.car.x, this.car.y, target.x, target.y);
      this.arrow
        .setVisible(dist > 48)
        .setPosition(Math.round(this.car.x + Math.cos(ang) * 26), Math.round(this.car.y + Math.sin(ang) * 26))
        .setRotation(ang);
    } else {
      this.arrow.setVisible(false);
    }
  }
}
