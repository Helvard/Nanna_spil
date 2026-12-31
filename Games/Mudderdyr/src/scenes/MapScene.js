import { W, H, LEVELS, ANIMALS } from '../data.js';
import { ground, img, num, k, setupCamera, towards, onKeys, okHint, Bits, watchSpeed, snapTo } from '../ui.js';
import { THEMES, baseGround, drawRoads, DECO, rng } from '../ground.js';
import { makePath } from '../path.js';
import { ANIMAL_LIST } from '../art.js';
import { save, cleared } from '../save.js';
import { play, toggleMute, startMusic } from '../sfx.js';

const NODES = [[112, 290], [262, 175], [412, 300], [562, 165], [712, 290], [858, 175]];

export default class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }
  create() {
    setupCamera(this);
    this.open = Math.min(cleared(), LEVELS.length - 1);
    this.leaving = false;
    window.gemteSpil?.vis(true);
    ground(this, (c) => {
      const rand = rng(5), th = THEMES.meadow;
      baseGround(c, th, rand);
      LEVELS.forEach((l, i) => {             // hver bane har sin egen farvede plet på kortet
        const [x, y] = NODES[i];
        if (!i) return;
        for (const [r, a] of [[128, 0.35], [120, 0.45], [111, 1]]) { c.globalAlpha = a; c.fillStyle = THEMES[l.theme].base; c.beginPath(); c.ellipse(x, y + 5, r, r * 0.8, 0, 0, 7); c.fill(); }
        c.globalAlpha = 1;
      });
      const road = makePath(NODES);
      drawRoads(c, [road.points.map(([x, y]) => [x, y])], { edge: '#c9ae72', path: '#f3e4b8' }, 0.55);
      LEVELS.forEach((l, i) => {
        const [x, y] = NODES[i], th2 = THEMES[l.theme], r2 = rng(i + 31), put = [];
        const free = (px, py, r) => Math.hypot(px - x, (py - 12 - y) * 1.1) > 50 + r && Math.hypot(px - x, (py - r * 0.6 - y) * 1.2) < 124 - r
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

    this.nodes = NODES.map(([x, y], i) => {
      const on = i <= this.open;
      const s = img(this, x, y, on ? 'node' : 'nodeOff', 1, 10);
      if (on) {
        num(this, x, y - 3, i + 1, 34, 11);
        for (let j = 0; j < 3; j++) img(this, x + (j - 1) * 24, y + 49 - (j === 1 ? -4 : 0), save.stars[i] > j ? 'starSmall' : 'starSmallEmpty', 1, 12);
      } else img(this, x, y - 4, 'lock', 1, 11);
      return { x, y, i, on, s };
    });

    this.pets = ANIMAL_LIST.map((a, i) => {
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
    this.go(this.nodes[this.open], true);
    onKeys(this, {
      arrow: (dx, dy) => {
        const list = this.nodes.filter((n) => n.on);
        const n = towards(list, this.cur, dx, dy) || (dx && list[this.cur.i + dx]);
        if (n) this.go(n);
      },
      ok: () => this.ok(), back: () => false, mute: () => this.mute(), fun: () => this.fun(),
    });
    const targets = [
      { id: 'lyd', x: W - 40, y: 40, r: 60, hy: 10, down: () => this.mute() },
      ...(window.gemteSpil?.klar ? [{ id: 'gemte', x: 45, y: 45, r: 70, hy: 10, down: () => window.gemteSpil.aabn() }] : []),
      ...this.nodes.map((n) => ({ id: n, x: n.x, y: n.y, r: n.on ? 85 : 45, hy: 14, over: () => { if (n.on && this.cur !== n) this.go(n); }, down: () => { if (n.on) { this.go(n, true); this.ok(); } else play('no'); } })),
      ...this.pets.map((p) => ({ id: p, x: p.x, y: p.y - 28, r: 45, hy: 8, down: () => this.pet(p) })),
    ];
    snapTo(this, () => targets);
    startMusic();
  }
  pet(p) {
    if (!p.have) return play('no');
    p.hop = 1; play('giggle'); this.bits.burst('heart', p.x, p.y - 40, 4, { speed: 60, g: -40 });
  }
  fun() {                                     // joystick-klik: alle de rene dyr hopper
    play('giggle');
    for (const p of this.pets) if (p.have) p.hop = 1;
    this.bits.burst('heart', this.cur.x, this.cur.y - 30, 6, { speed: 90, g: -40 });
  }
  mute() { this.sound_.setFrame(toggleMute() ? 'mute' : 'sound'); }
  go(n, quiet) { this.cur = n; this.focus.setPosition(n.x, n.y); this.hint.setPosition(n.x, n.y + 86); if (!quiet) play('move'); }
  ok() {
    if (this.leaving) return;
    this.leaving = true;
    window.gemteSpil?.vis(false);
    play('wave');
    this.cameras.main.fadeOut(220, 255, 250, 240);
    this.cameras.main.once('camerafadeoutcomplete', () => this.scene.start('Play', { level: this.cur.i }));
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
