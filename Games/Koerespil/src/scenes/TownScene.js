import Car, { CAR_SCALE } from '../objects/Car.js';
import { PEOPLE, CAR_COLORS } from './BootScene.js';
import { PLACES, HOME_DECOS } from '../systems/town.js';
import { buildTown, isMudColumn, TILE, MAP_W, MAP_H, DARK_Y0 } from '../systems/town.js';
import { loadSave, saveGame } from '../systems/save.js';
import { initSfx, sfx } from '../systems/sfx.js';
import { Effects } from '../systems/effects.js';
import { Critters } from '../systems/critters.js';

// Hvor hver person bor.
const HOMES = {
  boy: 'boyHome',
  princess: 'princessHome',
  green_man: 'greenHome',
  cave_girl: 'caveHome',
};

// Opgraderinger, der sælges i garagen, i den rækkefølge de tilbydes.
export const UPGRADES = {
  wheels: { price: 3, icon: 'wheel_icon' },
  trailer: { price: 5, icon: 'trailer_icon' },
  lights: { price: 6, icon: 'lights_icon' },
};
const UPGRADE_ORDER = ['wheels', 'trailer', 'lights'];
// Når alt er købt, kan bilen males i en ny farve. Det giver hjerterne en ny mening.
const PAINT_PRICE = 2;

// Store ting, der kun kan fragtes på traileren: tekstur + evt. udsnit.
export const CARGO = {
  fridge: { key: 'cargo_fridge' },
  sofa: { key: 'cargo_sofa' },
  crate: { key: 'houses', frame: 'crate' },
  barrel: { key: 'houses', frame: 'barrel' },
};

// Opgaverne kommer i denne rækkefølge og starter forfra efter den sidste.
// Hver person kører ud og hjem igen, så alle står derhjemme, når listen starter forfra.
// `who` = en person, der skal køres. `cargo` = en stor ting, der skal fragtes på traileren.
// `needs` = opgraderinger, opgaven kræver (mudder kræver hjul, store ting kræver trailer).
const TASKS = [
  { who: 'boy', from: 'boyHome', to: 'shop' },
  { who: 'princess', from: 'princessHome', to: 'cafe' },
  { who: 'boy', from: 'shop', to: 'boyHome' },
  { who: 'green_man', from: 'greenHome', to: 'farm', needs: ['wheels'] },
  { who: 'princess', from: 'cafe', to: 'princessHome' },
  { who: 'cave_girl', from: 'caveHome', to: 'bakery', needs: ['wheels'] },
  { who: 'green_man', from: 'farm', to: 'greenHome', needs: ['wheels'] },
  { who: 'cave_girl', from: 'bakery', to: 'caveHome', needs: ['wheels'] },
  { cargo: 'fridge', from: 'shop', to: 'princessHome', needs: ['trailer'] },
  { who: 'boy', from: 'boyHome', to: 'library' },
  { cargo: 'crate', from: 'farm', to: 'cafe', needs: ['wheels', 'trailer'] },
  { who: 'boy', from: 'library', to: 'boyHome' },
  { cargo: 'sofa', from: 'shop', to: 'greenHome', needs: ['trailer'] },
  { who: 'cave_girl', from: 'caveHome', to: 'library' },
  { cargo: 'barrel', from: 'bakery', to: 'caveHome', needs: ['wheels', 'trailer'] },
  { who: 'cave_girl', from: 'library', to: 'caveHome' },
  // Skoven (kræver forlygter).
  { who: 'cave_girl', from: 'caveHome', to: 'den', needs: ['lights'] },
  { who: 'boy', from: 'boyHome', to: 'cabin', needs: ['lights'] },
  { who: 'cave_girl', from: 'den', to: 'caveHome', needs: ['lights'] },
  { cargo: 'crate', from: 'shop', to: 'cabin', needs: ['trailer', 'lights'] },
  { who: 'boy', from: 'cabin', to: 'boyHome', needs: ['lights'] },
];

const PLACES_KEYS = Object.fromEntries(Object.entries(PLACES).map(([k, v]) => [k, v.key]));
const STOP_RADIUS = 24;
const DECO_PRICE = 2; // hvor tæt bilen skal holde på ringens midte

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
    this.critters = new Critters(this);
    this.physics.add.collider(this.car, town.walls, (car, wall) => {
      const hard = Math.abs(this.car.speed) > 30 && this.time.now - this.lastBump > 300;
      if (hard) {
        sfx.bump();
        // Bilen klemmes lidt sammen, som en blød legetøjsbil.
        const s = CAR_SCALE;
        this.tweens.add({ targets: this.car, scaleX: s * 1.15, scaleY: s * 0.85, duration: 80, yoyo: true, onComplete: () => this.car.setScale(s) });
      }
      if (wall.tree) this.critters.shakeTree(wall.tree);
      this.lastBump = this.time.now;
      this.car.bump();
    });
    this.critters.addChickens(5, { x: 870, y: 270, w: 100, h: 48 });
    this.critters.addBirds([[200, 76], [560, 236], [440, 396], [696, 150], [60, 300], [380, 120]]);
    this.nextAmbient = 0;
    this.mudCollider = this.physics.add.collider(this.car, town.mudWalls, () => this.hitMud());
    this.darkCollider = this.physics.add.collider(this.car, town.darkWalls, () => this.hitDark());
    this.makeDarkness();
    for (const u of UPGRADE_ORDER) if (this.save[u]) this.installUpgrade(u, false);
    this.car.setColor(this.save.color);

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

    // Det, garagen sælger nu, svæver og drejer over garagen.
    const g = this.places.garage;
    this.garageIcon = this.add.image(g.door.x, g.top - 8, 'wheel_icon').setScale(0.6).setDepth(6000);
    this.tweens.add({ targets: this.garageIcon, y: '-=3', duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    this.updateGarageIcon();

    this.fx = new Effects(this);
    this.fx.butterflies(6, { x: 6 * TILE, y: 6 * TILE, w: 36 * TILE, h: 18 * TILE });
    this.fx.butterflies(3, { x: 51 * TILE, y: 3 * TILE, w: 13 * TILE, h: 24 * TILE });

    // Hendes eget hus: et hjerte over taget, og den pynt, hun allerede har købt.
    const home = this.places.myHome;
    const homeHeart = this.add.image(home.door.x, home.top - 4, 'heart', 4).setDepth(6000);
    this.tweens.add({ targets: homeHeart, scale: 1.25, duration: 500, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    for (let i = 0; i < Math.min(this.save.deco, HOME_DECOS.length); i++) this.placeDeco(i, false);

    this.taskIndex = this.save.taskIndex % TASKS.length;

    // Personerne står ved deres dør, eller dér hvor den sidste tur endte.
    this.people = {};
    const where = { ...HOMES };
    for (let i = 0; i < this.taskIndex; i++) if (TASKS[i].who) where[TASKS[i].who] = TASKS[i].to;
    for (const who of PEOPLE) {
      const sprite = this.add.sprite(0, 0, `char_${who}`, 0).setOrigin(0.5, 1);
      const shadow = this.add.image(0, 0, 'shadow').setAlpha(0.6);
      this.people[who] = { sprite, shadow };
      this.placePerson(who, where[who]);
    }
    // Den store ting, der venter ved døren på en fragt-opgave.
    this.cargoItem = this.add.image(0, 0, 'cargo_fridge').setOrigin(0.5, 1).setVisible(false);

    // Mellemrum eller Enter: tag opgaven, eller køb i garagen.
    // Holder hun ved garagen og har råd, køber hun; ellers tager hun opgaven.
    const press = () => {
      if (this.atHome) { this.buyDeco(); return; }
      const canBuy = this.atGarage && this.save.hearts >= this.offerFor(this.nextUpgrade()).price;
      if (canBuy) this.buyUpgrade();
      else if (this.phase === 'offer') this.acceptTask();
      else if (this.atGarage) this.buyUpgrade();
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

    this.scene.launch('Hud', { hearts: this.save.hearts });

    // Helt nyt spil: vis piletasterne, indtil bilen har kørt et stykke.
    this.needsDriveHint = this.save.hearts === 0 && this.save.taskIndex === 0;
    this.drivenSinceStart = 0;

    this.phase = 'idle';
    this.atGarage = false;
    this.lastMudHit = 0;
    this.time.delayedCall(600, () => this.offerTask());
  }

  // --- Personer og ting ---

  placePerson(who, placeName) {
    const { sprite, shadow } = this.people[who];
    const door = this.places[placeName].door;
    // Små forskydninger, så to personer ved samme dør ikke står oven i hinanden.
    const dx = (PEOPLE.indexOf(who) - 1.5) * 4;
    sprite.anims.stop();
    sprite.setTexture(`char_${who}`, 0).setPosition(door.x + dx, door.y + 2)
      .setVisible(true).setAlpha(1).setScale(1).setAngle(0).setDepth(door.y + 2);
    shadow.setPosition(door.x + dx, door.y + 1).setVisible(true).setDepth(door.y + 1);
  }

  showCargoAt(name, placeName) {
    const c = CARGO[name];
    const door = this.places[placeName].door;
    this.cargoItem.setTexture(c.key, c.frame).setPosition(door.x + 14, door.y + 3)
      .setVisible(true).setAlpha(1).setScale(1).setAngle(0).setDepth(door.y + 3);
  }

  // --- Garagen ---

  // Den første opgradering, hun ikke har endnu, eller maling, når alt andet er købt.
  nextUpgrade() {
    return UPGRADE_ORDER.find((u) => !this.save[u]) || 'paint';
  }

  nextColor() {
    return CAR_COLORS[(CAR_COLORS.indexOf(this.save.color) + 1) % CAR_COLORS.length];
  }

  // Pris og ikon for det, garagen sælger.
  offerFor(name) {
    if (name === 'paint') return { price: PAINT_PRICE, icon: `car_icon_${this.nextColor()}` };
    return UPGRADES[name];
  }

  missingNeeds(task) {
    return (task.needs || []).filter((u) => !this.save[u]);
  }

  updateGarageIcon() {
    const next = this.nextUpgrade();
    this.garageIcon.setTexture(this.offerFor(next).icon);
    // Maling vises kun, når hun har råd, så den ikke lokker hele tiden.
    this.garageIcon.setVisible(next !== 'paint' || this.save.hearts >= PAINT_PRICE);
  }

  // --- Opgavens faser: offer -> pickup -> deliver -> done (eller garage først) ---

  offerTask() {
    // Mangler hun en opgradering, hun ikke har råd til, springes opgaven over.
    let guard = TASKS.length;
    while (guard--) {
      const missing = this.missingNeeds(TASKS[this.taskIndex]);
      if (!missing.length) break;
      if (missing[0] === this.nextUpgrade() && this.save.hearts >= UPGRADES[missing[0]].price) break;
      this.taskIndex = (this.taskIndex + 1) % TASKS.length;
    }
    const task = TASKS[this.taskIndex];
    this.task = task;
    if (task.cargo) this.showCargoAt(task.cargo, task.from);
    const missing = this.missingNeeds(task);
    if (missing.length) {
      // Først til garagen efter det, opgaven kræver.
      this.phase = 'garage';
      this.showStopRing('garage');
      sfx.offer();
      this.events.emit('task-garage', { upgrade: missing[0], icon: UPGRADES[missing[0]].icon });
      return;
    }
    this.phase = 'offer';
    sfx.offer();
    this.showWish(task);
    this.events.emit('task-offer', task);
  }

  // Den, der venter, får en tankeboble med billedet af stedet, de gerne vil hen, og vinker.
  showWish(task) {
    const target = task.cargo ? this.cargoItem : this.people[task.who].sprite;
    const place = PLACES_KEYS[task.to];
    const pic = this.add.image(0, -2, 'houses', place);
    pic.setScale(Math.min(14 / pic.width, 13 / pic.height));
    const bubble = this.add.image(0, 0, 'bubble').setScale(1.1);
    this.wish = this.add.container(target.x, target.y - target.displayHeight - 14, [bubble, pic]).setDepth(5200).setScale(0);
    this.tweens.add({ targets: this.wish, scale: 1, duration: 300, ease: 'Back.Out' });
    this.wishBob = this.tweens.add({ targets: this.wish, y: this.wish.y - 3, duration: 700, yoyo: true, repeat: -1, ease: 'Sine.InOut', delay: 300 });
    if (!task.cargo) {
      target.setAngle(-8);
      this.waveTween = this.tweens.add({ targets: target, angle: 8, duration: 260, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  }

  hideWish() {
    if (this.waveTween) {
      this.waveTween.stop();
      this.waveTween = null;
      if (this.task.who) this.people[this.task.who].sprite.setAngle(0);
    }
    if (!this.wish) return;
    const w = this.wish;
    this.wish = null;
    this.wishBob.stop();
    this.tweens.add({ targets: w, scale: 0, duration: 200, ease: 'Back.In', onComplete: () => w.destroy() });
  }

  // Små hjerter, der stiger op fra en glad person.
  happyHearts(x, y) {
    for (let i = 0; i < 3; i++) {
      const h = this.add.image(x + (i - 1) * 6, y, 'heart', 4).setScale(0.5).setDepth(5200);
      this.tweens.add({
        targets: h, y: y - 24 - i * 4, alpha: 0, duration: 900, delay: i * 150, ease: 'Sine.Out',
        onComplete: () => h.destroy(),
      });
    }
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

  afterPickup() {
    this.car.frozen = false;
    this.phase = 'deliver';
    this.events.emit('task-picked-up', this.task);
    this.showStopRing(this.task.to);
    const goal = this.places[this.task.to];
    this.goalHeart.setPosition(goal.door.x, goal.top - 6).setVisible(true);
  }

  pickUp() {
    this.phase = 'busy';
    this.hideWish();
    this.car.frozen = true;
    this.ring.setVisible(false);
    if (this.task.cargo) {
      // Tingen hopper op på traileren.
      const spot = this.car.trailerSpot();
      this.tweens.add({
        targets: this.cargoItem,
        x: spot.x,
        y: spot.y + 4,
        duration: 500,
        ease: 'Quad.InOut',
        onComplete: () => {
          this.cargoItem.setVisible(false);
          this.car.setCargo(CARGO[this.task.cargo]);
          sfx.pickup();
          this.afterPickup();
        },
      });
      this.tweens.add({ targets: this.cargoItem, scaleY: 1.2, duration: 250, yoyo: true });
      return;
    }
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
            this.afterPickup();
          },
        });
      },
    });
  }

  dropOff() {
    this.phase = 'busy';
    this.car.frozen = true;
    this.ring.setVisible(false);
    const { who, to, cargo } = this.task;
    const door = this.places[to].door;
    if (cargo) {
      // Tingen hopper ned fra traileren og ind ad døren.
      const spot = this.car.trailerSpot();
      this.car.setCargo(null);
      const c = CARGO[cargo];
      this.cargoItem.setTexture(c.key, c.frame).setPosition(spot.x, spot.y + 4).setVisible(true)
        .setAlpha(1).setScale(1).setDepth(6000);
      this.tweens.add({
        targets: this.cargoItem,
        x: door.x,
        y: door.y,
        duration: 600,
        ease: 'Quad.InOut',
        onComplete: () => {
          this.tweens.add({ targets: this.cargoItem, alpha: 0, scale: 0.5, duration: 300, onComplete: () => this.cargoItem.setVisible(false) });
          this.giveHeart();
        },
      });
      return;
    }
    this.car.showPassenger(null);
    const { sprite } = this.people[who];
    sprite.setPosition(this.car.x, this.car.y + 4).setVisible(true).setScale(1).setAlpha(1).setDepth(this.car.y + 10);
    sprite.anims.play(`walk-${who}-up`, true);
    this.tweens.add({
      targets: sprite,
      x: door.x,
      y: door.y - 2,
      duration: 600,
      onComplete: () => {
        this.placePerson(who, to);
        this.cheer(who);
        this.happyHearts(door.x, door.y - 20);
        this.giveHeart();
      },
    });
  }

  // Personen hopper glad, når hun er kommet frem.
  cheer(who) {
    const { sprite } = this.people[who];
    this.tweens.add({ targets: sprite, y: sprite.y - 5, duration: 140, yoyo: true, repeat: 2, ease: 'Quad.Out' });
  }

  giveHeart() {
    const door = this.places[this.task.to].door;
    this.fx.confetti(door.x, door.y - 10, 18);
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
        // Alle opgaver klaret: stor fest, før de starter forfra.
        if (this.taskIndex === 0) this.bigParty();
        saveGame(this.save);
        this.events.emit('task-done', this.save.hearts);
        this.updateGarageIcon();
        this.cameras.main.flash(200, 255, 240, 200);
        this.car.frozen = false;
        this.phase = 'idle';
        this.time.delayedCall(2500, () => this.offerTask());
      },
    });
  }

  // --- Hendes eget hus ---

  placeDeco(i, withShow) {
    for (const [key, frame, x, y] of HOME_DECOS[i]) {
      const img = this.add.image(x, y, key, frame).setOrigin(0.5, 1).setDepth(y);
      if (withShow) {
        img.setScale(0);
        this.tweens.add({ targets: img, scale: 1, duration: 400, ease: 'Back.Out' });
        this.fx.confetti(x, y - 8, 12);
      }
    }
  }

  // Holder hun stille foran sit hus og har råd, vises den næste pynt, hun kan købe.
  checkHome() {
    const p = this.stopPoint('myHome');
    const near = Phaser.Math.Distance.Between(this.car.x, this.car.y, p.x, p.y) < STOP_RADIUS;
    if (!near) this.homeJustBought = false;
    const next = this.save.deco;
    const open = near && this.car.isStopped && this.phase !== 'busy' && !this.homeJustBought
      && next < HOME_DECOS.length && this.save.hearts >= DECO_PRICE;
    if (open && !this.atHome) {
      this.atHome = true;
      const [key, frame] = HOME_DECOS[next][0];
      this.events.emit('garage-open', { hearts: this.save.hearts, price: DECO_PRICE, icon: key, frame });
    } else if (!open && this.atHome) {
      this.atHome = false;
      this.events.emit('garage-close');
    }
  }

  buyDeco() {
    if (this.save.hearts < DECO_PRICE || this.save.deco >= HOME_DECOS.length) return;
    this.save.hearts -= DECO_PRICE;
    sfx.buy();
    this.placeDeco(this.save.deco, true);
    this.save.deco += 1;
    saveGame(this.save);
    this.atHome = false;
    this.homeJustBought = true;
    this.updateGarageIcon();
    this.events.emit('upgrade-bought', this.save.hearts);
  }

  // --- Garagen og opgraderingerne ---

  checkGarage() {
    const p = this.stopPoint('garage');
    const near = Phaser.Math.Distance.Between(this.car.x, this.car.y, p.x, p.y) < STOP_RADIUS;
    const next = this.nextUpgrade();
    // Efter et køb åbner garagen først igen, når bilen har været væk fra ringen.
    if (!near) this.justBought = false;
    // Maling vises kun, når hun har råd til den.
    const wanted = next !== 'paint' || this.save.hearts >= PAINT_PRICE;
    const open = near && this.car.isStopped && this.phase !== 'busy' && !this.justBought && wanted;
    if (open && !this.atGarage) {
      this.atGarage = true;
      const u = this.offerFor(next);
      this.events.emit('garage-open', { hearts: this.save.hearts, price: u.price, icon: u.icon });
    } else if (!open && this.atGarage && (!near || !wanted)) {
      this.atGarage = false;
      this.events.emit('garage-close');
    }
  }

  buyUpgrade() {
    const next = this.nextUpgrade();
    const { price } = this.offerFor(next);
    if (this.save.hearts < price) {
      this.events.emit('garage-too-poor');
      sfx.no();
      this.cameras.main.shake(120, 0.004);
      return;
    }
    this.save.hearts -= price;
    sfx.buy();
    if (next === 'paint') this.save.color = this.nextColor();
    else this.save[next] = true;
    saveGame(this.save);
    this.atGarage = false;
    this.justBought = true;
    this.installUpgrade(next, true);
    this.updateGarageIcon();
    this.events.emit('upgrade-bought', this.save.hearts);
    if (this.phase === 'garage') {
      this.ring.setVisible(false);
      this.phase = 'idle';
      this.time.delayedCall(1500, () => this.offerTask());
    }
  }

  installUpgrade(name, withShow) {
    if (name === 'wheels') {
      this.car.setWheels(true);
      this.mudCollider.active = false;
    }
    if (name === 'trailer') this.car.setTrailer(true);
    if (name === 'lights') {
      this.car.setLights(true);
      this.darkCollider.active = false;
    }
    if (name === 'paint') this.car.setColor(this.save.color);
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

  bigParty() {
    for (let i = 0; i < 5; i++) {
      this.time.delayedCall(i * 250, () => {
        this.fx.confetti(this.car.x + Phaser.Math.Between(-60, 60), this.car.y + Phaser.Math.Between(-30, 10), 30);
        sfx.heart();
      });
    }
    for (const who of PEOPLE) this.time.delayedCall(300, () => this.cheer(who));
  }

  // --- Skovens mørke ---

  makeDarkness() {
    const top = DARK_Y0 * TILE;
    const w = MAP_W * TILE;
    const h = MAP_H * TILE - top;
    this.darkTop = top;
    this.dark = this.add.renderTexture(0, top, w, h).setOrigin(0, 0).setDepth(4900);
    this.add.image(0, top - 32, 'dark_fade').setOrigin(0, 0).setDisplaySize(w, 32).setDepth(4900);
    this.cone = this.make.image({ key: 'light_cone', add: false }).setOrigin(40 / 200, 0.5);
    this.glow = this.make.image({ key: 'glow', add: false });
    // Ildfluer, der blinker i mørket.
    for (let i = 0; i < 40; i++) {
      const f = this.add.circle(Phaser.Math.Between(16, w - 16), Phaser.Math.Between(top + 16, top + h - 8), 1, 0xfff27a)
        .setDepth(4950).setAlpha(0);
      this.tweens.add({
        targets: f, alpha: 1, duration: 600, yoyo: true, repeat: -1,
        delay: Phaser.Math.Between(0, 4000), repeatDelay: Phaser.Math.Between(800, 3000),
      });
      this.tweens.add({ targets: f, x: f.x + Phaser.Math.Between(-20, 20), y: f.y + Phaser.Math.Between(-12, 12), duration: 3000, yoyo: true, repeat: -1, ease: 'Sine.InOut' });
    }
  }

  drawDarkness() {
    const top = this.darkTop;
    const cam = this.cameras.main.worldView;
    if (cam.bottom < top) return; // mørket er ikke på skærmen
    this.dark.clear();
    this.dark.fill(0x0a0f24, 0.78);
    // Lamper ved husene i skoven.
    for (const name of ['cabin', 'den']) {
      const d = this.places[name].door;
      this.dark.erase(this.glow, d.x, d.y - top + 4);
    }
    if (this.car.hasLights) {
      this.cone.setRotation(this.car.heading);
      this.dark.erase(this.cone, this.car.x, this.car.y - top);
    }
  }

  // Uden forlygter tør bilen ikke køre ind i mørket: den stopper, og en lygte blinker over den.
  hitDark() {
    this.car.bump();
    if (this.time.now - (this.lastDarkHit || 0) < 800) return;
    this.lastDarkHit = this.time.now;
    sfx.no();
    const icon = this.add.image(this.car.x, this.car.y - 22, 'lights_icon').setDepth(6000);
    this.tweens.add({ targets: icon, y: icon.y - 8, alpha: 0, delay: 500, duration: 500, onComplete: () => icon.destroy() });
  }

  honk() {
    sfx.horn();
    this.car.honk();
    // Folk tæt på bilen hopper og vinker.
    for (const who of PEOPLE) {
      const { sprite } = this.people[who];
      if (!sprite.visible || this.tweens.isTweening(sprite)) continue;
      if (Phaser.Math.Distance.Between(sprite.x, sprite.y, this.car.x, this.car.y) < 70) this.cheer(who);
    }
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
    this.checkHome();
    sfx.engine(this.car.speed);
    this.drawDarkness();
    this.critters.update(time, this.car);
    // Lyde i baggrunden: fugle om dagen, græshopper i skoven.
    if (time > this.nextAmbient) {
      const inForest = this.car.y > DARK_Y0 * TILE;
      if (inForest) sfx.cricket(); else sfx.chirp();
      this.nextAmbient = time + (inForest ? Phaser.Math.Between(400, 1400) : Phaser.Math.Between(2500, 6000));
    }
    this.fx.trail(this.car, this.groundAt(this.car.x, this.car.y));
    if (this.needsDriveHint) {
      this.drivenSinceStart += Math.abs(this.car.speed) * dt;
      // Hjælpen vises, når hun har taget den første opgave, og forsvinder efter lidt kørsel.
      const show = this.phase === 'pickup' && this.drivenSinceStart < 60;
      if (show !== this.hintShown) {
        this.hintShown = show;
        this.events.emit('show-arrows-hint', show);
      }
      if (this.drivenSinceStart >= 60) this.needsDriveHint = false;
    }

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
