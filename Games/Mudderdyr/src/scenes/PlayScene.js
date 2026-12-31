import { W, H, LEVELS, ANIMALS, TOWERS, TOWER_ORDER, RAIN_NEED, SHEETS, unlockedAfter } from '../data.js';
import { Sim } from '../sim.js';
import { ground, img, num, k, setupCamera, towards, onKeys, okHint, moveHint, Bits, watchSpeed, snapTo } from '../ui.js';
import { drawLevel } from '../ground.js';
import { save, store, cleared } from '../save.js';
import { play, toggleMute, startMusic } from '../sfx.js';

const HUD = 2000, MENU = 3000;
const T_SIZE = 0.92, SHOT = { frog: 'bubble', sheep: 'foam', elephant: 'water' };

export default class PlayScene extends Phaser.Scene {
  constructor() { super('Play'); }

  create({ level }) {
    setupCamera(this);
    this.cameras.main.fadeIn(220, 255, 250, 240);
    this.li = level;
    // En ny spiller får kun det, der er låst op før banen. Spilles en bane igen, må alt bruges.
    this.unlocked = unlockedAfter(Math.max(level, cleared()));
    this.sim = new Sim(level, this.unlocked);
    this.menu = null; this.over = false; this.busy = 0;
    this.views = new Map(); this.shots = new Map();
    const end = this.sim.paths[0].at(1e9);
    this.goal = { x: end.x, y: end.y };
    ground(this, (c) => drawLevel(c, this.sim.level, this.sim.paths, this.goal, level));
    this.bits = new Bits(this, 80);

    // vasketøjet: fem lagner er også "livene"
    this.sheets = Array.from({ length: SHEETS }, (_, i) => img(this, this.goal.x + (i - 2) * 39, this.goal.y - 32 + 27 + (2 - Math.abs(i - 2)) * 4 - 1, `sheet${i}0`, 1, this.goal.y + 20).setOrigin(0.5, 0.45));

    // pladser, regnsky og startknap er alle punkter, markøren kan hoppe til
    this.nodes = this.sim.level.spots.map(([x, y], i) => ({ kind: 'spot', i, x, y, s: img(this, x, y, 'spot', 1, y - 60), t: null }));
    if (this.unlocked.rain) {
      const n = { kind: 'rain', x: 70, y: 540 };
      n.s = img(this, n.x, n.y - 6, 'cloud0', 1.15, HUD);
      this.rainPips = Array.from({ length: RAIN_NEED }, (_, i) => img(this, n.x - 44 + (i % 5) * 22, n.y + 34 + Math.floor(i / 5) * 14, 'pipEmpty', 0.62, HUD));
      this.nodes.push(n);
    }
    const st = this.sim.paths[0].at(110);
    this.startNode = { kind: 'start', x: Phaser.Math.Clamp(st.x, 60, W - 60), y: Phaser.Math.Clamp(st.y, 105, H - 60) };
    this.startNode.s = img(this, this.startNode.x, this.startNode.y, 'play', 1, HUD);
    this.nodes.push(this.startNode);

    // øverst: dråber, bølger, knapper
    img(this, 92, 38, 'pill', 0.92, HUD);
    this.dropIcon = img(this, 48, 34, 'drop', 0.95, HUD + 1);
    this.dropText = num(this, 106, 35, '', 34, HUD + 1);
    const nw = this.sim.level.waves.length, px = W - 142 - nw * 27, wb = img(this, px + ((nw - 1) * 27) / 2, 38, 'waves', 0.92, HUD); wb.scaleX = k((nw * 27 + 18) / 276);
    this.paws = this.sim.level.waves.map((_, i) => img(this, px + i * 27, 35, 'paw', 1, HUD + 1).setTint(0x8a6a48));
    img(this, W - 100, 38, 'home', 1, HUD);
    this.soundBtn = img(this, W - 40, 38, save.mute ? 'mute' : 'sound', 1, HUD);

    this.ring = img(this, 0, 0, 'ring', 1, 5).setVisible(false);
    this.focus = img(this, 0, 0, 'focus', 1, HUD + 5);
    this.hint = img(this, 0, 0, okHint(), 0.8, HUD + 6).setVisible(false);
    this.arrows = img(this, W / 2, H - 60, moveHint(), 1, HUD + 6).setVisible(level === 0 && !save.stars[0]);
    this.rainShade = this.add.rectangle(0, 0, W, H, 0x3c6fa8, 0.2).setOrigin(0).setDepth(1400).setVisible(false);
    this.preview = [];
    this.go(this.nodes[level === 0 ? 2 : 0], true);
    this.showStart();

    snapTo(this, () => this.targets(), (x, y) => { if (this.menu) this.closeMenu(); else this.poke(x, y); });
    onKeys(this, { arrow: (x, y) => this.arrow(x, y), ok: () => this.ok(), back: () => this.back(), mute: () => this.mute(), fun: () => this.fun() });
    startMusic();
    this.acc = 0;
  }

  fun() {                                     // joystick-klik: alle hopper af glæde. Ændrer intet i reglerne
    play('giggle');
    for (const n of this.nodes) if (n.t) { n.t.pop = 1; this.bits.burst('heart', n.x, n.y - 40, 2, { speed: 60, g: -40 }); }
    for (const v of this.views.values()) v.wob = 1;
    if (this.cur) this.bits.burst('bubble', this.cur.x, this.cur.y - 10, 5, { g: -60, size: 0.6 });
  }
  mute() { this.soundBtn.setFrame(toggleMute() ? 'mute' : 'sound'); }

  // ---------- Markør ----------
  targets() {                                 // det, hånden snapper til lige nu
    if (this.over) return this.canLeave ? [{ id: 'videre', x: W / 2, y: 522, r: 170, hy: 14, down: () => this.leave() }] : [];
    if (this.menu) return this.menu.cards.map((c, i) => ({ id: c, x: c.x, y: c.y, w: 136, h: 156, hy: 70, over: () => this.pick(i, true), down: () => { this.pick(i, true); this.confirm(); } }));
    return [
      { id: 'hjem', x: W - 100, y: 38, r: 48, hy: 10, down: () => this.askHome() },
      { id: 'lyd', x: W - 40, y: 38, r: 48, hy: 10, down: () => this.mute() },
      ...this.active().map((n) => ({ id: n, x: n.x, y: n.y, r: 64, hy: 12, over: () => { if (this.cur !== n) this.go(n); }, down: () => { this.go(n, true); this.ok(); } })),
    ];
  }
  poke(x, y) {                                // klik på et mudret dyr: et lille plask
    if (this.over) return;
    let best = null, bs = 42;
    for (const { a } of this.views.values()) { const d = Math.hypot(a.x - x, a.y - 22 - y); if (d < bs) { bs = d; best = a; } }
    if (best && this.sim.poke(best.id)) { play('poke'); this.bits.burst('water', best.x, best.y - 24, 4, { size: 0.5 }); this.drain(); }
  }
  active() { return this.nodes.filter((n) => n.kind !== 'start' || (!this.sim.running && !this.sim.done)); }
  go(n, quiet) {
    this.cur = n;
    if (!quiet) { play('move'); this.arrows.setVisible(false); }
    this.focus.setFrame(n.kind === 'spot' ? 'focus' : 'focusRound').setPosition(n.x, n.y - (n.t ? 8 : n.kind === 'rain' ? 6 : 0));
    this.showRing(n.t ? TOWERS[n.t.type].range : 0, n);
  }
  showRing(range, n = this.cur) { this.ring.setVisible(range > 0).setPosition(n.x, n.y).setScale(k(range / 108)); }
  arrow(dx, dy) {
    this.arrows.setVisible(false);
    if (this.over) return;
    if (this.menu) { if (dx) this.pick((this.menu.at + dx + this.menu.cards.length) % this.menu.cards.length); return; }
    const n = towards(this.active(), this.cur, dx, dy);
    if (n) this.go(n);
  }
  ok() {
    if (this.over) { if (this.canLeave) this.leave(); return; }
    if (this.menu) return this.confirm();
    if (this.busy > 0) return;
    const n = this.cur, s = this.sim;
    if (n.kind === 'start') { if (s.startWave()) this.drain(); return; }
    if (n.kind === 'rain') { if (s.rain()) this.drain(); else { play('no'); this.wobble(n.s); } return; }
    this.towerMenu(n);
  }
  back() { if (this.over) return; if (this.menu) this.closeMenu(); else this.askHome(); }
  wobble(o) { this.tweens.add({ targets: o, angle: { from: -8, to: 8 }, duration: 60, yoyo: true, repeat: 2, onComplete: () => o.setAngle(0) }); }

  // ---------- Menuer: en række store kort. Spillet står stille imens. ----------
  towerMenu(n) {
    const s = this.sim;
    if (!s.towers[n.i]) {
      this.openMenu(n, TOWER_ORDER.filter((t) => this.unlocked.towers.includes(t)).map((t) => ({
        icon: t, cost: s.cost(t), range: TOWERS[t].range, run: () => s.build(n.i, t),
      })));
    } else {
      const t = s.towers[n.i], c = s.upgradeCost(n.i), range = TOWERS[t.type].range;
      this.openMenu(n, [
        c === null ? { icon: 'max', range, run: () => true } : { icon: 'up', cost: c, range, run: () => s.upgrade(n.i) },
        { icon: 'bin', back: t.paid, range, run: () => s.remove(n.i) },
      ]);
    }
  }
  askHome() { this.openMenu({ x: W / 2, y: 130 }, [{ icon: 'play', run: () => true }, { icon: 'home', big: 1.5, run: () => { this.leave(); return true; } }]); }
  openMenu(n, cards) {
    play('open');
    const w = 146, x0 = Phaser.Math.Clamp(n.x - ((cards.length - 1) * w) / 2, 84, W - 84 - (cards.length - 1) * w);
    const y = n.y > 285 ? n.y - 140 : n.y + 138, objs = [];
    const shade = this.add.rectangle(0, 0, W, H, 0x2b3a20, 0.28).setOrigin(0).setDepth(MENU - 5);
    objs.push(shade);
    cards.forEach((c, i) => {
      const x = x0 + i * w, d = MENU + 2;
      c.x = x; c.y = y; c.can = c.cost === undefined || this.sim.drops >= c.cost;
      c.bg = img(this, x, y, c.can ? 'card' : 'cardOff', 1, d);
      c.im = img(this, x, y - (c.cost || c.back ? 22 : 0), c.icon, c.big || 1, d + 1);
      if (!c.can) c.im.setAlpha(0.6);
      objs.push(c.bg, c.im);
      if (c.cost) {                          // prisen som dråber, fyldt så langt pengene rækker
        const step = Math.min(17, 112 / c.cost);
        for (let j = 0; j < c.cost; j++) objs.push(img(this, x + (j - (c.cost - 1) / 2) * step, y + 57, j < this.sim.drops ? 'pip' : 'pipEmpty', 1, d + 1));
        objs.push(num(this, x + 48, y - 56, c.cost, 24, d + 2));
      }
      if (c.back) { objs.push(img(this, x - 18, y + 52, 'drop', 0.7, d + 1), num(this, x + 16, y + 53, '+' + c.back, 25, d + 2)); }
    });
    const mark = img(this, 0, 0, 'cardFocus', 1, MENU + 1);
    objs.push(mark);
    this.menu = { cards, objs, mark, at: 0 };
    this.focus.setVisible(false); this.hint.setVisible(false);
    this.pick(Math.max(0, cards.findIndex((c) => c.can)), true);
    window.controller.snapNow();
  }
  pick(i, quiet) {
    const m = this.menu, c = m.cards[i];
    if (m.at !== i && !quiet) play('move');
    m.at = i; m.mark.setPosition(c.x, c.y);
    this.showRing(c.range || 0);
  }
  confirm() {
    const c = this.menu.cards[this.menu.at];
    if (!c.can) { play('no'); this.wobble(c.im); return; }
    this.closeMenu(true);
    c.run();
    this.drain();
    if (!this.over) this.go(this.cur, true);
    // allerførste gang: vis vej til startknappen
    if (this.li === 0 && this.sim.wave === 0 && !this.sim.running && this.sim.towers.filter(Boolean).length === 2) this.go(this.startNode, true);
  }
  closeMenu(quiet) {
    if (!quiet) play('close');
    this.menu.objs.forEach((o) => o.destroy());
    this.menu = null;
    this.focus.setVisible(true);
    this.showRing(this.cur.t ? TOWERS[this.cur.t.type].range : 0);
    window.controller.snapNow();
  }

  // ---------- Startknap med et kig på, hvem der kommer ----------
  showStart() {
    this.startNode.s.setVisible(true);
    const types = [...new Set(this.sim.level.waves[this.sim.wave].map((g) => g[0]))], n = this.startNode;
    const w = types.length * 56 + 26, spots = this.nodes.filter((q) => q.kind !== 'start');
    // det sted ved knappen, hvor boblen dækker færrest pladser
    const [x, y] = [[n.x + w / 2 + 54, n.y], [n.x - w / 2 - 54, n.y], [n.x, n.y + 84], [n.x + w / 2 - 36, n.y + 84], [n.x + w / 2 - 36, n.y - 84]]
      .map(([a, b], i) => [a, b, i + (a - w / 2 < 4 || a + w / 2 > W - 4 || b < 100 || b > H - 36 ? 900 : 0) + 100 * spots.filter((q) => Math.abs(q.x - a) < w / 2 + 34 && Math.abs(q.y - b) < 56).length])
      .sort((a, b) => a[2] - b[2])[0];
    const b = img(this, x, y, 'thought', 1, HUD); b.scaleX = k(w / 188);
    this.preview = [b, ...types.map((t, i) => img(this, x + (i - (types.length - 1) / 2) * 56, y - 5, t + 3, 0.62 / ANIMALS[t].size * (ANIMALS[t].secret ? 1.05 : Math.min(1.05, Math.max(0.75, ANIMALS[t].size))), HUD + 1))];
  }
  hideStart() {
    this.startNode.s.setVisible(false);
    this.preview.forEach((p) => p.destroy()); this.preview = [];
    if (this.cur === this.startNode) {       // ryd markøren hen til den nærmeste plads
      const near = this.nodes.filter((n) => n.kind === 'spot').sort((a, b) => Math.hypot(a.x - this.cur.x, a.y - this.cur.y) - Math.hypot(b.x - this.cur.x, b.y - this.cur.y))[0];
      this.go(near, true);
    }
  }

  // ---------- Det, der sker i reglerne, vises her ----------
  drain() {
    const list = this.sim.events; this.sim.events = [];
    for (const e of list) this['on_' + e.type]?.(e);
    this.dropText.setText(this.sim.drops);
  }
  on_build({ i }) {
    const n = this.nodes[i], t = this.sim.towers[i];
    n.t = t; n.s.setVisible(false);
    t.v = img(this, n.x, n.y + 14, t.type, T_SIZE, n.y).setOrigin(0.5, 0.86); t.pop = 1; t.kick = 0;
    this.bits.burst('bubble', n.x, n.y, 7, { g: -60, size: 0.6 });
    play('build');
  }
  on_upgrade({ i }) {
    const n = this.nodes[i], t = this.sim.towers[i];
    t.hat?.destroy();
    t.hat = img(this, n.x, n.y, 'hat' + t.level, 1, n.y + 1); t.pop = 1;
    this.bits.burst('starSmall', n.x, n.y - 20, 9, { size: 0.8 });
    play('upgrade');
  }
  on_remove({ i }) {
    const n = this.nodes[i];
    n.t.v.destroy(); n.t.hat?.destroy(); n.t = null; n.s.setVisible(true);
    this.bits.burst('pip', n.x, n.y, 6, { size: 1.2 });
    play('remove');
  }
  on_waveStart() { this.hideStart(); play('wave'); }
  on_spawn({ a }) {
    const v = { a, sh: img(this, a.x, a.y, 'shadow', ANIMALS[a.type].size * 0.8, 1), s: img(this, a.x, a.y, a.type + 3, 1, a.y).setOrigin(0.5, 0.92), stage: 3, wob: 0, foam: null };
    this.views.set(a.id, v);
  }
  on_hit({ a }) {
    const v = this.views.get(a.id); if (!v) return;
    v.wob = 1;
    const st = a.hp / a.max > 0.66 ? 3 : a.hp / a.max > 0.33 ? 2 : 1;
    if (st !== v.stage) { v.stage = st; v.s.setFrame(a.type + st); this.bits.burst('mud', a.x, a.y - 26, 6, { g: 380, speed: 120 }); }
  }
  on_clean({ a, drops }) {
    const v = this.views.get(a.id); this.views.delete(a.id);
    const x = a.x, y = a.y - 28 * ANIMALS[a.type].size, secret = ANIMALS[a.type].secret;
    v.sh.destroy(); v.foam?.destroy();
    v.s.setFrame(a.type + 0).setOrigin(0.5).setPosition(x, y).setDepth(1300).setRotation(0);
    const b = img(this, x, y, 'bigBubble', ANIMALS[a.type].size * 0.88, 1301);
    this.tweens.add({ targets: [v.s, b], y: y - (secret ? 150 : 105), duration: secret ? 2600 : 1500, ease: 'Sine.easeIn', onComplete: () => { this.bits.burst('sparkle', b.x, b.y, 5); v.s.destroy(); b.destroy(); } });
    this.tweens.add({ targets: [v.s, b], x: x + 14, duration: 420, yoyo: true, repeat: -1, ease: 'Sine.easeInOut' });
    this.tweens.add({ targets: [v.s, b], alpha: 0, delay: secret ? 2100 : 1100, duration: 400 });
    this.bits.burst('sparkle', x, y, secret ? 18 : 6, { size: secret ? 1.5 : 1 });
    if (secret) this.bits.burst('heart', x, y, 10, { g: -30 });
    for (let i = 0; i < drops; i++) {
      const d = img(this, x, y, 'drop', 0.6, HUD + 3);
      this.tweens.add({ targets: d, x: 48, y: 34, delay: i * 70, duration: 520, ease: 'Cubic.easeIn', onComplete: () => { d.destroy(); this.dropPop = 1; } });
    }
    play(secret ? 'star' : 'clean');
    if (!save.found.includes(a.type)) { save.found.push(a.type); store(); }
    this.updateRain();
  }
  on_leak({ a, left }) {
    const v = this.views.get(a.id); this.views.delete(a.id);
    v.sh.destroy(); v.foam?.destroy();
    const i = [2, 1, 3, 0, 4][SHEETS - 1 - left], s = this.sheets[i];
    this.tweens.add({ targets: v.s, x: s.x, y: s.y + 26, duration: 260, ease: 'Quad.easeOut', onComplete: () => {
      s.setFrame(`sheet${i}1`); this.wobble(s); this.bits.burst('mud', s.x, s.y, 12, { g: 380, speed: 150, size: 1.4 }); play('leak');
      this.tweens.add({ targets: v.s, alpha: 0, y: v.s.y - 30, duration: 500, onComplete: () => v.s.destroy() });
    } });
  }
  on_shoot({ t }) { t.kick = 1; play(t.type); }
  on_pulse({ t }) { t.kick = 1; play('octo'); this.bits.add('ring', t.x, t.y, { size: 0.25, grow: TOWERS.octo.range / 108 - 0.25, life: 0.45, depth: 6 }); this.bits.burst('water', t.x, t.y - 10, 8, { size: 0.55, speed: 170, life: 0.5 }); }
  on_splash({ s }) {
    if (s.type === 'frog') { this.bits.burst('bubble', s.x, s.y, 3, { size: 0.4, speed: 70, life: 0.4 }); play('pop'); }
    if (s.type === 'sheep') { this.bits.burst('foam', s.x, s.y, 6, { size: 0.6, speed: 90, life: 0.7, g: 60 }); play('pop'); }
    if (s.type === 'elephant') this.bits.burst('water', s.x, s.y, 9, { size: 0.7, speed: 150, g: 300, life: 0.6 });
  }
  on_rain() { play('rain'); this.updateRain(); }
  updateRain() {
    if (!this.rainPips) return;
    const n = this.sim.rainCharge, ready = this.sim.rainReady;
    this.rainPips.forEach((p, i) => p.setFrame(i < n ? 'pip' : 'pipEmpty'));
    const node = this.nodes.find((x) => x.kind === 'rain');
    if (ready && !this.wasReady) play('ready');
    this.wasReady = ready;
    node.s.setFrame(ready ? 'cloud1' : 'cloud0');
  }
  on_waveEnd({ drops }) {
    play('waveEnd');
    this.dropPop = 1;
    this.bits.burst('pip', 60, 40, drops * 4, { size: 1.3 });
    this.showStart();
    this.updateRain();
  }
  on_retry() {                               // alle lagner blev beskidte: vask dem, og prøv bølgen igen
    play('retry');
    for (const v of this.views.values()) { v.sh.destroy(); v.foam?.destroy(); this.tweens.add({ targets: v.s, alpha: 0, duration: 500, onComplete: () => v.s.destroy() }); }
    this.views.clear();
    this.busy = 2.2; this.menu && this.closeMenu(true);
    this.sheets.forEach((s, i) => this.time.delayedCall(700 + i * 230, () => { s.setFrame(`sheet${i}0`); this.wobble(s); this.bits.burst('bubble', s.x, s.y, 7, { g: -80, size: 0.7 }); this.bits.burst('sparkle', s.x, s.y, 3); play('pop'); }));
    this.time.delayedCall(2000, () => { this.dropPop = 1; this.bits.burst('pip', 60, 40, 12, { size: 1.4 }); play('waveEnd'); this.showStart(); });
  }
  on_win({ stars }) {
    const first = !save.stars[this.li], secret = this.sim.level.secret, got = save.found.includes(secret);
    save.stars[this.li] = Math.max(save.stars[this.li], stars); store();
    this.over = true; this.canLeave = false;
    this.focus.setVisible(false); this.hint.setVisible(false); this.ring.setVisible(false); this.arrows.setVisible(false);
    if (this.menu) { this.closeMenu(true); this.focus.setVisible(false); }
    this.time.delayedCall(1900, () => this.party(stars, secret, got, first && this.sim.level.unlock));
  }
  party(stars, secret, got, gift) {
    play('win');
    const D = MENU + 10;
    this.add.rectangle(0, 0, W, H, 0x2b3a20, 0.55).setOrigin(0).setDepth(D);
    const x = gift ? W / 2 - 130 : W / 2, y = 335;
    const glow = img(this, x, y, 'bigBubble', 2.1, D + 1), pet = img(this, x, y + 5, secret + (got ? 0 : 3), 1.55, D + 2);
    for (const o of [glow, pet]) { const s = o.scale; o.setScale(0.01); this.tweens.add({ targets: o, scale: s, duration: 550, ease: 'Back.easeOut' }); }
    this.partyPet = pet;
    for (let i = 0; i < 3; i++) {
      const sx = W / 2 + (i - 1) * 96, sy = 118 - (i === 1 ? 16 : 0);
      img(this, sx, sy, 'starEmpty', 1.35, D + 1);
      if (i < stars) this.time.delayedCall(700 + i * 380, () => { const s = img(this, sx, sy, 'star', 0.1, D + 2); this.tweens.add({ targets: s, scale: k(1.45), duration: 320, ease: 'Back.easeOut' }); this.bits.burst('sparkle', sx, sy, 8, { depth: D + 3 }); play('star'); });
    }
    if (gift) {
      const gx = W / 2 + 165, g = img(this, gx, y, 'gift', 1.25, D + 2);
      this.tweens.add({ targets: g, angle: { from: -5, to: 5 }, duration: 160, yoyo: true, repeat: 6 });
      this.time.delayedCall(2300, () => {
        g.destroy(); play('upgrade');
        img(this, gx, y, 'card', 1.35, D + 2);
        img(this, gx, y, gift === 'rain' ? 'cloud1' : gift, 1.5, D + 3);
        this.bits.burst('starSmall', gx, y, 14, { speed: 190, depth: D + 4 });
      });
    }
    this.time.delayedCall(gift ? 2900 : 2100, () => {
      this.canLeave = true;
      img(this, W / 2, 522, 'play', 1.1, D + 3);
      this.focus.setFrame('focusRound').setPosition(W / 2, 522).setDepth(D + 4).setVisible(true);
      window.controller.snapNow();
    });
    this.confetti = true;
  }
  leave() {
    if (this.leaving) return;
    this.leaving = true; this.over = true;
    this.cameras.main.fadeOut(220, 255, 250, 240);
    this.cameras.main.once('camerafadeoutcomplete', () => { this.leaving = false; this.confetti = false; this.scene.start('Map'); });
  }

  // ---------- Hvert billede ----------
  update(time, delta) {
    watchSpeed(delta);
    const dt = Math.min(delta, 100) / 1000;
    this.busy -= dt;
    if (!this.menu) {
      this.acc += dt;
      while (this.acc >= 1 / 30) { this.acc -= 1 / 30; this.sim.step(1 / 30); this.drain(); }
    }
    this.bits.update(dt);

    for (const v of this.views.values()) {
      const { a, s } = v, z = ANIMALS[a.type].size, walk = this.menu ? 0 : 1, f = time / 1000 * a.speed * 0.17 + a.id;
      s.flipX = a.x < s.x - 0.3 ? true : a.x > s.x + 0.3 ? false : s.flipX;
      // glid mellem reglernes 30 skridt i sekundet
      const q = Math.min(1, dt * 18); v.x = v.x === undefined ? a.x : v.x + (a.x - v.x) * q; v.y = v.y === undefined ? a.y : v.y + (a.y - v.y) * q;
      v.wob = Math.max(0, v.wob - dt * 4);
      s.setPosition(v.x, v.y + 12 - Math.abs(Math.sin(f)) * 6 * z * walk).setDepth(v.y);
      s.rotation = Math.sin(f) * 0.09 * walk;
      s.setScale(k(1 + v.wob * 0.13), k(1 - v.wob * 0.13));
      v.sh.setPosition(v.x, v.y + 10);
      if (a.slow > 0 && !v.foam) v.foam = img(this, 0, 0, 'foam', 1.1 * z, 1);
      if (v.foam) v.foam.setVisible(a.slow > 0).setPosition(v.x, v.y + 10).setDepth(v.y + 0.5);
    }
    const live = new Set();
    for (const s of this.sim.shots) {
      live.add(s.id);
      let o = this.shots.get(s.id);
      if (!o) this.shots.set(s.id, (o = img(this, s.x, s.y, SHOT[s.type], s.type === 'elephant' ? 1.25 : 0.95, 1200)));
      const q = Math.min(1, dt * 22);
      o.x += (s.x - o.x) * q; o.y += (s.y - o.y) * q;
      if (s.type === 'elephant' && Math.random() < dt * 25) this.bits.add('water', o.x, o.y, { size: 0.45, life: 0.3, g: 200, depth: 1199 });
    }
    for (const [id, o] of this.shots) if (!live.has(id)) { o.destroy(); this.shots.delete(id); }

    for (const n of this.nodes) {
      const t = n.t; if (!t) continue;
      t.kick = Math.max(0, t.kick - dt * 5); t.pop = Math.max(0, t.pop - dt * 2.5);
      const b = Math.sin(time / 420 + n.i) * 0.018 + t.kick * 0.13 + Math.sin(t.pop * 9) * t.pop * 0.16, big = T_SIZE * (1 + t.level * 0.07);
      t.v.setScale(k(big * (1 + b)), k(big * (1 - b)));
      if (t.hat) t.hat.setPosition(n.x, n.y + 14 - 81 * big * (1 - b)).setScale(k(t.level === 2 ? 0.85 : 0.95));
    }

    this.rainShade.setVisible(this.sim.rainLeft > 0);
    if (this.sim.rainLeft > 0 && !this.menu) for (let i = 0; i < 2; i++) this.bits.add('rain', Math.random() * W, Math.random() * H * 0.7, { vy: 620, vx: -60, life: 0.35, depth: 1401 });
    if (this.confetti && Math.random() < dt * 14) this.bits.add(['heart', 'starSmall', 'bubble', 'pip'][Math.floor(Math.random() * 4)], Math.random() * W, -10, { vy: 130 + Math.random() * 90, spin: 2, life: 3, depth: MENU + 11 });
    if (this.partyPet) this.partyPet.rotation = Math.sin(time / 200) * 0.09;

    this.paws.forEach((p, i) => { const now = i === this.sim.wave && !this.sim.done; p.setAlpha(i < this.sim.wave ? 1 : now ? 1 : 0.35).setTint(i < this.sim.wave ? 0x3f9a4e : 0x8a6a48).setScale(k(now ? 1.2 + Math.sin(time / 200) * 0.1 : 0.95)); });
    this.dropPop = Math.max(0, (this.dropPop || 0) - dt * 4);
    this.dropIcon.setScale(k(0.95 + this.dropPop * 0.35));
    const beat = 1 + Math.sin(time / 220) * 0.045;
    this.focus.setScale(k(beat * (this.over ? 1.1 : 1)));
    if (this.menu) this.menu.mark.setScale(k(1 + Math.sin(time / 220) * 0.02));
    if (this.startNode.s.visible) this.startNode.s.setScale(k(1 + Math.sin(time / 300) * 0.05));
    const rn = this.nodes.find((n) => n.kind === 'rain');
    if (rn) rn.s.setScale(k(1.15 * (this.sim.rainReady ? 1 + Math.sin(time / 180) * 0.07 : 1)));
    // "tryk her"-hjælp på første bane, til hun har klaret to bølger
    const teach = this.li === 0 && !save.stars[0] && this.sim.wave < 2 && !this.menu && !this.over && !this.sim.running;
    this.hint.setVisible(teach).setPosition(this.cur.x, this.cur.y + 70);
  }
}
