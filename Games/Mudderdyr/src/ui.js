// Fælles byggeklodser for scenerne: skalering, billeder, tal, baggrund, partikler.
import { W, H } from './data.js';
import { save, store } from './save.js';

const arg = Number(new URLSearchParams(location.search).get('skala'));
const small = /arm|aarch64/i.test(navigator.platform || '') || (navigator.deviceMemory && navigator.deviceMemory <= 1) || save.low;
const wanted = Math.min(innerWidth / W, innerHeight / H) * (devicePixelRatio || 1);
// S = rigtige pixels pr. spil-pixel. 1 på Raspberry Pi, op til 2 på skarpe skærme.
export const S = arg || (small ? 1 : Math.max(1, Math.min(2, Math.ceil(wanted * 4) / 4)));
export const k = (v = 1) => v / S;           // skala, der passer til atlasset

export function setupCamera(scene) { scene.cameras.main.setOrigin(0, 0).setZoom(S); scene.input.keyboard.addCapture('UP,DOWN,LEFT,RIGHT,SPACE'); }
export function img(scene, x, y, frame, scale = 1, depth = 0) { return scene.add.image(x, y, 'art', frame).setScale(k(scale)).setDepth(depth); }
export function num(scene, x, y, text, size = 30, depth = 0, color = '#4a3428') {
  return scene.add.text(x, y, String(text), { fontFamily: '"Arial Rounded MT Bold","Nunito","Baloo 2","DejaVu Sans",Arial,sans-serif', fontStyle: 'bold', fontSize: size + 'px', color, stroke: '#fffaf0', strokeThickness: 5, resolution: S }).setOrigin(0.5).setDepth(depth);
}
export function ground(scene, draw) {        // ét lærred genbruges til alle baggrunde
  if (scene.textures.exists('ground')) scene.textures.remove('ground');
  const t = scene.textures.createCanvas('ground', W * S, H * S), c = t.getContext();
  c.setTransform(S, 0, 0, S, 0, 0);
  draw(c);
  t.refresh();
  return scene.add.image(0, 0, 'ground').setOrigin(0).setScale(k()).setDepth(-1000);
}
export class Bits {                          // små ting, der flyver: genbruges i stedet for at laves på ny
  constructor(scene, max = 70) { this.scene = scene; this.all = Array.from({ length: max }, () => ({ s: img(scene, 0, 0, 'sparkle').setVisible(false), t: 0 })); this.n = 0; }
  add(frame, x, y, o = {}) {
    const p = this.all[this.n = (this.n + 1) % this.all.length];
    Object.assign(p, { vx: 0, vy: 0, g: 0, spin: 0, size: 1, life: 0.7, grow: 0 }, o);
    p.t = p.life;
    p.s.setFrame(frame).setPosition(x, y).setVisible(true).setAlpha(1).setRotation(0).setScale(k(p.size)).setDepth(o.depth ?? 1500);
    return p;
  }
  burst(frame, x, y, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + Math.random(), v = (o.speed || 110) * (0.6 + Math.random() * 0.6);
      this.add(frame, x, y, { g: 120, spin: Math.random() * 6 - 3, ...o, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, size: (o.size || 1) * (0.7 + Math.random() * 0.6) });
    }
  }
  update(dt) {
    for (const p of this.all) {
      if (p.t <= 0) continue;
      p.t -= dt;
      if (p.t <= 0) { p.s.setVisible(false); continue; }
      p.vy += p.g * dt; p.s.x += p.vx * dt; p.s.y += p.vy * dt; p.s.rotation += p.spin * dt;
      if (p.grow) p.s.setScale(k(p.size + p.grow * (1 - p.t / p.life)));
      p.s.setAlpha(Math.min(1, (p.t / p.life) * 2));
    }
  }
}
// Går spillet for langsomt i skarp opløsning, huskes det, og næste gang bruges den lave.
let slow = 0, seen = 0;
export function watchSpeed(delta) {
  if (S === 1 || save.low || document.hidden || arg) return;
  seen++;
  if (seen > 60 && delta > 34 && delta < 500) slow++;
  if (seen > 600) { if (slow > 240) { save.low = true; store(); } slow = 0; seen = 0; }
}
// Piletast: find det nærmeste punkt i den retning.
export function towards(list, from, dx, dy) {
  let best = null, bs = 1e9;
  for (const n of list) {
    if (n === from) continue;
    const x = n.x - from.x, y = n.y - from.y, along = x * dx + y * dy, side = Math.abs(x * dy - y * dx);
    if (along < 12 || side > along * 2.2) continue;
    const s = along + side * 1.6;
    if (s < bs) { bs = s; best = n; }
  }
  return best;
}
// Hjælpebilleder: controllerens knap og joystick, når den har været i brug, og ellers tasterne.
export const okHint = () => (window.controller.known ? 'ctrlButton' : 'space');
export const moveHint = () => (window.controller.known ? 'ctrlStick' : 'arrows');
export function onKeys(scene, h) {
  scene.input.keyboard.on('keydown', (e) => {
    const d = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] }[e.key];
    if (d) return h.arrow(...d);
    if (e.repeat) return;
    if (e.key === ' ' || e.key === 'Enter') h.ok();
    else if (e.key === 'Escape' || e.key === 'Backspace') { if (h.back() !== false) e.preventDefault(); }   // false = ingen steder at gå tilbage til
    else if (e.key === 'h' || e.key === 'H') { e.preventDefault(); h.fun(); }
    else if (e.key === 'm' || e.key === 'M') h.mute();
  });
}
// Hånden snapper hen til det nærmeste mål, og et klik gælder det, hånden peger på.
//   targets()  giver { id, x, y, r } for runde mål eller { id, x, y, w, h } for kort, samt over() og down().
//              hx og hy flytter spidsen af fingeren, så hånden ikke dækker det, hun skal se
//   miss(x, y) kaldes ved et klik langt fra alle mål
export function snapTo(scene, targets, miss) {
  const EDGE = 40;                            // så langt uden for et kort fanges hånden
  let held = null;
  const find = (x, y) => {
    let best = null, bs = 1;
    for (const t of targets()) {
      let d = t.w ? Math.hypot(Math.max(0, Math.abs(x - t.x) - t.w / 2), Math.max(0, Math.abs(y - t.y) - t.h / 2)) / EDGE : Math.hypot(x - t.x, y - t.y) / t.r;
      if (t.id === held) d -= 0.1;            // hold lidt fast, så den ikke flimrer mellem to
      if (d < bs) { bs = d; best = t; }
    }
    if (best?.id !== held) { held = best?.id ?? null; best?.over?.(); }
    return best;
  };
  window.controller.snap = (cx, cy) => {
    const b = scene.game.canvas.getBoundingClientRect(), z = b.width / W, t = find((cx - b.left) / z, (cy - b.top) / z);
    return t && { x: b.left + (t.x + (t.hx || 0)) * z, y: b.top + (t.y + (t.hy || 0)) * z };
  };
  scene.input.on('pointerdown', (p) => {
    const x = p.x / S, y = p.y / S, t = find(x, y);
    if (t) t.down(); else miss?.(x, y);
    window.controller.snapNow();              // et klik åbner tit nye knapper
  });
}
