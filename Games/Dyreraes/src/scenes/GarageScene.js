// Garagen: bilen på en drejeskive og fire ting at købe. Pilen til højre kører videre.
import { W, H, PRICES, UPGRADES, PAINT, COLORS } from '../data.js';
import { S, k, img, num, panel, canvas, setupCamera, Bits, CONFETTI, okHint, setHandlers, pollMenu, leave, enter, turboButton, watchSpeed } from '../ui.js';
import { carTexture, bucket } from '../art.js';
import { setPen } from '../../../Koerespil/src/art/pen.js';
import { THEMES } from '../../../Mudderdyr/src/ground.js';
import { save, store } from '../save.js';
import { play, startMusic } from '../sfx.js';

const TY = 462, TILES = ['motor', 'daek', 'turbo', 'maling', 'koer'], TX = [122, 301, 480, 659, 838], TW = 160, TH = 212;

export default class GarageScene extends Phaser.Scene {
  constructor() { super('Garage'); }
  create({ to = {} } = {}) {                     // to: det, kortet skal vide, når hun kører videre
    setupCamera(this); enter(this); this.to = to; turboButton(false); window.gemteSpil?.vis(true);
    canvas(this, 'garagerum', W, H, (c) => {
      c.fillStyle = '#ffe2ab'; c.fillRect(0, 0, W, H); c.fillStyle = '#f7d08d'; for (let x = 0; x < W; x += 96) c.fillRect(x, 0, 48, 330);
      c.fillStyle = '#b9bfca'; c.fillRect(0, 262, W, H); c.fillStyle = '#a9b0bd'; for (let x = -60; x < W; x += 120) { c.beginPath(); c.moveTo(x, 262); c.lineTo(x + 60, 262); c.lineTo(x + 20, H); c.lineTo(x - 100, H); c.fill(); }
      c.strokeStyle = '#8a5a3a'; c.lineWidth = 7; c.beginPath(); c.moveTo(0, 262); c.lineTo(W, 262); c.stroke();
      // vindue og hylde
      c.fillStyle = '#bfe6f7'; c.strokeStyle = '#8a5a3a'; c.lineWidth = 7; c.beginPath(); c.roundRect(708, 66, 156, 104, 12); c.fill(); c.save(); c.clip(); c.fillStyle = THEMES.meadow.base; c.beginPath(); c.ellipse(750, 176, 90, 38, 0, 0, 7); c.ellipse(850, 180, 70, 46, 0, 0, 7); c.fill(); c.restore(); c.beginPath(); c.roundRect(708, 66, 156, 104, 12); c.moveTo(786, 66); c.lineTo(786, 170); c.stroke();
      c.fillStyle = '#a9713d'; c.strokeStyle = '#6e452a'; c.lineWidth = 3; c.beginPath(); c.roundRect(60, 186, 200, 15, 5); c.fill(); c.stroke();
      setPen(c); COLORS.slice(0, 3).forEach((q, i) => { c.save(); c.translate(94 + i * 64, 162); c.scale(0.9, 0.9); bucket(q); c.restore(); });
      for (const [r, col] of [[1.06, 'rgba(50,40,40,.25)'], [1, '#6c7484'], [0.92, '#e3e7ee'], [0.84, '#cdd3de']]) { c.beginPath(); c.ellipse(480, 262 + (r > 1 ? 10 : 0), 206 * r, 78 * r, 0, 0, 7); c.fillStyle = col; c.fill(); }
    });
    img(this, 480, 250, 'carShadow', 2.5, 1);
    this.car = this.add.image(480, 236, '__DEFAULT').setDepth(2); this.nanna = img(this, 462, 190, 'head_nanna', 2.1, 3);
    panel(this, 148, 44, 126, 50, { depth: 5 }); this.coin = img(this, 112, 44, 'coin', 1, 6); this.money = num(this, 164, 45, save.coins, 30, 6);
    this.tiles = TILES.map((id, i) => {
      const t = { id, x: TX[i], y: TY, i };
      if (id === 'koer') { t.pic = img(this, t.x, TY, 'play', 1.5, 6); t.size = 1.5; return t; }
      panel(this, t.x, TY, TW, TH, { depth: 4 });
      if (id === 'maling') { t.pic = null; t.size = 1; } else { t.pic = img(this, t.x, TY - 52, id, 1.25, 6); t.size = 1.25; t.pips = [0, 1, 2].map((q) => img(this, t.x + (q - 1) * 32, TY + 14, 'pipOff', 1.15, 6)); }
      t.coin = img(this, t.x - 26, TY + 66, 'coin', 1.15, 6); t.price = num(this, t.x + 22, TY + 67, '', 38, 6); t.done = img(this, t.x, TY + 66, 'check', 1.3, 6);
      return t;
    });
    this.focus = this.add.graphics().setDepth(5); this.hint = img(this, 0, 0, okHint(), 0.68, 10);
    this.bits = new Bits(this, 50); this.t = 0; this.hop = 0;
    this.draw();
    this.go(this.tiles.find((t) => t.pips && this.cost(t) && this.cost(t) <= save.coins) || this.tiles[4]);
    startMusic(false);
    const out = () => { play('open'); leave(this, 'Map', this.to); };
    this.out = out;
    setHandlers({ arrow: (dx) => dx && this.move(dx), ok: () => this.choose(), back: out, fun: () => { play('honk'); this.hop = 0.001; }, tap: (x, y) => this.tap(x, y) });
    this.input.on('pointerdown', (p) => { if (!window.controller.direct) this.tap(p.x / S, p.y / S); });
  }
  cost(t) { return t.id === 'maling' ? PAINT : t.pips ? PRICES[save.car[t.id]] || 0 : 0; }        // 0 = alt er købt
  next() { return (save.color + 1) % COLORS.length; }
  draw() {
    this.car.setTexture(carTexture(this, S, COLORS[save.color], save.car, 2.5)).setScale(k());
    this.money.setText(save.coins);
    for (const t of this.tiles) {
      if (t.id === 'koer') continue;
      const p = this.cost(t), ok = p <= save.coins;
      t.pips?.forEach((q, i) => q.setFrame(save.car[t.id] > i ? 'pipOn' : 'pipOff'));
      t.coin.setVisible(!!p).setAlpha(ok ? 1 : 0.4); t.price.setText(p || '').setAlpha(ok ? 1 : 0.4); t.done.setVisible(!p);
      if (t.id === 'maling') {
        t.pic?.destroy(); const key = 'spand' + this.next();
        if (!this.textures.exists(key)) { const x = this.textures.createCanvas(key, 110 * S, 110 * S), c = x.getContext(); c.setTransform(S * 2, 0, 0, S * 2, 55 * S, 55 * S); setPen(c); bucket(COLORS[this.next()]); x.refresh(); }
        t.pic = this.add.image(t.x, TY - 38, key).setScale(k()).setDepth(6);
      }
    }
  }
  go(t) { this.sel = t; const g = this.focus.clear().lineStyle(9, 0xff9a1f, 1); if (t.id === 'koer') g.strokeCircle(t.x, t.y, 70); else g.strokeRoundedRect(t.x - TW / 2 - 4, t.y - TH / 2 - 4, TW + 8, TH + 8, 22); }
  move(dx) { const t = this.tiles[this.sel.i + dx]; if (t) { play('move'); this.go(t); } }
  tap(x, y) { const t = this.tiles.find((q) => Math.abs(q.x - x) < TW / 2 && Math.abs(q.y - y) < TH / 2); if (t) { this.go(t); this.choose(); } return true; }
  choose() {
    const t = this.sel; if (t.id === 'koer') { this.out(); return; }
    const p = this.cost(t);
    if (!p || p > save.coins) {                  // alt er købt, eller der er ikke mønter nok: ryst mønten
      play('no'); const q = p ? t.coin : t.done, x = q.x; if (this.tweens.isTweening(q)) return;
      this.tweens.add({ targets: q, x: x + 7, duration: 55, yoyo: true, repeat: 3, onComplete: () => { q.x = x; } }); return;
    }
    save.coins -= p; if (t.id === 'maling') save.color = this.next(); else save.car[t.id]++;
    store(); play(t.id === 'maling' ? 'paint' : 'buy'); this.draw(); this.hop = 0.001;
    this.bits.burst(t.id === 'maling' ? ['drop', 'star'] : CONFETTI, 480, 210, 24, { speed: 230, life: 1.1, g: 260 });
  }
  update(_, ms) {
    const dt = Math.min(ms, 50) / 1000; this.t += dt; if (!this.leaving) pollMenu(); watchSpeed(ms);
    if (this.hop) { this.hop += dt / 0.55; if (this.hop >= 1) this.hop = 0; }
    const up = this.hop ? Math.sin(this.hop * Math.PI) * 34 : 0, glad = up > 0 || Math.floor(this.t / 3) % 3 === 2;
    this.car.y = 236 - up; this.nanna.setFrame(`head_nanna${glad ? 'glad' : ''}`).setPosition(462, 190 - up * 1.15 + Math.sin(this.t * 3) * 1.5);
    this.focus.setAlpha(0.75 + 0.25 * Math.sin(this.t * 6));
    for (const t of this.tiles) if (t.pic && t.id !== 'maling') t.pic.setScale(k(t.size * (t === this.sel ? 1 + 0.06 * Math.sin(this.t * 6) : 1)));
    this.hint.setPosition(this.sel.x, TY + TH / 2 + 4 + Math.sin(this.t * 5) * 2);
    this.bits.update(dt);
  }
}
