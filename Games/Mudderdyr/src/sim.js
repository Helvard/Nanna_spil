// Spillets regler uden grafik, så de også kan køres af test/balance.mjs.
// Scenen kalder step(dt) og viser det, der ligger i events.
import { TOWERS, ANIMALS, LEVELS, SHEETS, RETRY_BONUS, RAIN_NEED } from './data.js';
import { makePath } from './path.js';

export class Sim {
  constructor(levelIndex, unlocked) {
    this.level = LEVELS[levelIndex];
    this.unlocked = unlocked;
    this.paths = this.level.paths.map(makePath);
    this.drops = this.level.start;
    this.sheets = SHEETS;
    this.wave = 0;            // næste bølge (eller den, der kører)
    this.running = false;
    this.done = false;
    this.retries = 0;
    this.animals = [];
    this.shots = [];
    this.queue = [];
    this.towers = this.level.spots.map(() => null);
    this.rainCharge = 0;
    this.rainLeft = 0;
    this.events = [];
    this.nextId = 1;
  }

  emit(type, data = {}) { this.events.push({ type, ...data }); }

  // --- Det, spilleren kan gøre ---
  cost(type) { return TOWERS[type].levels[0].cost; }
  upgradeCost(i) {
    const t = this.towers[i];
    return t && t.level < TOWERS[t.type].levels.length - 1 ? TOWERS[t.type].levels[t.level + 1].cost : null;
  }
  build(i, type) {
    if (this.towers[i] || !this.unlocked.towers.includes(type) || this.drops < this.cost(type)) return false;
    const [x, y] = this.level.spots[i];
    this.drops -= this.cost(type);
    this.towers[i] = { i, type, level: 0, x, y, cool: 0.2, paid: this.cost(type) };
    this.emit('build', { i });
    return true;
  }
  upgrade(i) {
    const c = this.upgradeCost(i);
    if (c === null || this.drops < c) return false;
    this.drops -= c;
    this.towers[i].paid += c;
    this.towers[i].level++;
    this.emit('upgrade', { i });
    return true;
  }
  remove(i) {
    const t = this.towers[i];
    if (!t) return false;
    this.drops += t.paid;      // alt tilbage: hun skal turde prøve sig frem
    this.towers[i] = null;
    this.emit('remove', { i });
    return true;
  }
  startWave() {
    if (this.running || this.done) return false;
    this.running = true;
    this.time = 0;
    this.queue = [];
    for (const [type, n, gap, start, path = 0] of this.level.waves[this.wave])
      for (let k = 0; k < n; k++) this.queue.push({ type, path, t: start + k * gap });
    this.queue.sort((a, b) => a.t - b.t);
    this.emit('waveStart');
    return true;
  }
  get rainReady() { return this.unlocked.rain && this.rainCharge >= RAIN_NEED; }
  rain() {
    if (!this.rainReady || !this.running) return false;
    this.rainCharge = 0;
    this.rainLeft = 3;
    this.rainTick = 0;
    this.emit('rain');
    return true;
  }
  poke(id) {                   // klik på et dyr: et lille plask
    const a = this.animals.find((x) => x.id === id);
    if (!a || (a.pokeCool || 0) > 0) return false;
    a.pokeCool = 0.8;
    this.hurt(a, 0.5);
    return true;
  }

  // --- Tidens gang ---
  step(dt) {
    if (!this.running) { this.shots.length = 0; return; }
    this.time += dt;
    while (this.queue.length && this.queue[0].t <= this.time) this.spawn(this.queue.shift());

    if (this.rainLeft > 0) {
      this.rainLeft -= dt;
      this.rainTick -= dt;
      if (this.rainTick <= 0) {
        this.rainTick = 0.5;
        for (const a of [...this.animals]) this.hurt(a, 1.5);
      }
    }

    for (const a of this.animals) {
      a.slow = Math.max(0, a.slow - dt);
      a.pokeCool = Math.max(0, (a.pokeCool || 0) - dt);
      a.d += a.speed * (a.slow > 0 ? 1 - TOWERS.sheep.slow : 1) * dt;
      const p = this.paths[a.path].at(a.d);
      a.x = p.x; a.y = p.y;
      if (a.d >= this.paths[a.path].length) { a.gone = true; this.sheets--; this.emit('leak', { a, left: Math.max(0, this.sheets) }); }
    }
    this.animals = this.animals.filter((a) => !a.gone);
    if (this.sheets <= 0) return this.retry();

    for (const t of this.towers) if (t) this.fire(t, dt);
    for (const s of this.shots) this.fly(s, dt);
    this.shots = this.shots.filter((s) => !s.hit);

    if (!this.queue.length && !this.animals.length) this.endWave();
  }

  spawn({ type, path }) {
    const def = ANIMALS[type];
    const hp = def.secret ? this.level.secretHp : Math.round(def.hp * (1 + this.level.grow * this.wave));
    const p = this.paths[path].at(0);
    const a = { id: this.nextId++, type, path, d: 0, x: p.x, y: p.y, hp, max: hp, speed: def.speed, slow: 0 };
    this.animals.push(a);
    this.emit('spawn', { a });
  }

  hurt(a, dmg) {
    if (a.gone) return;
    a.hp -= dmg;
    if (a.hp > 0) return this.emit('hit', { a });
    a.gone = true;
    this.animals = this.animals.filter((x) => x !== a);
    const drops = ANIMALS[a.type].drops;
    this.drops += drops;
    if (this.unlocked.rain) this.rainCharge = Math.min(RAIN_NEED, this.rainCharge + 1);
    this.emit('clean', { a, drops });
  }

  fire(t, dt) {
    t.cool -= dt;
    if (t.cool > 0) return;
    const def = TOWERS[t.type], lv = def.levels[t.level];
    const near = this.animals.filter((a) => a.x > -10 && a.y > -10 && a.y < 610 && Math.hypot(a.x - t.x, a.y - t.y) <= def.range);
    if (!near.length) return;
    t.cool = lv.every;
    if (t.type === 'octo') {
      this.emit('pulse', { t });
      for (const a of near) this.hurt(a, lv.dmg);
      return;
    }
    // Fåret går efter dem, der ikke allerede er langsomme. Ellers den forreste.
    const left = (a) => this.paths[a.path].length - a.d;
    const pick = (list) => list.reduce((b, a) => (left(a) < left(b) ? a : b));
    const fresh = t.type === 'sheep' ? near.filter((a) => a.slow <= 0.3) : near;
    const target = pick(fresh.length ? fresh : near);
    this.shots.push({ id: this.nextId++, t, type: t.type, target, x: t.x, y: t.y - 20, dmg: lv.dmg, slowFor: lv.slowFor, speed: t.type === 'elephant' ? 420 : 300 });
    this.emit('shoot', { t, target });
  }

  fly(s, dt) {
    if (!s.target.gone) { s.tx = s.target.x; s.ty = s.target.y - 10; }
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), go = s.speed * dt;
    if (d > go) { s.x += dx / d * go; s.y += dy / d * go; return; }
    s.hit = true; s.x = s.tx; s.y = s.ty;
    this.emit('splash', { s });
    const splash = TOWERS[s.type].splash;
    const struck = splash ? this.animals.filter((a) => Math.hypot(a.x - s.x, a.y - 10 - s.y) <= splash) : s.target.gone ? [] : [s.target];
    for (const a of struck) {
      if (s.slowFor) a.slow = Math.max(a.slow, s.slowFor);
      this.hurt(a, s.dmg);
    }
  }

  retry() {
    this.retries++;
    this.running = false;
    this.animals = []; this.shots = []; this.queue = [];
    this.rainLeft = 0;
    this.drops += RETRY_BONUS;
    this.sheets = SHEETS;
    this.emit('retry');
  }

  endWave() {
    this.running = false;
    this.shots = [];
    this.rainLeft = 0;
    this.wave++;
    if (this.wave < this.level.waves.length) {
      this.drops += 2;
      this.emit('waveEnd', { drops: 2 });
    } else {
      this.done = true;
      this.stars = this.retries ? 1 : this.sheets === SHEETS ? 3 : this.sheets >= 3 ? 2 : 1;
      this.emit('win', { stars: this.stars });
    }
  }
}
