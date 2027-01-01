// Selve løbet: biler, fart, sammenstød og placeringer. Ingen grafik, så test/balance.mjs kan køre tusind løb på et øjeblik.
import { WW, WH, HALF, HELP } from './data.js';
import { makeTrack, turn } from './track.js';

const WALL = HALF + 74;                          // længere væk fra vejen kan man ikke komme
const LONG = 96;                                 // plads mellem bilerne i startopstillingen
export const speedOf = (motor) => 235 + motor * 19;

export class Race {
  // car: { motor, daek, turbo } er trin 0-3. help: 0-12, så meget lettere er modstanderne (HELP i data.js). solid: [{ x, y, r }], træer og sten
  constructor(def, car, { help = 0, solid = [], random = Math.random } = {}) {
    Object.assign(this, { def, solid, random, track: makeTrack(def.pts), time: 0, going: false, events: [], over: false });
    const T = this.track, L = T.length;
    this.pads = def.pads.map(([d, s]) => ({ d: d * L, side: s * HALF }));
    this.slips = def.slip.map(([d, s]) => ({ d: d * L, side: s * HALF, r: 34 }));
    for (const q of [...this.pads, ...this.slips]) Object.assign(q, T.at(q.d, q.side));
    const grid = (i, o) => {                     // to og to, Nanna bagerst
      const d = -46 - Math.floor(i / 2) * LONG - (i % 2) * 42, side = i % 2 ? 30 : -30, p = T.at(d, side);
      return { x: p.x, y: p.y, a: p.a, vx: 0, vy: 0, speed: 0, d: T.wrap(d), total: d, side, boost: 0, turbo: 0, slipT: 0, finish: 0, steer: 0, off: false, ...o };
    };
    this.rivals = def.rivals.map((who, i) => grid(i, { who, max: def.fart[i] * (1 - help * HELP.step), grip: 1.5, lane: [-24, 22, 0][i], phase: random() * 6.28, delay: 0.2 + random() * 0.5 }));
    this.player = grid(3, { who: 'nanna', me: true, max: speedOf(car.motor), grip: car.daek, turbo: 1 + car.turbo });
    this.cars = [...this.rivals, this.player];
  }
  start() { this.going = true; }
  say(type, car, o = {}) { this.events.push({ type, car, ...o }); }

  // input: { x, y } som joysticket, hver -1 til 1
  step(dt, input = { x: 0, y: 0 }) {
    if (!this.going) return;
    this.time += dt;
    const p = this.player;
    for (const c of this.cars) {
      let want = null, gas = 0;
      if (c.me && !c.finish) {
        const m = Math.hypot(input.x, input.y);
        if (m > 0.15) {
          want = Math.atan2(input.y, input.x); gas = Math.min(1, 0.45 + m * 0.7);
          // Lidt hjælp: peger hun nogenlunde den rigtige vej, trækkes bilen mod midten af vejen længere fremme
          const t = this.track.at(c.d + 120, c.side * 0.35), q = turn(want, Math.atan2(t.y - c.y, t.x - c.x));
          if (Math.abs(q) < 1.2) want += q * 0.6;
        }
      } else if (this.time > (c.delay || 0)) {
        const t = this.track.at(c.d + 95, (c.lane || 0) + Math.sin(this.time * 0.7 + (c.phase || 0)) * 14);
        want = Math.atan2(t.y - c.y, t.x - c.x); gas = c.finish ? 0.7 : 1;
      }
      this.drive(c, want, gas, dt);
    }
    this.bump();
    for (const c of this.cars) this.place(c, dt);
    if (p.finish && !this.over) { this.over = true; this.say('over', p); }
  }

  drive(c, want, gas, dt) {
    let top = c.max;
    if (!c.me && !this.player.finish) {          // feltet holdes lidt samlet, men ikke mere, end at opgraderinger kan mærkes
      const gap = c.total - this.player.total;
      top *= gap > 0 ? 1 - Math.min(0.14, gap / 4500) : 1 + Math.min(0.03, -gap / 9000);
    }
    if (c.off) top *= 0.56 + c.grip * 0.09;
    if (c.slipT > 0) top *= 0.55 + c.grip * 0.1;
    if (c.boost > 0) top *= 1.42;
    c.boost = Math.max(0, c.boost - dt); c.slipT = Math.max(0, c.slipT - dt);
    c.steer = 0;
    if (want !== null) {
      const q = turn(c.a, want), rate = (3.3 + c.grip * 0.45) * dt;
      c.steer = Math.max(-1, Math.min(1, q * 2));
      c.a += Math.max(-rate, Math.min(rate, q));
      if (Math.abs(q) > 1.1) gas *= 0.6;         // skarpe sving tager farten
    }
    const goal = top * gas;
    c.speed += c.speed < goal ? Math.min(goal - c.speed, (c.boost > 0 ? 620 : 250) * dt) : Math.max(goal - c.speed, -330 * dt);
    const hold = 1 - Math.exp(-(c.slipT > 0 ? 2.5 : 6 + c.grip * 1.6) * dt);   // dækkene: hvor hurtigt bilen følger næsen
    c.vx += (Math.cos(c.a) * c.speed - c.vx) * hold; c.vy += (Math.sin(c.a) * c.speed - c.vy) * hold;
    c.x += c.vx * dt; c.y += c.vy * dt;
  }

  bump() {
    for (let i = 0; i < this.cars.length; i++) for (let j = i + 1; j < this.cars.length; j++) {
      const a = this.cars[i], b = this.cars[j], dx = b.x - a.x, dy = b.y - a.y, e = Math.hypot(dx, dy) || 1, R = 46;
      if (e >= R) continue;
      const k = (R - e) / 2 / e;
      a.x -= dx * k; a.y -= dy * k; b.x += dx * k; b.y += dy * k;
      if (a.me || b.me) this.say('bump', a, { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });
    }
    for (const c of this.cars) for (const s of this.solid) {
      const dx = c.x - s.x, dy = c.y - s.y, e = Math.hypot(dx, dy) || 1, R = s.r + 20;
      if (e >= R) continue;
      c.x = s.x + (dx / e) * R; c.y = s.y + (dy / e) * R; c.speed = Math.min(c.speed, 130);
      if (c.me) this.say('tree', c, { s });
    }
  }

  place(c) {
    const T = this.track, n = T.near(c.x, c.y, c.d);
    if (Math.abs(n.side) > WALL) {               // en blød, usynlig væg: hun kan ikke køre væk eller skyde genvej
      const q = T.at(n.d, Math.sign(n.side) * WALL); c.x = q.x; c.y = q.y; c.speed = Math.min(c.speed, 140);
    }
    c.x = Math.max(30, Math.min(WW - 30, c.x)); c.y = Math.max(40, Math.min(WH - 24, c.y));
    let dd = n.d - c.d; if (dd > T.length / 2) dd -= T.length; if (dd < -T.length / 2) dd += T.length;
    const lap = this.lap(c);
    c.back = dd < -0.2 ? (c.back || 0) + 1 : dd > 0.2 ? 0 : c.back || 0;       // billeder i træk den forkerte vej
    c.total += dd; c.d = n.d; c.side = n.side; c.off = Math.abs(n.side) > HALF + 6;
    if (c.total >= this.def.laps * T.length && !c.finish) { c.finish = this.time; this.say('finish', c); } else if (this.lap(c) > lap && this.lap(c) > (c.best || 0) && c.total > 0) { c.best = this.lap(c); this.say('lap', c); }
    for (const q of this.pads) if (Math.hypot(c.x - q.x, c.y - q.y) < 46) { if (c.boost < 0.5) this.say('pad', c); c.boost = Math.max(c.boost, 0.75); }
    for (const q of this.slips) if (Math.hypot(c.x - q.x, c.y - q.y) < q.r + 12) { if (!c.slipT) this.say('slip', c); c.slipT = 0.35; }
  }
  lap(c) { return Math.max(0, Math.min(this.def.laps - 1, Math.floor(c.total / this.track.length))); }

  turbo() {
    const p = this.player;
    if (!this.going || p.finish || p.turbo < 1 || p.boost > 0.3) return false;
    p.turbo--; p.boost = 1.5; this.say('turbo', p); return true;
  }
  order() { return [...this.cars].sort((a, b) => (a.finish && b.finish ? a.finish - b.finish : a.finish ? -1 : b.finish ? 1 : b.total - a.total)); }
  rank(c = this.player) { return this.order().indexOf(c); }        // 0 er førstepladsen
}
