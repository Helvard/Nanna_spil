// De fire personer og bjørneungen. Midten er (0,0), fødderne står ved y = 44.
import { el, rr, path, line, poly, at, arc, pen, shade, INK, TAU } from './pen.js';

const gloss = (x, y, a = 0.33) => el(x, y, 7.5, 3, `rgba(255,255,255,${a})`, null, 0, -0.3);

const LOOK = {
  boy: {
    skin: '#ffc79a', hair: '#ef5a3a', top: '#ffffff', legs: '#4f9bb0', open: true,
    front() { rr(-13, 19, 26, 5, 1, '#8fd0dd'); },
    bangs(k) { path('M-26 -9 Q-31 -31 -12 -33 Q-10 -41 1 -35 Q10 -41 14 -33 Q32 -30 26 -9 Q23 -18 16 -21 Q6 -15 -3 -21 Q-10 -15 -17 -20 Q-23 -17 -26 -9Z', '#ef5a3a', k); gloss(-9, -28); },
  },
  princess: {
    skin: '#b97a52', hair: '#4a4058', top: '#ffc55e', legs: '#e58f3c',
    behind(k) { path('M-24 -20 Q-38 6 -29 18 Q-18 23 -12 12 L12 12 Q18 23 29 18 Q38 6 24 -20Z', '#4a4058', k); },
    bangs(k) { path('M-26 -4 Q-32 -34 0 -35 Q32 -34 26 -4 Q23 -10 20 -17 Q0 -13 -20 -17 Q-23 -10 -26 -4Z', '#4a4058', k); gloss(-8, -28, 0.28); },
    hat() {
      for (let i = 0; i < 5; i++) el(19 + Math.cos((i / 5) * TAU) * 6, -28 + Math.sin((i / 5) * TAU) * 6, 5, 5, '#ff5f74', '#a8283c', 1.4);
      el(19, -28, 4, 4, '#ffd95c', '#a8783c', 1.2);
    },
  },
  green_man: {
    skin: '#ffbf8f', hair: '#f3cf7a', top: '#6fb84e', legs: '#c9a066',
    front() { rr(-10, 8, 20, 7, 3.5, '#fff', '#9aa88a', 1.8); },
    bangs(k) { path('M-26 -10 Q-25 -21 -16 -21 Q0 -14 18 -21 Q26 -20 26 -9 Q34 -20 24 -26 L-24 -26 Q-33 -20 -26 -10Z', '#f3cf7a', k, 2); },
    hat() { path('M-28 -19 Q-26 -44 2 -43 Q24 -46 36 -28 Q30 -31 24 -28 Q29 -24 28 -19 Q0 -28 -28 -19Z', '#9ccb45', '#4f7324'); gloss(-9, -34); },
  },
  cave_girl: {
    skin: '#ffc9a0', hair: '#a8476f', top: '#b57a4c', legs: '#ffc9a0',
    behind(k) { path('M10 -30 Q44 -34 37 -4 Q34 9 25 8 Q30 -6 18 -14Z', '#a8476f', k); },
    bangs(k) { path('M-26 -7 Q-35 -22 -23 -28 Q-22 -39 -8 -35 Q2 -42 11 -34 Q29 -33 26 -7 Q22 -18 14 -21 Q10 -14 4 -21 Q-3 -13 -9 -21 Q-16 -13 -19 -19 Q-24 -15 -26 -7Z', '#a8476f', k); gloss(-7, -29); },
    hat() {
      at(18, -31, 1, () => {
        rr(-9, -3, 18, 6, 3, '#fffaf0', '#8a7a6a', 1.8);
        for (const s of [-1, 1]) for (const q of [-1, 1]) el(s * 9, q * 3, 3.4, 3.4, '#fffaf0', '#8a7a6a', 1.6);
        rr(-8, -2, 16, 4, 2, '#fffaf0');
      }, -0.5);
    },
  },
};
export const PEOPLE = Object.keys(LOOK);

export function head(name) {
  const o = LOOK[name], ink = shade(o.skin, -0.5), k = shade(o.hair, -0.45);
  if (o.behind) o.behind(k);
  for (const s of [-1, 1]) el(s * 25, -8, 5, 6, o.skin, ink, 2.2);
  el(0, -10, 25, 22, o.skin, ink);
  o.bangs(k);
  for (const s of [-1, 1]) {
    el(s * 10, -7, 4.4, 5.2, '#2b1d18'); el(s * 10 + 1.4, -9, 1.7, 1.7, '#fff');
    el(s * 17, 0, 4.6, 3.1, 'rgba(255,100,110,.42)');
  }
  if (o.open) {
    const c = pen(); c.beginPath(); c.arc(0, -1, 6.5, 0, Math.PI); c.closePath();
    c.fillStyle = '#8c2f39'; c.fill(); c.strokeStyle = INK; c.lineWidth = 2; c.stroke();
  } else arc(0, -3, 6.5, 0.15 * Math.PI, 0.85 * Math.PI, INK, 2);
  if (o.hat) o.hat();
}

// `arms`: hvor mange arme der er oppe (0, 1 eller 2). `step`: -1, 0 eller 1, når de går. `back`: set bagfra.
export function person(name, { arms = 0, step = 0, back = false } = {}) {
  const o = LOOK[name], k = shade(o.hair, -0.45), dark = shade(o.top, -0.45);
  if (o.behind && !back) o.behind(k);
  for (const s of [-1, 1]) {
    const lift = step === s ? 5 : 0;
    el(s * 9, 40 - lift, 8, 5, '#7a5230', INK, 2.2);
    rr(s * 8 - 5, 26, 10, 13 - lift, 4, o.legs, shade(o.legs, -0.45), 2);
  }
  path('M-13 10 Q0 6 13 10 L18 33 Q0 38 -18 33Z', o.top, dark);
  if (o.front && !back) o.front();
  for (const s of [-1, 1]) {
    const up = arms === 2 || (arms === 1 && s === 1), y = 27 + s * step * 3;
    const p = up ? [[s * 13, 15], [s * 25, 2]] : [[s * 14, 15], [s * 21, y]];
    line(p, dark, 10.5); line(p, o.top, 6);
    el(p[1][0], p[1][1], 5, 5, o.skin, shade(o.skin, -0.5), 2);
  }
  if (!back) { head(name); return; }
  for (const s of [-1, 1]) el(s * 25, -8, 5, 6, o.skin, shade(o.skin, -0.5), 2.2);
  if (o.behind) o.behind(k);
  el(0, -11, 26, 23, o.hair, k); gloss(-9, -25);
  if (o.hat) o.hat();
}

export function bear() {
  const b = '#9a6b45', k = '#54381f', l = '#e5c69f';
  for (const s of [-1, 1]) el(s * 10, 39, 9, 5.5, b, k);
  el(0, 22, 21, 18, b, k); el(0, 25, 13, 12, '#d9b58c');
  for (const s of [-1, 1]) { el(s * 18, 19, 5.5, 8.5, b, k, 2.5, s * 0.6); el(s * 20, -27, 9.5, 9.5, b, k); el(s * 20, -26, 5, 5, '#d9b58c'); }
  el(0, -9, 27, 23, b, k); el(0, 1, 13, 9.5, l);
  for (const s of [-1, 1]) { el(s * 11, -11, 4.8, 5.4, '#2b1d18'); el(s * 11 + 1.4, -13, 1.8, 1.8, '#fff'); el(s * 19, -1, 4.5, 3.2, 'rgba(255,110,120,.45)'); }
  el(0, -3, 4.2, 3, '#3b2a24');
  for (const s of [-1, 1]) arc(s * 4, 1, 4, 0.1 * Math.PI, 0.9 * Math.PI, INK, 1.8);
}

export function chicken(step) {
  for (const s of [-1, 1]) line([[s * 4, -8], [s * 4 + s * step * 3, -1]], '#d98a1e', 2.4);
  poly([[-11, -16], [-19, -24], [-17, -12]], '#fff', '#8a7a6a', 2);
  el(0, -15, 12, 10, '#fff', '#8a7a6a', 2.2);
  for (const x of [5, 9, 13]) el(x, -32 + Math.abs(x - 9) * 0.4, 2.8, 3.2, '#ff5f74', '#a8283c', 1.3);
  el(9, -24, 7.5, 7.5, '#fff', '#8a7a6a', 2.2); el(5, -19, 6, 5, '#fff');
  poly([[16, -26], [22, -23], [16, -21]], '#ffb23c', '#a8661a', 1.4);
  el(11, -25, 1.8, 2.2, '#2b1d18'); el(-2, -15, 6, 4.5, '#efe6d6', '#c9bba6', 1.5, 0.2);
}

export function bird(flying) {
  if (!flying) for (const x of [-2, 4]) line([[x, 8], [x, 13]], '#c9781e', 2);
  poly([[-10, -2], [-21, -6], [-19, 3]], '#5a9fd6', '#2f6898', 2);
  el(0, 0, 12, 10, '#7bbdf0', '#2f6898', 2.2); el(3, 4, 6, 5, '#fff');
  poly([[11, -3], [18, 0], [11, 2]], '#ffb23c', '#a8661a', 1.6);
  if (flying) path('M-5 -3 Q-14 -20 -3 -19 Q6 -14 5 -2Z', '#5a9fd6', '#2f6898', 2);
  else el(-4, 0, 6, 4.5, '#5a9fd6', '#2f6898', 1.6, 0.3);
  el(6, -4, 2, 2.4, '#2b1d18'); el(6.6, -5, 0.8, 0.8, '#fff');
}
