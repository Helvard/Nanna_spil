// Løbet: starten, de fire biler, skærmen omkring og skamlen bagefter.
import { W, H, WW, WH, TRACKS, COLORS, RIVAL_COLORS, PRIZE, HELP } from '../data.js';
import { S, k, img, head, num, panel, canvas, setupCamera, Bits, CONFETTI, okHint, moveHint, steering, setHandlers, leave, enter, turboButton, watchSpeed } from '../ui.js';
import { Race } from '../sim.js';
import { drawTrack, placeDeco } from '../ground.js';
import { carTexture } from '../art.js';
import { makeTrack } from '../track.js';
import { save, store } from '../save.js';
import { play, engine, startMusic } from '../sfx.js';
import { canBuy } from './MapScene.js';

const HUD = 9000, Z = 0.66;                       // Z: bilernes størrelse på vejen
const DUST = { beach: 0xfff0c0, desert: 0xf7d9a0, snow: 0xffffff, space: 0xcabfff, candy: 0xfff0f6 };

export default class RaceScene extends Phaser.Scene {
  constructor() { super('Race'); }
  create({ i = 0 } = {}) {
    setupCamera(this); enter(this); window.gemteSpil?.vis(false); turboButton(true);
    const def = TRACKS[i]; this.i = i; this.def = def;
    const deco = placeDeco(makeTrack(def.pts), def, i);
    this.race = new Race(def, save.car, { help: save.help, solid: deco.filter((d) => d.big && d.r > 20).map((d) => ({ x: d.x, y: d.y - 5, r: Math.min(17, d.r * 0.5), d })) });
    canvas(this, 'bane', WW, WH, (c) => drawTrack(c, this.race, def, deco, i));
    for (const d of deco) if (d.big) { d.img = img(this, d.x, d.y, d.name + (d.n % 3), 1, d.y).setOrigin(0.5, 92 / 106); }
    const p = [-94, 94].map((q) => this.race.track.at(0, q)).sort((a, b) => a.y - b.y)[0]; img(this, p.x, p.y + 12, 'startFlag', 1, p.y + 12).setOrigin(0.3, 0.94);        // flaget står bag vejen, så det ikke dækker bilerne
    this.bits = new Bits(this, 90);
    this.cars = this.race.cars.map((c) => {
      const parts = c.me ? save.car : { motor: Math.min(3, Math.round(i / 2.5)), daek: Math.min(3, Math.round(i / 3)), turbo: 0 };
      const s = { c, rank: 0, dust: 0, glad: 0 };
      s.shadow = img(this, c.x, c.y, 'carShadow', Z, 1); s.car = this.add.image(c.x, c.y, carTexture(this, S, c.me ? COLORS[save.color] : RIVAL_COLORS[c.who], parts, Z)).setScale(k());
      s.head = head(this, c.x, c.y, c.who, 0.84);
      return s;
    });
    this.me = this.cars[3];
    this.ring = this.add.graphics().setDepth(0.5); this.ring.lineStyle(5, 0xffffff, 0.75).strokeCircle(0, 0, 46);        // så hun kan finde sin egen bil
    this.helper = img(this, 0, 0, 'arrow', 1, 6000).setVisible(false);
    this.hud();
    this.state = 'start'; this.t = 0; this.lamp = -1; this.still = 0; this.drove = 0; this.bumped = 0; this.lastRank = 3; this.cam = null;
    this.look(0, true);
    startMusic(true);
    setHandlers({ ok: () => this.ok(), back: () => { this.quit(); }, fun: () => { play('honk'); this.me.glad = 1; }, tap: () => this.state === 'podium' && (this.ok(), true) });
    this.events.once('shutdown', () => { engine(null); turboButton(false); });
    this.input.on('pointerdown', () => { if (!window.controller.direct && this.state === 'podium') this.ok(); });
  }
  fix(o) { return o.setScrollFactor(0); }          // sidder fast på skærmen
  hud() {
    const f = (o) => this.fix(o);
    // rækkefølgen lige nu, med førstepladsen til venstre
    f(panel(this, 480, 40, 300, 62, { depth: HUD, r: 26 }));
    this.faces = this.cars.map((s) => ({ s, img: f(head(this, 480, 40, s.c.who, 0.82, HUD + 2)), x: 0 }));
    this.pin = f(this.add.graphics().setDepth(HUD + 1)); this.pin.fillStyle(0xffd23e, 1).fillRoundedRect(-34, -27, 68, 54, 16);
    f(panel(this, 862, 40, this.def.laps * 38 + 26, 54, { depth: HUD }));
    this.flags = Array.from({ length: this.def.laps }, (_, q) => f(img(this, 862 + (q - (this.def.laps - 1) / 2) * 38, 40, 'flagLapOff', 1, HUD + 1)));
    this.rockets = Array.from({ length: this.race.player.turbo }, (_, q) => f(img(this, 52 + q * 66, H - 42, 'rocket', 1, HUD + 1)));
    f(panel(this, 52 + ((this.rockets.length - 1) * 66) / 2, H - 42, this.rockets.length * 66 + 18, 58, { depth: HUD }));
    this.lamps = [0, 1, 2].map((q) => f(img(this, 480 + (q - 1) * 92, 150, 'lampOff', 1, HUD + 5)));
    this.lampBox = f(panel(this, 480, 150, 290, 96, { fill: 0x4a4352, line: 0x2a2630, depth: HUD + 4, r: 30 }));
    this.moveTip = f(img(this, 480, 530, moveHint(), 1, HUD + 5)).setVisible(!save.steered);
    this.turboTip = f(img(this, 52 + ((this.rockets.length - 1) * 66) / 2, H - 100, okHint(), 0.72, HUD + 5)).setVisible(false);
  }
  quit() { if (this.state !== 'podium') { play('open'); leave(this, 'Map', { at: this.i }); } else this.ok(); }
  ok() {
    if (this.state === 'podium') { if (this.ready) this.next(); return; }
    if (this.state !== 'race') { play('honk'); this.me.glad = 0.6; return; }
    if (this.race.turbo()) this.rockets[this.race.player.turbo].setFrame('rocketOff'); else if (!this.race.player.boost) play('honk');
  }

  update(_, ms) {
    const dt = Math.min(ms, 50) / 1000; this.t += dt; watchSpeed(ms);
    if (this.state === 'start') this.countdown();
    const st = steering();
    if (this.state === 'race' && (st.x || st.y)) { this.drove = (this.drove || 0) + dt; if (this.drove > 2.5 && !save.steered) { save.steered = true; store(); this.tweens.add({ targets: this.moveTip, alpha: 0, duration: 400 }); } }
    for (let left = dt; left > 1e-6; left -= 1 / 60) this.race.step(Math.min(left, 1 / 60), st);        // faste små skridt, også når billedet hakker
    for (const e of this.race.events.splice(0)) this.event(e);
    for (const s of this.cars) this.drawCar(s, dt);
    this.look(dt);
    this.order(dt);
    const p = this.race.player;
    if (this.state === 'race') {
      engine(Math.min(1, p.speed / 330));
      this.turboTip.setVisible(!save.runs && p.turbo > 0 && this.race.time > 6).setScale(k(0.72 + 0.05 * Math.sin(this.t * 7)));
      // står hun stille eller kører den forkerte vej, viser en pil den rigtige
      this.still = p.back > 25 || p.speed < 40 ? this.still + dt : 0;
      const show = this.still > 1.4; this.helper.setVisible(show);
      if (show) { const q = this.race.track.at(p.d + 130), a = Math.atan2(q.y - p.y, q.x - p.x), r = 86 + Math.sin(this.t * 8) * 7; this.helper.setPosition(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r).setRotation(a); }
    }
    this.bits.update(dt);
  }
  countdown() {
    const n = Math.floor((this.t - 0.7) / 0.8);
    if (n === this.lamp || n < 0) return;
    this.lamp = n;
    if (n < 2) { play('light'); this.lamps[n].setFrame('lampRed'); return; }
    play('go'); this.lamps.forEach((l) => l.setFrame('lampGreen')); this.state = 'race'; this.race.start();
    this.tweens.add({ targets: [...this.lamps, this.lampBox], alpha: 0, delay: 650, duration: 300 });
  }
  event({ type, car, s, x, y }) {
    const me = car.me, seen = Math.abs(car.x - this.cam.x - W / 2) < W / 2 + 60 && Math.abs(car.y - this.cam.y - H / 2) < H / 2 + 60;
    if (type === 'bump' && this.t > (this.bumped || 0)) { this.bumped = this.t + 0.35; play('bump'); this.bits.burst('star', x, y, 3, { speed: 90, life: 0.4, size: 0.7 }); }
    if (type === 'tree') { play('tree'); if (s.d.img && !this.tweens.isTweening(s.d.img)) { this.tweens.add({ targets: s.d.img, angle: 6, duration: 60, yoyo: true, repeat: 2, onComplete: () => s.d.img.setAngle(0) }); this.bits.burst(this.def.theme === 'snow' ? 'dust' : 'leaf', s.x, s.y - 34, 7, { speed: 70, life: 0.9 }); } }
    if (type === 'pad' && seen) { if (me) play('pad'); this.cars.find((q) => q.c === car).glad = 0.9; }
    if (type === 'slip' && seen) { if (me) play('slip'); this.bits.burst('drop', car.x, car.y, 8, { speed: 130, life: 0.45, g: 380, tint: { farm: 0x8f6540, forest: 0x8f6540, candy: 0xb26b42, space: 0x54e0a8 }[this.def.theme] || 0x9fdcf5 }); }
    if (type === 'turbo') { play('turbo'); this.me.glad = 1.5; }
    if (type === 'lap' && me) { play('lap'); this.bits.burst('star', car.x, car.y - 30, 10, { speed: 130 }); }
    if (type === 'over') this.finish();
  }
  drawCar(s, dt) {
    const c = s.c, lean = c.steer * 0.1;
    s.glad = Math.max(0, s.glad - dt);
    const wob = c.slipT > 0 ? Math.sin(this.t * 30) * 0.16 : 0, jump = c.boost > 0 ? 1 + Math.sin(this.t * 40) * 0.015 : 1, hop = Math.sin(this.t * 22 + c.x * 0.02) * Math.min(1, c.speed / 240) * 0.8;
    s.car.setPosition(c.x, c.y).setRotation(c.a + lean + wob).setScale(k(jump)).setDepth(c.y);
    s.shadow.setPosition(c.x + 3, c.y + 7).setRotation(c.a + lean + wob);
    s.head.setPosition(c.x - Math.cos(c.a) * 7, c.y - 13 - Math.sin(c.a) * 4 + hop).setRotation(c.steer * 0.13).setDepth(c.y + 0.2).setFrame(`head_${c.who}${s.glad > 0 || (c.finish && s.rank < 3) ? 'glad' : ''}`);
    if (c.me) this.ring.setPosition(c.x, c.y);
    s.dust -= dt;
    const bx = c.x - Math.cos(c.a) * 36, by = c.y - Math.sin(c.a) * 36;
    if (c.boost > 0 && s.dust <= 0) { s.dust = 0.03; this.bits.add('flame', bx, by, { rot: c.a, life: 0.22, size: 1.15, vx: -Math.cos(c.a) * 70, vy: -Math.sin(c.a) * 70, depth: c.y - 1 }); }
    else if (s.dust <= 0 && c.speed > 60 && (c.off || Math.abs(c.steer) > 0.85)) { s.dust = c.off ? 0.07 : 0.11; this.bits.add('dust', bx, by, { life: 0.5, size: 0.5, grow: 0.7, vx: Math.random() * 20 - 10, vy: Math.random() * 20 - 10, depth: 2, tint: DUST[this.def.theme] || 0xe9dcb8 }); }
  }
  // Kameraet kigger lidt frem i den retning, hun kører
  look(dt, now) {
    const p = this.race.player, f = 0.62, tx = p.x + p.vx * f - W / 2, ty = p.y + p.vy * f - H / 2 - (this.state === 'podium' ? -60 : 0);
    const x = Math.max(0, Math.min(WW - W, tx)), y = Math.max(0, Math.min(WH - H, ty)), q = now ? 1 : 1 - Math.exp(-3.4 * dt);
    this.cam ||= { x, y }; this.cam.x += (x - this.cam.x) * q; this.cam.y += (y - this.cam.y) * q;
    this.cameras.main.setScroll(Math.round(this.cam.x * S) / S, Math.round(this.cam.y * S) / S);
  }
  order(dt) {
    const o = this.race.order();
    for (const s of this.cars) s.rank = o.indexOf(s.c);
    for (const f of this.faces) { const x = 480 + (f.s.rank - 1.5) * 70; f.x = f.x ? f.x + (x - f.x) * Math.min(1, dt * 9) : x; f.img.x = f.x; if (f.s.c.me) this.pin.setPosition(f.x, 40); }
    const r = this.me.rank, p = this.race.player;
    if (this.state === 'race' && this.race.time > 2.5 && !p.finish) { if (r < this.lastRank) { play('pass'); this.me.glad = 0.9; } this.lastRank = r; } else this.lastRank = r;
    const lap = p.finish ? this.def.laps : Math.floor(Math.max(0, p.total) / this.race.track.length);
    this.flags.forEach((q, i) => q.setFrame(i < lap ? 'flagLap' : 'flagLapOff').setScale(k(i === lap && !p.finish ? 1 + 0.08 * Math.sin(this.t * 5) : 1)));
  }

  // ---------- I mål ----------
  finish() {
    const rank = this.race.rank(), best = save.cups[this.i], won = PRIZE[rank]; this.rank = rank;
    this.state = 'goal'; this.helper.setVisible(false); this.turboTip.setVisible(false); this.moveTip.setVisible(false); engine(null);
    this.opened = !best && rank < 3 && this.i + 1 < TRACKS.length ? this.i + 1 : null;
    if (rank < 3 && (!best || rank + 1 < best)) save.cups[this.i] = rank + 1;
    save.coins += won; save.runs++; save.help = Math.max(0, Math.min(HELP.max, save.help + HELP.after[rank])); store();
    play(rank < 3 ? 'cup' : 'done'); this.me.glad = 3;
    const p = this.race.player; if (rank < 3) this.bits.burst(CONFETTI, p.x, p.y - 20, 34, { speed: 240, life: 1.5, g: 200 });
    this.time.delayedCall(1500, () => this.podium(won));
  }
  podium(won) {
    this.state = 'podium'; this.ready = false; turboButton(false);
    const D = HUD + 20, f = (o) => this.fix(o), o = this.race.order();
    const shade = f(this.add.rectangle(0, 0, W, H, 0x4a3428, 0.55).setOrigin(0).setDepth(D).setAlpha(0)); this.tweens.add({ targets: shade, alpha: 1, duration: 300 });
    f(panel(this, 480, 312, 640, 490, { depth: D + 1, r: 36, lw: 6 }));
    const g = f(this.add.graphics().setDepth(D + 2)); g.fillStyle(0xcfeaf7, 1).fillRoundedRect(176, 84, 608, 340, 26).fillStyle(0xa5d66f, 1).fillRoundedRect(176, 352, 608, 72, { tl: 0, tr: 0, bl: 26, br: 26 });
    const P = [[440, 132, 0xffd23e, 0xa8741a], [306, 92, 0xdfe6ee, 0x6f7c92], [574, 64, 0xe59a5c, 0x8a4a22], [704, 0]];
    P.forEach(([x, h, fill, ink], r) => {
      if (h) { g.fillStyle(fill, 1).fillRoundedRect(x - 62, 404 - h, 124, h, { tl: 12, tr: 12, bl: 4, br: 4 }).lineStyle(4, ink, 1).strokeRoundedRect(x - 62, 404 - h, 124, h, { tl: 12, tr: 12, bl: 4, br: 4 }); f(num(this, x, 404 - h / 2, r + 1, 42, D + 3)); }
      const c = o[r], b = f(img(this, x, 404 - h + 6, `body_${c.who}${r < 3 || c.me ? 'glad' : ''}`, 1.22, D + 4)).setOrigin(0.5, 76 / 84), y = b.y;
      b.y = -60; this.tweens.add({ targets: b, y, delay: 200 + (3 - r) * 170, duration: 420, ease: 'Bounce.easeOut' });
      if (c.me) this.tweens.add({ targets: b, y: y - 22, delay: 1250, duration: 260, yoyo: true, repeat: -1, repeatDelay: 260, ease: 'Sine.easeOut' });
    });
    if (this.rank < 3) { const q = f(img(this, 236, 156, 'cup' + (this.rank + 1), 0.1, D + 5)); this.tweens.add({ targets: q, scale: k(1.7), delay: 1000, duration: 500, ease: 'Back.easeOut' }); }
    // mønterne tælles op, én ad gangen
    const row = Array.from({ length: won }, (_, q) => f(img(this, 480 + (q - (won - 1) / 2) * 52, 472, 'coinBig', 0.01, D + 5)));
    f(panel(this, 480, 536, 150, 50, { depth: D + 5, r: 22 })); f(img(this, 446, 536, 'coin', 1, D + 6)); let n = save.coins - won; const total = f(num(this, 498, 537, n, 30, D + 6));
    row.forEach((q, i) => {
      this.tweens.add({ targets: q, scale: k(0.95), delay: 1150 + i * 130, duration: 240, ease: 'Back.easeOut' });
      this.tweens.add({ targets: q, x: 446, y: 536, scale: k(0.5), delay: 2100 + i * 300, duration: 260, ease: 'Quad.easeIn', onComplete: () => { q.destroy(); play('coin'); total.setText(++n); this.tweens.add({ targets: total, scale: { from: 1.35, to: 1 }, duration: 180 }); } });
    });
    this.time.delayedCall(2100 + won * 300, () => {
      this.ready = true; const q = f(img(this, 742, 520, 'play', 1, D + 6)); f(img(this, 742, 566, okHint(), 0.6, D + 7));
      this.tweens.add({ targets: q, scale: k(1.12), duration: 420, yoyo: true, repeat: -1 });
    });
  }
  next() {
    if (this.leaving) return; play('open');
    const to = this.opened !== null ? { news: this.opened } : { at: this.i };
    if (canBuy()) leave(this, 'Garage', { to }); else leave(this, 'Map', to);          // har hun råd til noget, kører hun forbi garagen
  }
}
