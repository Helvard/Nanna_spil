// Fælles byggeklodser for scenerne: skarphed, billeder, tal, partikler, taster, joystick og finger.
import { W, H } from './data.js';
import { save, store } from './save.js';
import { isIPad, touchStick, startTouch } from '../../Koerespil/src/systems/touch.js';
export { isIPad };

const arg = Number(new URLSearchParams(location.search).get('skala'));
const small = /arm|aarch64/i.test(navigator.platform || '') || (navigator.deviceMemory && navigator.deviceMemory <= 1) || save.low;
const wanted = Math.min(innerWidth / W, innerHeight / H) * (devicePixelRatio || 1);
// S = rigtige pixels pr. spil-pixel. 1 på Raspberry Pi, op til 2 på skarpe skærme.
export const S = arg || (small ? 1 : Math.max(1, Math.min(2, Math.ceil(wanted * 4) / 4)));
export const k = (v = 1) => v / S;

export function setupCamera(scene) { scene.cameras.main.setOrigin(0, 0).setZoom(S); scene.input.keyboard.addCapture('UP,DOWN,LEFT,RIGHT,SPACE'); }
export function img(scene, x, y, frame, scale = 1, depth = 0) { return scene.add.image(x, y, 'art', frame).setScale(k(scale)).setDepth(depth); }
export const head = (scene, x, y, who, scale = 1, depth = 0, mood = '') => img(scene, x, y, `head_${who}${mood}`, scale, depth);
export function num(scene, x, y, text, size = 30, depth = 0, color = '#4a3428') {
  return scene.add.text(x, y, String(text), { fontFamily: '"Arial Rounded MT Bold","Nunito","Baloo 2","DejaVu Sans",Arial,sans-serif', fontStyle: 'bold', fontSize: size + 'px', color, stroke: '#fffaf0', strokeThickness: 5, resolution: S }).setOrigin(0.5).setDepth(depth);
}
export function panel(scene, x, y, w, h, { fill = 0xfffaf0, line = 0xc9a06a, r = 18, depth = 0, lw = 4 } = {}) {
  const g = scene.add.graphics().setDepth(depth);
  g.fillStyle(0x5a4123, 0.35).fillRoundedRect(x - w / 2, y - h / 2 + 5, w, h, r).fillStyle(fill, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, r).lineStyle(lw, line, 1).strokeRoundedRect(x - w / 2, y - h / 2, w, h, r);
  return g;
}
// Et lærred, der tegnes én gang. Det samme navn genbruges, så hukommelsen ikke vokser.
export function canvas(scene, name, w, h, draw) {
  if (scene.textures.exists(name)) scene.textures.remove(name);
  const t = scene.textures.createCanvas(name, Math.ceil(w * S), Math.ceil(h * S)), c = t.getContext();
  c.setTransform(S, 0, 0, S, 0, 0); draw(c); t.refresh();
  return scene.add.image(0, 0, name).setOrigin(0).setScale(k()).setDepth(-5000);
}
export class Bits {                               // små ting, der flyver: genbruges i stedet for at laves på ny
  constructor(scene, max = 70) { this.all = Array.from({ length: max }, () => ({ s: img(scene, 0, 0, 'star').setVisible(false), t: 0 })); this.n = 0; }
  add(frame, x, y, o = {}) {
    const p = this.all[this.n = (this.n + 1) % this.all.length];
    Object.assign(p, { vx: 0, vy: 0, g: 0, spin: 0, size: 1, life: 0.7, grow: 0, rot: 0 }, o); p.t = p.life;
    p.s.setFrame(frame).setPosition(x, y).setVisible(true).setAlpha(1).setRotation(p.rot).setScale(k(p.size)).setDepth(o.depth ?? 5000).clearTint();
    if (o.tint) p.s.setTint(o.tint);
    return p;
  }
  burst(frame, x, y, n, o = {}) {
    for (let i = 0; i < n; i++) {
      const a = (i / n) * 6.28 + Math.random(), v = (o.speed || 110) * (0.6 + Math.random() * 0.6);
      this.add(Array.isArray(frame) ? frame[i % frame.length] : frame, x, y, { g: 120, spin: Math.random() * 6 - 3, ...o, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 40, size: (o.size || 1) * (0.7 + Math.random() * 0.6) });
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
export const CONFETTI = ['conf0', 'conf1', 'conf2', 'conf3', 'conf4'];

// Går spillet for langsomt i skarp opløsning, huskes det, og næste gang bruges den lave.
let slow = 0, seen = 0;
export function watchSpeed(delta) {
  if (S === 1 || save.low || document.hidden || arg) return;
  seen++;
  if (seen > 60 && delta > 34 && delta < 500) slow++;
  if (seen > 600) { if (slow > 240) { save.low = true; store(); } slow = 0; seen = 0; }
}

// ---------- Styring ----------
// Hjælpebilleder: finger på iPad, controllerens knap og joystick, når den har været i brug, og ellers tasterne.
export const okHint = () => (isIPad ? 'finger' : window.controller.known ? 'button' : 'space');
export const moveHint = () => (isIPad ? 'finger' : window.controller.known ? 'stick' : 'keys');
const held = new Set(), ARROWS = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
addEventListener('keydown', (e) => { if (ARROWS[e.key]) held.add(e.key); });
addEventListener('keyup', (e) => held.delete(e.key));
addEventListener('blur', () => held.clear());
// Hvor hun peger lige nu, -1 til 1. Taster, joystick og finger virker ens.
export function steering() {
  let x = 0, y = 0;
  for (const q of held) { x += ARROWS[q][0]; y += ARROWS[q][1]; }
  if (!x && !y) { const s = window.controller.stick; x = s.x; y = s.y; }
  if (!x && !y) { x = touchStick.x; y = touchStick.y; }
  const l = Math.hypot(x, y); return l > 1 ? { x: x / l, y: y / l } : { x, y };
}
// Scenen, der er fremme, sætter h: { arrow(dx, dy), ok(), back(), fun(), tap(x, y) }. back giver false, når der ikke er noget at gå tilbage til.
let h = null, stickFree = true;
export function setHandlers(next) { h = next; stickFree = false; }
export function pollMenu() {                      // joysticket flytter markøren ét hak ad gangen
  const s = window.controller.stick, m = Math.max(Math.abs(s.x), Math.abs(s.y));
  if (m < 0.35) stickFree = true;
  else if (m > 0.55 && stickFree) { stickFree = false; if (Math.abs(s.x) > Math.abs(s.y)) h.arrow?.(Math.sign(s.x), 0); else h.arrow?.(0, Math.sign(s.y)); }
}
export function startInput(game, mute) {
  addEventListener('keydown', (e) => {
    if (!h || e.ctrlKey || e.metaKey || e.altKey || window.gemteSpil?.aaben) return;
    if (ARROWS[e.key]) { e.preventDefault(); if (!e.repeat) h.arrow?.(...ARROWS[e.key]); return; }
    if (e.repeat) return;
    const q = e.key.toLowerCase();
    if (q === ' ' || q === 'enter') { e.preventDefault(); h.ok?.(); } else if (q === 'escape' || q === 'backspace') { if (h.back?.() !== false) e.preventDefault(); } else if (q === 'h') { e.preventDefault(); h.fun?.(); } else if (q === 'm') mute();
  });
  startTouch({
    tap: (cx, cy) => { const b = game.canvas.getBoundingClientRect(); return !!h?.tap?.(((cx - b.left) / b.width) * W, ((cy - b.top) / b.height) * H); },
    honk: () => h?.ok?.(),
  });
  // Knappen nederst til højre er hornet i Kørespil. Her er den turboen, og den er der kun under løbet.
  const b = document.getElementById('ks-horn');
  if (b) b.innerHTML = '<svg viewBox="0 0 100 100" stroke="#4a3428" stroke-width="5" stroke-linejoin="round"><g transform="rotate(-45 50 50)"><path d="M18 42Q2 50 18 58Z" fill="#ff9f1c"/><path d="M26 34L12 20L34 30ZM26 66L12 80L34 70Z" fill="#ef4b55"/><path d="M20 34H60Q84 38 94 50Q84 62 60 66H20Z" fill="#fff"/><circle cx="58" cy="50" r="8" fill="#6cc5f0"/></g></svg>';
  turboButton(false);
}
export function turboButton(on) { const b = document.getElementById('ks-horn'); if (b) b.style.display = on ? '' : 'none'; }
// Skifter scene gennem en kort lukning af billedet.
export function leave(scene, key, data) {
  if (scene.leaving) return; scene.leaving = true; setHandlers({});
  scene.cameras.main.fadeOut(220, 74, 52, 40); scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}
export const enter = (scene) => { scene.leaving = false; scene.cameras.main.fadeIn(260, 74, 52, 40); };
