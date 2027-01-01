// Kortet: otte baner på en snoet vej og garagen nedenunder.
import { W, H, TRACKS, COLORS, PRICES, UPGRADES } from '../data.js';
import { S, k, img, num, panel, canvas, setupCamera, Bits, CONFETTI, okHint, setHandlers, pollMenu, leave, enter, turboButton, watchSpeed } from '../ui.js';
import { makeTrack } from '../track.js';
import { drawThumb, themeOf } from '../ground.js';
import { carTexture } from '../art.js';
import { THEMES, DECO, rng } from '../../../Mudderdyr/src/ground.js';
import { save, store, isOpen } from '../save.js';
import { play, toggleMute, startMusic } from '../sfx.js';

const CW = 196, CH = 142, X = [136, 365, 594, 823], Y = [160, 334];
const SPOT = TRACKS.map((_, i) => ({ x: i < 4 ? X[i] : X[7 - i], y: Y[i < 4 ? 0 : 1] }));       // øverste række mod højre, nederste tilbage igen
export const canBuy = () => UPGRADES.some((u) => save.car[u] < 3 && PRICES[save.car[u]] <= save.coins);

export default class MapScene extends Phaser.Scene {
  constructor() { super('Map'); }
  // at: banen, hun kommer fra. news: den bane, der lige er blevet åbnet
  create({ at = null, news = null } = {}) {
    setupCamera(this); enter(this); turboButton(false); window.gemteSpil?.vis(true);
    canvas(this, 'kort', W, H, (c) => {
      const th = THEMES.meadow, rand = rng(8);
      c.fillStyle = th.base; c.fillRect(0, 0, W, H); c.globalAlpha = 0.6;
      for (let i = 0; i < 46; i++) { c.fillStyle = th.blot[i % 2]; c.beginPath(); c.ellipse(rand() * W, rand() * H, 40 + rand() * 90, 22 + rand() * 45, 0, 0, 7); c.fill(); }
      c.globalAlpha = 1; c.lineCap = c.lineJoin = 'round';
      const way = () => { c.beginPath(); c.moveTo(X[0], Y[0]); c.lineTo(X[3] + 40, Y[0]); c.arcTo(X[3] + 124, Y[0], X[3] + 124, Y[0] + 80, 50); c.arcTo(X[3] + 124, Y[1], X[3], Y[1], 50); c.lineTo(X[0], Y[1]); c.lineTo(X[0], 510); c.lineTo(480, 510); };
      for (const [w, col] of [[54, 'rgba(60,50,20,.13)'], [46, th.edge], [38, th.path]]) { way(); c.lineWidth = w; c.strokeStyle = col; c.stroke(); }
      for (const [n, x, y, i] of [['tree', 742, 592, 0], ['bush', 800, 590, 0], ['tree', 890, 588, 0], ['bush', 48, 590, 1], ['tree', 926, 470, 0], ['flower', 700, 560, 2], ['flower', 836, 462, 3], ['flower', 242, 596, 1], ['flower', 60, 470, 0], ['tuft', 210, 462, 0], ['tuft', 762, 460, 0], ['flower', 480, 70, 3], ['tuft', 600, 66, 0], ['flower', 300, 60, 4]]) { c.save(); c.translate(x, y); DECO[n].draw(c, i); c.restore(); }
      TRACKS.forEach((t, i) => {
        const { x, y } = SPOT[i], open = isOpen(i);
        c.save(); c.translate(x - CW / 2, y - CH / 2); c.beginPath(); c.roundRect(0, 6, CW, CH, 22); c.fillStyle = 'rgba(70,50,25,.35)'; c.fill();
        c.beginPath(); c.roundRect(0, 0, CW, CH, 22); c.fillStyle = open ? themeOf(t).base : '#cdc8bb'; c.fill(); c.save(); c.clip();
        c.translate(CW / 2 - 8, CH / 2); if (!open) { c.filter = 'grayscale(1)'; c.globalAlpha = 0.4; } drawThumb(c, makeTrack(t.pts), t, CW - 46, CH - 30); c.restore();
        c.beginPath(); c.roundRect(0, 0, CW, CH, 22); c.strokeStyle = '#fffaf0'; c.lineWidth = 6; c.stroke(); c.restore();
      });
      // garagen er en flise nederst
      c.save(); c.translate(480, 510); c.beginPath(); c.roundRect(-170, -58, 340, 132, 24); c.fillStyle = 'rgba(70,50,25,.35)'; c.fill(); c.beginPath(); c.roundRect(-170, -64, 340, 132, 24); c.fillStyle = '#ffe2ab'; c.fill(); c.strokeStyle = '#fffaf0'; c.lineWidth = 6; c.stroke();
      c.beginPath(); c.roundRect(-88, -46, 176, 98, [20, 20, 8, 8]); c.fillStyle = '#54475a'; c.fill(); c.strokeStyle = '#3a2f3e'; c.lineWidth = 4; c.stroke();
      for (let i = 0; i < 2; i++) { c.beginPath(); c.roundRect(-85, -44 + i * 11, 170, 10, 4); c.fillStyle = i ? '#d9e2ea' : '#eef3f7'; c.fill(); c.strokeStyle = '#8794a3'; c.lineWidth = 1.6; c.stroke(); } c.restore();
    });
    this.items = TRACKS.map((t, i) => {
      const p = SPOT[i], open = isOpen(i);
      const cup = open ? img(this, p.x + CW / 2 - 24, p.y + CH / 2 - 24, 'cup' + save.cups[i], 0.95, 5) : img(this, p.x, p.y, 'lock', 1.25, 5);
      return { ...p, w: CW, h: CH, i, open, cup };
    });
    this.add.image(480, 522, carTexture(this, S, COLORS[save.color], save.car, 1.1)).setScale(k(1)).setDepth(6);
    img(this, 480, 505, 'head_nanna', 0.95, 7);
    img(this, 352, 510, 'daek', 1, 6); img(this, 610, 510, 'motor', 0.95, 6);
    this.garage = { x: 480, y: 512, w: 340, h: 132, garage: true, open: true };
    this.items.push(this.garage);
    if (canBuy()) { this.bubble = img(this, 636, 452, 'coinBig', 0.9, 8); }        // hun har råd til noget
    panel(this, 148, 44, 126, 50, { depth: 5 }); img(this, 112, 44, 'coin', 1, 6); num(this, 164, 45, save.coins, 30, 6);
    this.mute = img(this, W - 36, 36, save.mute ? 'mute' : 'sound', 1, 9);
    this.focus = this.add.graphics().setDepth(4); this.hint = img(this, 0, 0, okHint(), 0.62, 10);
    this.bits = new Bits(this, 40); this.t = 0;
    const best = news ?? at ?? Math.max(...TRACKS.map((_, i) => (isOpen(i) ? i : 0)));
    this.go(this.items[best]);
    if (news !== null) this.time.delayedCall(350, () => { play('unlock'); this.bits.burst(CONFETTI, this.sel.x, this.sel.y, 26, { speed: 190, life: 1.3, g: 200 }); });
    startMusic(false);
    setHandlers({ arrow: (x, y) => this.move(x, y), ok: () => this.choose(), back: () => false, fun: () => { play('honk'); this.bits.burst('star', 480, 500, 8); }, tap: (x, y) => this.tap(x, y) });
    this.input.on('pointerdown', (p) => { if (!window.controller.direct) this.tap(p.x / S, p.y / S); });
  }
  setMute() { this.mute.setFrame(toggleMute() ? 'mute' : 'sound'); }
  go(it) { this.sel = it; const g = this.focus.clear(); g.lineStyle(9, 0xff9a1f, 1).strokeRoundedRect(it.x - it.w / 2 - 5, it.y - it.h / 2 - 5, it.w + 10, it.h + 10, 27); }
  move(dx, dy) {
    const s = this.sel; let to = null;
    if (s.garage) to = dy < 0 ? this.items.slice(0, 8).filter((q) => q.open).sort((a, b) => (b.y - a.y) || Math.abs(a.x - s.x) - Math.abs(b.x - s.x))[0] : null;
    else if (dy > 0 && s.y === Y[1]) to = this.garage;
    else to = this.items.find((q) => !q.garage && (dx ? q.y === s.y && q.x === X[X.indexOf(s.x) + dx] : q.x === s.x && q.y === Y[Y.indexOf(s.y) + dy]));
    if (to && !to.open && dy > 0) to = this.garage;            // nederste række er låst endnu: hop over den
    if (!to || to === s) return;
    if (!to.open) { play('no'); this.shake(to); return; }
    play('move'); this.go(to);
  }
  shake(it) { this.tweens.add({ targets: it.cup, x: it.x + 7, duration: 55, yoyo: true, repeat: 3, onComplete: () => { it.cup.x = it.x; } }); }
  tap(x, y) {
    if (x > W - 64 && y < 64) { this.setMute(); return true; }
    const it = this.items.find((q) => Math.abs(q.x - x) < q.w / 2 && Math.abs(q.y - y) < q.h / 2);
    if (!it) return true;
    if (!it.open) { play('no'); this.shake(it); } else { this.go(it); this.choose(); }
    return true;
  }
  choose() { play('open'); if (this.sel.garage) leave(this, 'Garage', {}); else leave(this, 'Race', { i: this.sel.i }); }
  update(_, ms) {
    const dt = Math.min(ms, 50) / 1000; this.t += dt; if (!this.leaving) pollMenu(); watchSpeed(ms);
    this.focus.setAlpha(0.75 + 0.25 * Math.sin(this.t * 6));
    this.hint.setPosition(this.sel.x - this.sel.w / 2 + 44, this.sel.y + this.sel.h / 2 - 6 + Math.sin(this.t * 5) * 3);
    if (this.bubble) this.bubble.setScale(k(0.9 + 0.12 * Math.sin(this.t * 6)));
    this.bits.update(dt);
  }
}
