// Spillets regler uden grafik, så de også kan køres af test/balance.mjs.
// Scenen kalder step(dt) og viser det, der ligger i events.
import { TOWERS, ANIMALS, LEVELS, ENDLESS, endlessWave, endlessGrow, SHEETS, RETRY_BONUS, RAIN_NEED, WIND_NEED, WIND_PUSH } from './data.js';
import { makePath } from './path.js';

export class Sim {
  constructor(levelIndex, unlocked) {        // 'endless' er banen uden slutning
    this.level = levelIndex === 'endless' ? ENDLESS : LEVELS[levelIndex];
    this.unlocked = unlocked;
    this.paths = this.level.paths.map(makePath);
    this.drops = this.level.start;
    this.sheets = SHEETS;
    this.wave = 0;            // næste bølge (eller den, der kører)
    this.running = false;
    this.done = false;
    this.retries = 0;
    this.tries = 0;           // omkampe i træk på den samme bølge
    this.animals = [];
    this.shots = [];
    this.zones = [];          // skum og vandpytter, der ligger på stien
    this.queue = [];
    this.towers = this.level.spots.map(() => null);
    this.rainCharge = RAIN_NEED;   // skyen er sjov: hun skal ikke vente på den
    this.windCharge = WIND_NEED;
    this.rainLeft = 0;
    this.events = [];
    this.nextId = 1;
  }

  emit(type, data = {}) { this.events.push({ type, ...data }); }

  // --- Det, spilleren kan gøre ---
  cost(type) { return TOWERS[type].levels[0].cost; }
  // Det, dyret kan blive til: [] når det er færdigt, én opgradering, og til sidst to retninger at vælge imellem.
  upgrades(i) {
    const t = this.towers[i];
    return !t || t.level > 1 ? [] : t.level ? TOWERS[t.type].forks : [TOWERS[t.type].levels[1]];
  }
  build(i, type) {
    if (this.towers[i] || !this.unlocked.towers.includes(type) || this.drops < this.cost(type)) return false;
    const [x, y] = this.level.spots[i], def = TOWERS[type];
    this.drops -= this.cost(type);
    this.towers[i] = { i, type, level: 0, fork: 0, x, y, cool: 0.2, paid: this.cost(type), st: { ...def, ...def.levels[0] } };   // st = det, dyret kan lige nu
    this.emit('build', { i });
    return true;
  }
  upgrade(i, fork = 0) {
    const u = this.upgrades(i)[fork], t = this.towers[i];
    if (!u || this.drops < u.cost) return false;
    this.drops -= u.cost;
    t.paid += u.cost;
    t.level++; t.fork = fork;
    t.st = { ...TOWERS[t.type], ...u };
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
  waveAt(n) { return this.level.endless ? endlessWave(n) : this.level.waves[n]; }
  startWave() {
    if (this.running || this.done) return false;
    this.running = true;
    this.time = 0;
    this.queue = [];
    for (const [type, n, gap, start, path = 0] of this.waveAt(this.wave))
      for (let k = 0; k < n; k++) {
        const t = start + k * gap, [kid, kids, after] = ANIMALS[type].brood || [null, 0];
        this.queue.push({ type, path, t });
        for (let j = 1; j <= kids; j++) this.queue.push({ type: kid, path, t: t + 0.3 + j * after });
      }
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
  get windReady() { return this.unlocked.wind && this.windCharge >= WIND_NEED; }
  wind() {                     // et stort pust: alle dyr glider tilbage ad stien
    if (!this.windReady || !this.running) return false;
    this.windCharge = 0;
    for (const a of this.animals) a.back = ANIMALS[a.type].secret ? WIND_PUSH / 2 : WIND_PUSH;
    this.emit('wind');
    return true;
  }
  poke(id) {                   // klik på et dyr: et lille plask
    const a = this.animals.find((x) => x.id === id);
    if (!a || a.under || (a.pokeCool || 0) > 0) return false;
    a.pokeCool = 0.8;
    this.hurt(a, 0.5);
    return true;
  }

  // --- Tidens gang ---
  step(dt) {
    if (!this.running) { this.shots.length = 0; this.zones.length = 0; return; }
    this.time += dt;
    while (this.queue.length && this.queue[0].t <= this.time) this.spawn(this.queue.shift());

    if (this.rainLeft > 0) {
      this.rainLeft -= dt;
      this.rainTick -= dt;
      if (this.rainTick <= 0) {
        this.rainTick = 0.5;
        for (const a of [...this.animals]) this.hurt(a, 1.5 + this.level.grow * this.wave, true);
      }
    }

    for (const a of this.animals) {
      a.slow = Math.max(0, a.slow - dt);
      a.pokeCool = Math.max(0, (a.pokeCool || 0) - dt);
      a.roll = Math.max(0, a.roll - dt);
      a.pushCool = Math.max(0, a.pushCool - dt);
      const left = this.paths[a.path].length - a.d;
      if (ANIMALS[a.type].digs && (a.dig -= dt) <= 0 && (a.under || left > 160)) { a.under = !a.under; a.dig = a.under ? 1.5 : 2.6; this.emit('dig', { a }); }
      if (a.back > 0) { const go = Math.min(a.back, 260 * dt); a.back -= go; a.d = Math.max(0, a.d - go); }
      else a.d += a.speed * (a.slow > 0 ? 1 - a.slowBy : 1) * (a.roll > 0 ? 2.1 : 1) * dt;
      const p = this.paths[a.path].at(a.d);
      a.x = p.x; a.y = p.y;
      if (a.d >= this.paths[a.path].length) { a.gone = true; this.sheets--; this.emit('leak', { a, left: Math.max(0, this.sheets) }); }
    }
    this.animals = this.animals.filter((a) => !a.gone);
    if (this.sheets <= 0) return this.retry();

    for (const z of this.zones) {
      z.life -= dt; z.tick -= dt;
      const on = this.animals.filter((a) => !a.under && Math.hypot(a.x - z.x, a.y - z.y) <= z.r);
      for (const a of on) this.slow(a, 0.25, z.slowBy);
      if (z.tick <= 0) { z.tick = 0.5; for (const a of on) this.hurt(a, z.dmg); }
    }
    this.zones = this.zones.filter((z) => z.life > 0);
    for (const t of this.towers) if (t) this.fire(t, dt);
    for (const s of this.shots) this.fly(s, dt);
    this.shots = this.shots.filter((s) => !s.hit);

    if (!this.queue.length && !this.animals.length) this.endWave();
  }

  spawn({ type, path }, d = 0) {
    const def = ANIMALS[type], more = this.level.endless ? endlessGrow(this.wave) : 1;
    const help = Math.max(0.55, 1 - 0.12 * Math.max(0, this.tries - 1));   // driller bølgen, kommer dyrene med lidt mindre mudder
    const hp = Math.max(1, Math.round(help * (def.secret ? this.level.secretHp * more : def.hp * (more * (this.level.mud || 1) + this.level.grow * this.wave))));
    const p = this.paths[path].at(d);
    const a = { id: this.nextId++, type, path, d, x: p.x, y: p.y, hp, max: hp, speed: def.speed, slow: 0, slowBy: 0, roll: 0, back: 0, pushCool: 0, dig: 2 };
    this.animals.push(a);
    this.emit('spawn', { a });
  }

  slow(a, time, by) {
    a.slowBy = a.slow > 0 ? Math.max(a.slowBy, by) : by;
    a.slow = Math.max(a.slow, time);
  }
  hurt(a, dmg, rain) {
    if (a.gone || (a.under && !rain)) return;
    a.hp -= dmg;
    const def = ANIMALS[a.type];
    if (def.rolls && !a.rolled && a.hp > 0) { a.rolled = true; a.roll = 1.8; this.emit('roll', { a }); }
    if (a.hp > 0) return this.emit('hit', { a });
    a.gone = true;
    this.animals = this.animals.filter((x) => x !== a);
    this.drops += def.drops;
    this.rainCharge = Math.min(RAIN_NEED, this.rainCharge + 1);
    this.windCharge = Math.min(WIND_NEED, this.windCharge + 1);
    this.emit('clean', { a, drops: def.drops });
    if (def.pouch) this.spawn({ type: def.pouch, path: a.path }, a.d);
  }

  fire(t, dt) {
    t.cool -= dt;
    if (t.cool > 0) return;
    const st = t.st, left = (a) => this.paths[a.path].length - a.d;
    const near = this.animals.filter((a) => !a.under && a.x > -10 && a.x < 970 && a.y > -10 && a.y < 610 && Math.hypot(a.x - t.x, a.y - t.y) <= st.range);
    if (!near.length) return;
    t.cool = st.every;
    near.sort((a, b) => left(a) - left(b));                     // den forreste først
    if (st.act === 'pulse') {
      this.emit('pulse', { t });
      for (const a of near) this.hurt(a, st.dmg);
    } else if (st.act === 'scrub') {
      const list = near.slice(0, st.hits);
      this.emit('scrub', { t, list });
      for (const a of list) this.hurt(a, st.dmg);
    } else if (st.act === 'puddle') {
      this.emit('slap', { t });
      for (let i = 0; i < st.puddles; i++) {
        const a = near[Math.min(i, near.length - 1)], p = this.paths[a.path];
        const q = p.at(Math.min(p.length - 40, a.d + 30 - i * 75));
        this.addZone('puddle', q.x, q.y, st.zone);
      }
    } else {
      // Fåret går efter dem, der ikke allerede er langsomme
      const fresh = st.slowFor ? near.filter((a) => a.slow <= 0.3) : near, list = fresh.length ? fresh : near;
      for (let i = 0; i < st.shots; i++) {
        const target = list[i % list.length];
        this.shots.push({ id: this.nextId++, t, type: t.type, st, target, x: t.x + (i - (st.shots - 1) / 2) * 16, y: t.y - 20, speed: st.speed });
        this.emit('shoot', { t, target });
      }
    }
  }
  addZone(kind, x, y, z) {
    const o = { ...z, id: this.nextId++, kind, x, y, max: z.life, tick: 0.3 };
    this.zones.push(o);
    this.emit('zone', { z: o });
  }

  fly(s, dt) {
    if (!s.target.gone) { s.tx = s.target.x; s.ty = s.target.y - 10; }
    const dx = s.tx - s.x, dy = s.ty - s.y, d = Math.hypot(dx, dy), go = s.speed * dt;
    if (d > go) { s.x += dx / d * go; s.y += dy / d * go; return; }
    s.hit = true; s.x = s.tx; s.y = s.ty;
    this.emit('splash', { s });
    const { splash, slowFor, slowBy, push, zone, dmg } = s.st;
    const struck = splash ? this.animals.filter((a) => !a.under && Math.hypot(a.x - s.x, a.y - 10 - s.y) <= splash) : s.target.gone ? [] : [s.target];
    if (zone) this.addZone('foam', s.x, s.y + 10, zone);
    for (const a of struck) {
      if (slowFor) this.slow(a, slowFor, slowBy);
      if (push && !a.pushCool) { a.back = ANIMALS[a.type].secret ? push / 3 : push; a.pushCool = 2.5; }   // ikke hele tiden, ellers kommer de aldrig frem
      this.hurt(a, dmg);
    }
  }

  retry() {
    this.running = false;
    this.animals = []; this.shots = []; this.queue = []; this.zones = [];
    if (this.level.endless) { this.done = true; this.rainLeft = 0; this.emit('end', { waves: this.wave }); return; }
    this.retries++; this.tries++;
    this.rainLeft = 0;
    this.drops += RETRY_BONUS;
    this.sheets = SHEETS;
    this.emit('retry');
  }

  endWave() {
    this.running = false;
    this.shots = []; this.zones = [];
    this.rainLeft = 0;
    this.wave++; this.tries = 0;
    if (this.level.endless || this.wave < this.level.waves.length) {
      this.drops += 2;
      this.emit('waveEnd', { drops: 2 });
    } else {
      this.done = true;
      this.stars = this.retries ? 1 : this.sheets === SHEETS ? 3 : this.sheets >= 3 ? 2 : 1;
      this.emit('win', { stars: this.stars });
    }
  }
}
