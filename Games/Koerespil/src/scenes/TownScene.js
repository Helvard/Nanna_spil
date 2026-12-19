import Car from '../objects/Car.js';
import { PEOPLE } from './BootScene.js';
import { buildTown, isMudColumn, TILE, MAP_W, MAP_H } from '../systems/town.js';
import { loadSave, saveGame } from '../systems/save.js';
import { initSfx, sfx } from '../systems/sfx.js';

// Hvor hver person bor.
const HOMES = {
  boy: 'boyHome',
  princess: 'princessHome',
  green_man: 'greenHome',
  cave_girl: 'caveHome',
};

// Opgaverne kommer i denne rækkefølge og starter forfra efter den sidste.
// Hver person kører ud og hjem igen, så alle står derhjemme, når listen starter forfra.
// `mud` = målet eller starten ligger bag mudderet og kræver terrænhjul.
const TASKS = [
  { who: 'boy', from: 'boyHome', to: 'shop' },
  { who: 'princess', from: 'princessHome', to: 'cafe' },
  { who: 'boy', from: 'shop', to: 'boyHome' },
  { who: 'green_man', from: 'greenHome', to: 'farm', mud: true },
  { who: 'princess', from: 'cafe', to: 'princessHome' },
  { who: 'cave_girl', from: 'caveHome', to: 'bakery', mud: true },
  { who: 'green_man', from: 'farm', to: 'greenHome', mud: true },
  { who: 'cave_girl', from: 'bakery', to: 'caveHome', mud: true },
];

export const WHEELS_PRICE = 3;
const STOP_RADIUS = 24; // hvor tæt bilen skal holde på ringens midte

export default class TownScene extends Phaser.Scene {
  constructor() {
    super('Town');
  }

  create() {
    this.save = loadSave();
    const town = buildTown(this);
    this.grid = town.grid;
    this.places = town.places;

    const worldW = MAP_W * TILE;
    const worldH = MAP_H * TILE;
    this.physics.world.setBounds(0, 0, worldW, worldH);

    // Bilen starter på tværvejen ude til venstre og kører mod højre.
    this.car = new Car(this, 5 * TILE, 15 * TILE, 0);
    this.lastBump = 0;
    this.physics.add.collider(this.car, town.walls, () => {
      if (Math.abs(this.car.speed) > 30 && this.time.now - this.lastBump > 300) sfx.bump();
      this.lastBump = this.time.now;
      this.car.bump();
    });
    this.mudCollider = this.physics.add.collider(this.car, town.mudWalls, () => this.hitMud());
    if (this.save.wheels) this.installWheels(false);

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

    // Et hjul, der drejer over garagen, så man kan se, hvad der sælges der.
    const g = this.places.garage;
    this.garageWheel = this.add.image(g.door.x, g.top - 8, 'wheel_icon').setScale(0.6).setDepth(6000);
    this.tweens.add({ targets: this.garageWheel, angle: 360, duration: 2000, repeat: -1 });
    this.garageWheel.setVisible(!this.save.wheels);

    this.taskIndex = this.save.taskIndex % TASKS.length;

    // Personerne står ved deres dør, eller dér hvor den sidste tur endte.
    this.people = {};
    const where = { ...HOMES };
    for (let i = 0; i < this.taskIndex; i++) where[TASKS[i].who] = TASKS[i].to;
    for (const who of PEOPLE) {
      const sprite = this.add.sprite(0, 0, `char_${who}`, 0).setOrigin(0.5, 1);
      const shadow = this.add.image(0, 0, 'shadow').setAlpha(0.6);
      this.people[who] = { sprite, shadow };
      this.placePerson(who, where[who]);
    }

    // Mellemrum eller Enter: tag opgaven, eller køb hjulene i garagen.
    const press = () => {
      if (this.phase === 'offer') this.acceptTask();
      else if (this.atGarage) this.buyWheels();
    };
    this.input.keyboard.on('keydown-SPACE', press);
    this.input.keyboard.on('keydown-ENTER', press);
    // H dytter med hornet. M slår musikken til og fra.
    this.input.keyboard.on('keydown-H', () => this.honk());
    this.input.keyboard.on('keydown-M', () => {
      if (!this.music) return;
      if (this.music.isPlaying) this.music.pause(); else this.music.resume();
    });

    initSfx(this);
    this.music = this.sound.add('music', { loop: true, volume: 0.25 });
    if (this.sound.locked) this.sound.once('unlocked', () => this.music.play());
    else this.music.play();

    this.scene.launch('Hud', { hearts: this.save.hearts, price: WHEELS_PRICE });

    this.phase = 'idle';
    this.atGarage = false;
    this.lastMudHit = 0;
    this.time.delayedCall(600, () => this.offerTask());
  }

  // --- Personer ---

  placePerson(who, placeName) {
    const { sprite, shadow } = this.people[who];
    const door = this.places[placeName].door;
    // Små forskydninger, så to personer ved samme dør ikke står oven i hinanden.
    const dx = (PEOPLE.indexOf(who) - 1.5) * 4;
    sprite.anims.stop();
    sprite.setTexture(`char_${who}`, 0).setPosition(door.x + dx, door.y + 2)
      .setVisible(true).setAlpha(1).setScale(1).setDepth(door.y + 2);
    shadow.setPosition(door.x + dx, door.y + 1).setVisible(true).setDepth(door.y + 1);
  }

  // --- Opgavens faser: offer -> pickup -> deliver -> done (eller garage først) ---

  offerTask() {
    let task = TASKS[this.taskIndex];
    // Har hun ikke hjul og heller ikke råd til dem, springes mudder-opgaverne over.
    if (task.mud && !this.car.hasWheels && this.save.hearts < WHEELS_PRICE) {
      let guard = TASKS.length;
      while (TASKS[this.taskIndex].mud && guard--) this.taskIndex = (this.taskIndex + 1) % TASKS.length;
      task = TASKS[this.taskIndex];
    }
    this.task = task;
    if (task.mud && !this.car.hasWheels) {
      // Først til garagen efter terrænhjul.
      this.phase = 'garage';
      this.showStopRing('garage');
      this.events.emit('task-garage', task);
      return;
    }
    this.phase = 'offer';
    sfx.offer();
    this.events.emit('task-offer', task);
  }

  acceptTask() {
    this.phase = 'pickup';
    sfx.accept();
    this.events.emit('task-accepted', this.task);
    this.showStopRing(this.task.from);
  }

  // Ringen ligger på vejen lige foran døren.
  stopPoint(placeName) {
    const door = this.places[placeName].door;
    return { x: door.x, y: door.y + TILE };
  }

  showStopRing(placeName) {
    const p = this.stopPoint(placeName);
    this.ring.setPosition(p.x, p.y).setVisible(true);
  }

  pickUp() {
    this.phase = 'busy';
    this.car.frozen = true;
    this.ring.setVisible(false);
    const { who } = this.task;
    const { sprite, shadow } = this.people[who];
    shadow.setVisible(false);
    sprite.anims.play(`walk-${who}-down`, true);
    this.tweens.add({
      targets: sprite,
      x: this.car.x,
      y: this.car.y + 4,
      duration: 500,
      onComplete: () => {
        sprite.anims.stop();
        this.tweens.add({
          targets: sprite,
          scale: 0,
          alpha: 0,
          duration: 200,
          onComplete: () => {
            sprite.setVisible(false);
            this.car.showPassenger(who);
            sfx.pickup();
            this.car.frozen = false;
            this.phase = 'deliver';
            this.events.emit('task-picked-up', this.task);
            this.showStopRing(this.task.to);
            const goal = this.places[this.task.to];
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
    this.car.showPassenger(null);
    const { who, to } = this.task;
    const { sprite } = this.people[who];
    const door = this.places[to].door;
    sprite.setPosition(this.car.x, this.car.y + 4).setVisible(true).setScale(1).setAlpha(1).setDepth(this.car.y + 10);
    sprite.anims.play(`walk-${who}-up`, true);
    this.tweens.add({
      targets: sprite,
      x: door.x,
      y: door.y - 2,
      duration: 600,
      onComplete: () => {
        this.placePerson(who, to);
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
        sfx.heart();
        this.taskIndex = (this.taskIndex + 1) % TASKS.length;
        this.save.taskIndex = this.taskIndex;
        saveGame(this.save);
        this.events.emit('task-done', this.save.hearts);
        this.cameras.main.flash(200, 255, 240, 200);
        this.car.frozen = false;
        this.phase = 'idle';
        this.time.delayedCall(2500, () => this.offerTask());
      },
    });
  }

  // --- Garagen og terrænhjulene ---

  checkGarage() {
    const p = this.stopPoint('garage');
    const near = Phaser.Math.Distance.Between(this.car.x, this.car.y, p.x, p.y) < STOP_RADIUS;
    const open = near && this.car.isStopped && !this.car.hasWheels;
    if (open && !this.atGarage) {
      this.atGarage = true;
      this.events.emit('garage-open', { hearts: this.save.hearts, price: WHEELS_PRICE });
    } else if (!open && this.atGarage && !near) {
      this.atGarage = false;
      this.events.emit('garage-close');
    }
  }

  buyWheels() {
    if (this.save.hearts < WHEELS_PRICE) {
      this.events.emit('garage-too-poor');
      sfx.no();
      this.cameras.main.shake(120, 0.004);
      return;
    }
    this.save.hearts -= WHEELS_PRICE;
    sfx.buy();
    this.save.wheels = true;
    saveGame(this.save);
    this.atGarage = false;
    this.installWheels(true);
    this.garageWheel.setVisible(false);
    this.events.emit('wheels-bought', this.save.hearts);
    if (this.phase === 'garage') {
      this.ring.setVisible(false);
      this.phase = 'idle';
      this.time.delayedCall(1500, () => this.offerTask());
    }
  }

  installWheels(withShow) {
    this.car.setWheels(true);
    this.mudCollider.active = false;
    if (!withShow) return;
    this.cameras.main.flash(250, 255, 255, 255);
    const s = this.car.scaleX;
    this.tweens.add({ targets: this.car, scale: s * 1.4, duration: 180, yoyo: true, ease: 'Quad.Out' });
  }

  // Uden terrænhjul sidder bilen fast ved mudderkanten: et lille plask, og den triller tilbage.
  hitMud() {
    this.car.bump();
    if (this.time.now - this.lastMudHit < 400) return;
    this.lastMudHit = this.time.now;
    sfx.splash();
    this.cameras.main.shake(100, 0.003);
    for (let i = 0; i < 6; i++) {
      const dot = this.add.circle(this.car.x + 8, this.car.y, 2, 0x5a4636).setDepth(6000);
      this.tweens.add({
        targets: dot,
        x: dot.x + Phaser.Math.Between(-4, 14),
        y: dot.y + Phaser.Math.Between(-14, 6),
        alpha: 0,
        duration: 450,
        onComplete: () => dot.destroy(),
      });
    }
  }

  honk() {
    sfx.horn();
    this.car.honk();
  }

  // --- Løkken ---

  groundAt(x, y) {
    const tx = Math.floor(x / TILE);
    const ty = Math.floor(y / TILE);
    if (isMudColumn(tx)) return 'mud';
    return this.grid[ty]?.[tx] ? 'road' : 'grass';
  }

  update(time, delta) {
    const dt = Math.min(delta, 50) / 1000;
    this.car.update(dt, this.groundAt(this.car.x, this.car.y));
    this.checkGarage();
    sfx.engine(this.car.speed);

    let target = null;
    if (this.phase === 'garage') target = this.stopPoint('garage');
    if (this.phase === 'pickup') target = this.stopPoint(this.task.from);
    if (this.phase === 'deliver') target = this.stopPoint(this.task.to);

    if (target) {
      const dist = Phaser.Math.Distance.Between(this.car.x, this.car.y, target.x, target.y);
      if (this.phase !== 'garage' && dist < STOP_RADIUS && this.car.isStopped) {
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
