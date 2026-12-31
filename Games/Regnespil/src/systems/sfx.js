// Små lydeffekter lavet direkte med Web Audio, så der ikke skal hentes lydfiler.
// Tonerne stiger, når hun tæller æbler, så hun kan "høre" antallet vokse.

const SCALE = [523.25, 587.33, 659.25, 698.46, 783.99, 880.0, 987.77, 1046.5, 1174.66, 1318.51, 1396.91];

export default class Sfx {
  constructor(scene) {
    this.scene = scene;
    this.muted = false;
  }

  get ctx() {
    const ctx = this.scene.sound.context;
    if (!ctx || this.muted) return null;
    if (ctx.state === 'suspended') ctx.resume();
    return ctx;
  }

  tone(freq, { start = 0, dur = 0.12, type = 'square', vol = 0.08, slideTo = null } = {}) {
    const ctx = this.ctx;
    if (!ctx) return;
    const t0 = ctx.currentTime + start;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, t0);
    if (slideTo) osc.frequency.exponentialRampToValueAtTime(slideTo, t0 + dur);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    osc.connect(gain).connect(ctx.destination);
    osc.start(t0);
    osc.stop(t0 + dur + 0.02);
  }

  // n = hvilket æble i rækken (1, 2, 3 ...)
  count(n) {
    const f = SCALE[Math.max(0, Math.min(SCALE.length - 1, n - 1))];
    this.tone(f, { dur: 0.1, type: 'triangle', vol: 0.12 });
  }

  pick(n) {
    this.count(n);
    this.tone(220, { dur: 0.05, type: 'square', vol: 0.03 });
  }

  happy() {
    [523.25, 659.25, 783.99, 1046.5].forEach((f, i) =>
      this.tone(f, { start: i * 0.09, dur: 0.16, type: 'square', vol: 0.06 }));
  }

  // Venlig "nej tak": to bløde, faldende toner. Ingen buh-lyd.
  nope() {
    this.tone(392, { dur: 0.14, type: 'triangle', vol: 0.12 });
    this.tone(330, { start: 0.16, dur: 0.2, type: 'triangle', vol: 0.12 });
  }

  star() {
    [1046.5, 1318.51, 1567.98].forEach((f, i) =>
      this.tone(f, { start: i * 0.07, dur: 0.12, type: 'triangle', vol: 0.08 }));
  }

  gate() {
    [392, 523.25, 659.25, 783.99, 1046.5, 1318.51].forEach((f, i) =>
      this.tone(f, { start: i * 0.12, dur: 0.25, type: 'square', vol: 0.05 }));
  }

  boing() {
    this.tone(280, { dur: 0.18, type: 'triangle', vol: 0.12, slideTo: 720 });
  }

  bump() {
    this.tone(140, { dur: 0.06, type: 'sine', vol: 0.08, slideTo: 90 });
  }
}
