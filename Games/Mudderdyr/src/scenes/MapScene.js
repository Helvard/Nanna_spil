import { W, H, LEVELS, ANIMALS, WORLDS } from '../data.js';
import { ground, img, num, k, setupCamera, towards, onKeys, okHint, Bits, watchSpeed, snapTo } from '../ui.js';
import { THEMES, baseGround, drawRoads, DECO, rng } from '../ground.js';
import { makePath } from '../path.js';
import { save, store, cleared } from '../save.js';
import { play, toggleMute, startMusic } from '../sfx.js';

// Ét kort pr. verden: baggrund, baner, porten til verdenen før (back) og efter (gate), og banen uden slutning.
const MAPS = [
  { theme: 'meadow', nodes: [[112, 290], [262, 175], [412, 300], [562, 165], [712, 290], [840, 165]], gate: [893, 330] },
  { theme: 'sea', back: [62, 330], nodes: [[190, 205], [318, 330], [448, 185], [582, 318], [705, 170], [806, 325]], endless: [893, 165] },
];

export default class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }
  // world og at (banen, hun kommer fra) er tomme, når spillet starter. first = hun har lige klaret banen for første gang
  create({ world = save.world, at = null, first = false } = {}) {
    setupCamera(this);
    const wi = Math.min(world, WORLDS.length - 1), w = WORLDS[wi], M = MAPS[wi], NODES = M.nodes;
    if (save.world !== wi) { save.world = wi; store(); }
    this.world = wi;
    this.open = Math.min(cleared(), LEVELS.length - 1);
    const done = cleared() >= w.to, sea = M.theme === 'sea', here = LEVELS.slice(w.from, w.to);
    this.leaving = false;
    window.gemteSpil?.vis(true);
    ground(this, (c) => {
      const rand = rng(5), th = THEMES[M.theme];
      baseGround(c, th, rand);
      if (sea) { c.strokeStyle = 'rgba(255,255,255,.5)'; c.lineWidth = 3; c.lineCap = 'round'; for (let i = 0; i < 40; i++) { const x = rand() * W, y = rand() * 440; c.beginPath(); c.arc(x, y, 8, 1.15 * Math.PI, 1.85 * Math.PI); c.arc(x + 14, y, 8, 1.15 * Math.PI, 1.85 * Math.PI); c.stroke(); } }
      here.forEach((l, i) => {               // hver bane har sin egen farvede plet på kortet
        const [x, y] = NODES[i];
        if (!i && !sea) return;
        const q = sea ? 0.78 : 1;            // i verden 2 er hver bane en ø
        for (const [r, a, col] of sea ? [[104, 0.5, '#d8f3fb'], [96, 1, '#f6e3ae'], [86, 1]] : [[128, 0.35], [120, 0.45], [111, 1]]) { c.globalAlpha = a; c.fillStyle = col || THEMES[l.theme].base; c.beginPath(); c.ellipse(x, y + 5, r, r * (sea ? 0.86 : 0.8), 0, 0, 7); c.fill(); }
        c.globalAlpha = 1;
      });
      const road = makePath([M.back, ...NODES, M.gate || M.endless].filter(Boolean));
      drawRoads(c, [road.points.map(([x, y]) => [x, y])], { edge: '#c9ae72', path: '#f3e4b8' }, 0.55);
      here.forEach((l, i) => {
        const [x, y] = NODES[i], th2 = THEMES[l.theme], r2 = rng(w.from + i + 31), put = [], far = sea ? 88 : 124;
        const free = (px, py, r) => Math.hypot(px - x, (py - 12 - y) * 1.1) > 50 + r && Math.hypot(px - x, (py - r * 0.6 - y) * 1.2) < far - r
          && !road.points.some(([a, b]) => Math.hypot(a - px, b - (py - r * 0.4)) < r + 14) && !put.some((p) => Math.hypot(p.x - px, p.y - py) < p.r + r) && !(Math.abs(px - x) < 48 && py > y && py - r < y + 62);
        for (let j = 0; j < 900 && put.length < 13; j++) {
          const name = th2.deco[j % th2.deco.length], r = DECO[name].r * 0.72, px = x + (r2() - 0.5) * 230, py = y + (r2() - 0.4) * 200;
          if (free(px, py, r)) put.push({ x: px, y: py, r, name, n: j });
        }
        put.sort((a, b) => a.y - b.y).forEach((p) => { c.save(); c.translate(p.x, p.y); c.scale(0.8, 0.8); DECO[p.name].draw(c, p.n); c.restore(); });
      });
      // engen nederst, hvor de rene dyr bor
      c.fillStyle = 'rgba(70,110,40,.35)'; c.beginPath(); c.roundRect(14, 452, W - 28, 138, 40); c.fill();
      c.fillStyle = '#c4e992'; c.beginPath(); c.roundRect(14, 446, W - 28, 138, 40); c.fill();
      c.strokeStyle = '#fffaf0'; c.lineWidth = 5; c.stroke();
    });

    this.nodes = NODES.map(([x, y], n) => {
      const i = w.from + n, on = i <= this.open;
      const s = img(this, x, y, on ? 'node' : 'nodeOff', 1, 10);
      if (on) {
        num(this, x, y - 3, i + 1, 34, 11);
        for (let j = 0; j < 3; j++) img(this, x + (j - 1) * 24, y + 49 - (j === 1 ? -4 : 0), save.stars[i] > j ? 'starSmall' : 'starSmallEmpty', 1, 12);
      } else img(this, x, y - 4, 'lock', 1, 11);
      return { x, y, i, on, s };
    });
    // porte til de andre verdener og banen uden slutning. De virker som baner på kortet
    const extra = (pos, frame, on, o) => pos && this.nodes.push({ x: pos[0], y: pos[1], on, s: img(this, pos[0], pos[1] - (o.i ? 0 : 14), frame, o.size || 0.8, 10), ...o });
    extra(M.back, 'gate1', true, { to: wi - 1 });
    extra(M.gate, done ? 'gate1' : 'gate0', done, { to: wi + 1, gate: true });
    extra(M.endless, done ? 'endless' : 'nodeOff', done, { i: 'endless', size: done ? 0.9 : 1 });
    if (M.endless && !done) img(this, M.endless[0], M.endless[1] - 4, 'lock', 1, 11);
    if (M.endless && save.best) { img(this, M.endless[0] - 14, M.endless[1] + 46, 'starSmall', 1, 12); num(this, M.endless[0] + 12, M.endless[1] + 47, save.best, 22, 12); }

    this.pets = w.pets.map((a, i) => {
      const x = 62 + i * 69.5, y = 560, have = save.found.includes(a);
      img(this, x, y + 4, 'shadow', 0.7, 499);
      const base = (ANIMALS[a].secret ? (have ? 0.86 : 0.72) : 0.8) / ANIMALS[a].size;
      const s = img(this, x, y, a + (have ? 0 : 3), base, 500).setOrigin(0.5, 0.92);
      if (!have) { s.setTintFill(0x9fc46f); num(this, x, y - 28, '?', 26, 501, '#5d8038'); }
      return { s, x, y, hop: 0, phase: i * 1.7, have, base };
    });

    this.sound_ = img(this, W - 40, 40, save.mute ? 'mute' : 'sound', 1, 2000);
    this.focus = img(this, 0, 0, 'focus', 1, 20);
    this.hint = img(this, 0, 0, okHint(), 0.8, 21);
    this.bits = new Bits(this, 30);
    // Er den næste verden lige blevet åbnet, eller har hun aldrig været der, står markøren ved porten
    const gate = this.nodes.find((n) => n.gate && n.on), news = gate && !save.stars[w.to] && !save.been;
    const free = first && done && this.nodes.find((n) => n.i === 'endless');
    const last = this.nodes.find((n) => n.i === at), next = this.nodes.filter((n) => n.on && Number.isInteger(n.i)).pop();
    this.go(news ? gate : free ? free : last && !first ? last : next, true);
    if (news) this.openGate(gate);
    onKeys(this, {
      arrow: (dx, dy) => {
        const list = this.nodes.filter((n) => n.on);
        const n = towards(list, this.cur, dx, dy);
        if (n) this.go(n);
      },
      ok: () => this.ok(), back: () => false, mute: () => this.mute(), fun: () => this.fun(),
    });
    const targets = [
      { id: 'lyd', x: W - 40, y: 40, r: 60, hy: 10, down: () => this.mute() },
      ...(window.gemteSpil?.klar ? [{ id: 'gemte', x: 45, y: 45, r: 70, hy: 10, down: () => window.gemteSpil.aabn() }] : []),
      ...this.nodes.map((n) => ({ id: n, x: n.x, y: n.y, r: n.on ? 75 : 45, hy: 14, over: () => { if (n.on && this.cur !== n) this.go(n); }, down: () => { if (n.on) { this.go(n, true); this.ok(); } else play('no'); } })),
      ...this.pets.map((p) => ({ id: p, x: p.x, y: p.y - 28, r: 45, hy: 8, down: () => this.pet(p) })),
    ];
    snapTo(this, () => targets);
    startMusic();
  }
  pet(p) {
    if (!p.have) return play('no');
    p.hop = 1; play('giggle'); this.bits.burst('heart', p.x, p.y - 40, 4, { speed: 60, g: -40 });
  }
  openGate(g) {                               // låsen falder af, og porten går op
    this.leaving = true;
    g.s.setFrame('gate0');
    this.tweens.add({ targets: g.s, angle: { from: -5, to: 5 }, delay: 500, duration: 90, yoyo: true, repeat: 5, onComplete: () => {
      g.s.setAngle(0).setFrame('gate1'); this.leaving = false; play('gate');
      this.bits.burst('starSmall', g.x, g.y - 20, 14, { speed: 170 }); this.bits.burst('heart', g.x, g.y - 20, 6, { g: -40 });
    } });
  }
  fun() {                                     // joystick-klik: alle de rene dyr hopper
    play('giggle');
    for (const p of this.pets) if (p.have) p.hop = 1;
    this.bits.burst('heart', this.cur.x, this.cur.y - 30, 6, { speed: 90, g: -40 });
  }
  mute() { this.sound_.setFrame(toggleMute() ? 'mute' : 'sound'); }
  go(n, quiet) { this.cur = n; this.focus.setPosition(n.x, n.y - (n.to === undefined ? 0 : 14)); this.hint.setPosition(n.x, n.y + 86); if (!quiet) play('move'); }
  ok() {
    if (this.leaving) return;
    this.leaving = true;
    const n = this.cur, away = n.to !== undefined;
    if (!away) window.gemteSpil?.vis(false);
    if (n.gate) save.been = true;
    play(away ? 'gate' : 'wave');
    this.cameras.main.fadeOut(220, 255, 250, 240);
    this.cameras.main.once('camerafadeoutcomplete', () => (away ? this.scene.start('Map', { world: n.to }) : this.scene.start('Play', { level: n.i })));
  }
  update(t, delta) {
    watchSpeed(delta);
    const dt = Math.min(delta, 60) / 1000;
    this.focus.setScale(k(1 + Math.sin(t / 220) * 0.045));
    this.bits.update(dt);
    for (const p of this.pets) {
      if (!p.have) continue;
      p.hop = Math.max(0, p.hop - dt * 1.6);
      if (Math.random() < dt * 0.12 && !p.hop) p.hop = 1;
      const j = Math.sin((1 - p.hop) * Math.PI) * (p.hop > 0 ? 1 : 0);
      p.s.y = p.y - j * 26; p.s.rotation = Math.sin(t / 500 + p.phase) * 0.05;
    }
  }
}
