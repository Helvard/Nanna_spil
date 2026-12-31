// Bygningerne. Hver tegning har foden ved y = 0 og midten af huset ved x = 0.
// Skygger på jorden tegnes i ground.js, og skiltene er løse billeder, så de kan hoppe.
import { el, rr, path, line, poly, at, arc, clip, heart, shade, pen, INK } from './pen.js';
import { ITEMS, signBoard, wheelIcon } from './things.js';

function win(x, y, w, h, flowers, r = 7) {
  rr(x, y, w, h, r, '#bfe6f7');
  clip((c) => c.roundRect(x, y, w, h, r), () => poly([[x + 4, y + h], [x + w * 0.5, y], [x + w * 0.75, y], [x + w * 0.3, y + h]], 'rgba(255,255,255,.5)'));
  line([[x + w / 2, y + 1], [x + w / 2, y + h - 1]], '#6e4a34', 2.5); rr(x, y, w, h, r, null, '#6e4a34', 3);
  if (!flowers) return;
  rr(x - 4, y + h - 3, w + 8, 10, 4, '#c48a52', '#6e452a', 2.2);
  flowers.forEach((k, i) => { const fx = x + 3 + (i * (w - 6)) / (flowers.length - 1); el(fx, y + h - 6, 4.6, 4.6, k, shade(k, -0.35), 1.4); el(fx, y + h - 6, 1.6, 1.6, '#fff'); });
}
function wall(x, y, w, h, col, ink) {
  rr(x, y, w, h, [4, 4, 9, 9], col);
  clip((c) => c.roundRect(x, y, w, h, [4, 4, 9, 9]), () => { rr(x, y, w, 16, 0, 'rgba(120,80,40,.13)'); rr(x, y + h - 9, w, 9, 0, 'rgba(120,80,40,.13)'); });
  rr(x, y, w, h, [4, 4, 9, 9], null, ink, 3);
}
// Tag med rækker af runde tagsten, klippet til formen `d`, som ligger inden for [x, y, w, h].
function roof(d, col, x, y, w, h, tiles = true) {
  const ink = shade(col, -0.45), c = pen();
  path(d, col);
  clip(d, () => {
    if (tiles) for (let r = 0; r < h / 17; r++) for (let i = -1; i < w / 24 + 1; i++) arc(x + i * 24 + (r % 2) * 12, y + r * 17 + 3, 12, 0.12 * Math.PI, 0.88 * Math.PI, shade(col, -0.2), 2.2);
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, 'rgba(255,255,255,.28)'); g.addColorStop(0.45, 'rgba(255,255,255,0)'); g.addColorStop(1, 'rgba(40,20,20,.1)');
    c.fillStyle = g; c.fillRect(x - 20, y - 20, w + 40, h + 40);
  });
  path(d, null, ink, 3);
}
const wideRoof = (hw, base, top) => `M${-hw} ${base} Q${-hw + 6} ${top + 14} ${-hw + 28} ${top} L${hw - 28} ${top} Q${hw - 6} ${top + 14} ${hw} ${base} Q0 ${base + 10} ${-hw} ${base}Z`;
function awning(x, y, w, h, n, a, b, ink) {
  const s = w / n, c = pen();
  for (let i = 0; i < n; i++) {
    c.beginPath(); c.moveTo(x + i * s, y); c.lineTo(x + (i + 1) * s, y); c.lineTo(x + (i + 1) * s, y + h); c.arc(x + (i + 0.5) * s, y + h, s / 2, 0, Math.PI); c.closePath();
    c.fillStyle = i % 2 ? b : a; c.fill(); c.strokeStyle = ink; c.lineWidth = 2; c.stroke();
  }
  line([[x, y], [x + w, y]], ink, 3.5);
}
function door(col, glass = true) {
  const k = shade(col, -0.45);
  rr(-20, -58, 40, 58, [20, 20, 3, 3], col, k, 3);
  if (glass) el(0, -37, 10, 11, '#cdeefa', k, 2.2); else for (const x of [-7, 7]) line([[x, -46], [x, -5]], shade(col, -0.2), 2);
  el(12, -19, 2.6, 2.6, '#ffd95c', '#8a6a1e', 1.2);
}
const chimney = (x, y, h = 30) => { rr(x - 9, y - h, 18, h, 2, '#d98a6a', '#7d432c', 2.6); rr(x - 12, y - h - 5, 24, 8, 3, '#e8a586', '#7d432c', 2.4); };

// Et almindeligt hus: tag, vægge, dør og blomsterfarver giver hver person sit eget.
function home({ roofC, wallC, doorC, flowers, extra }) {
  chimney(58, -122);
  wall(-84, -84, 168, 84, wallC, shade(wallC, -0.5));
  for (const s of [-1, 1]) win(s * 51 - 21, -56, 42, 32, flowers);
  door(doorC);
  roof(wideRoof(94, -76, -140), roofC, -96, -140, 192, 74);
  if (extra) extra();
}

export const HOUSES = {
  boyHome() { home({ roofC: '#f0785a', wallC: '#fff1d8', doorC: '#4f9bb0', flowers: ['#ffd95c', '#ff8fa3', '#ffd95c'] }); },
  princessHome() { home({ roofC: '#ffc04f', wallC: '#ffeef3', doorC: '#e58f3c', flowers: ['#ff5f74', '#ffffff', '#ff5f74'] }); },
  greenHome() { home({ roofC: '#8cc34a', wallC: '#f6f3d6', doorC: '#8a6238', flowers: ['#ffffff', '#ffd95c', '#ffffff'] }); },
  caveHome() { home({ roofC: '#c0628a', wallC: '#ffe9d2', doorC: '#b57a4c', flowers: ['#b48cf0', '#ffffff', '#b48cf0'] }); },
  myHome() {
    home({ roofC: '#b99af0', wallC: '#fff6fb', doorC: '#ff86b2', flowers: ['#ff8fa3', '#ffd95c', '#7bc8f0'],
      extra() { el(0, -108, 25, 23, '#fffaf0', '#6d52a8', 3); heart(0, -106, 13); } });
  },
  library() {
    wall(-84, -84, 168, 84, '#eef3fb', '#5c6f94');
    rr(-23, -62, 46, 62, [23, 23, 2, 2], '#5b7fcf', '#2f4580', 3); line([[0, -60], [0, -2]], '#2f4580', 2.4); for (const s of [-1, 1]) el(s * 6, -26, 2.4, 2.4, '#ffd95c', '#8a6a1e', 1.2);
    for (const s of [-1, 1]) {                      // vinduer fulde af bøger
      const x = s * 53 - 17; rr(x, -58, 34, 38, 5, '#7a5a44', '#4a3428', 2.6);
      [-41, -23].forEach((y, r) => { ['#ff8fa3', '#ffd95c', '#7bc8f0', '#8fe0b0'].forEach((k, i) => rr(x + 4 + i * 7, y - 12 + ((i + r) % 2) * 2, 5.5, 12 - ((i + r) % 2) * 2, 1, k)); line([[x + 2, y + 0.5], [x + 32, y + 0.5]], '#c48a52', 2.2); });
      rr(s * 29 - 5, -76, 10, 76, 3, '#ffffff', '#8a9abb', 2.2);
    }
    rr(-34, -6, 68, 6, 2, '#d5deee', '#5c6f94', 2);
    roof(wideRoof(94, -76, -140), '#6f97e0', -96, -140, 192, 74);
  },
  cafe() {
    wall(-84, -84, 168, 84, '#fff1d8', '#7d5638');
    win(-72, -55, 42, 32, ['#ff8fa3', '#ffd95c', '#ff8fa3', '#ffffff']); win(30, -55, 42, 32, ['#ffffff', '#ff8fa3', '#ffd95c', '#ff8fa3']);
    door('#5fae8f'); roof(wideRoof(94, -78, -148), '#6fc0a0', -96, -148, 192, 80);
    awning(-86, -78, 172, 13, 8, '#ff9f8c', '#fff8ea', '#9c4a3c');
  },
  garage() {
    wall(16, -150, 66, 80, '#ffe2ab', '#7d4f2c');
    roof('M6 -140 Q10 -176 49 -194 Q88 -176 92 -140 Q49 -132 6 -140Z', '#e98a55', 6, -194, 88, 62);
    wall(-86, -80, 172, 80, '#ffe2ab', '#7d4f2c');
    clip((c) => c.roundRect(-72, -60, 82, 60, [10, 10, 2, 2]), () => {
      rr(-72, -60, 82, 60, 0, '#54475a'); for (let i = 0; i < 3; i++) rr(-74, -62 + i * 8, 86, 8, 2, i % 2 ? '#d9e2ea' : '#eef3f7', '#8794a3', 1.5);
      rr(-62, -18, 24, 18, 3, '#e2495b', '#7d2230', 2); line([[-60, -9], [-40, -9]], '#7d2230', 1.6); at(-6, -11, 0.46, wheelIcon);
    });
    rr(-72, -60, 82, 60, [10, 10, 2, 2], null, '#3a2f3e', 3); win(28, -52, 42, 30);
    roof(wideRoof(96, -76, -130), '#e98a55', -96, -130, 192, 64);
    at(-30, -99, 1, () => { signBoard(); at(0, 1, 0.72, wheelIcon); });
  },
  kiosk() {
    wall(-58, -82, 116, 82, '#fff6ea', '#8a4a66');
    clip((c) => c.roundRect(-57, -81, 114, 80, 8), () => rr(-62, -24, 130, 30, 0, '#ffc4da'));
    line([[-57, -24], [57, -24]], '#e08bab', 2); rr(-58, -82, 116, 82, [4, 4, 9, 9], null, '#8a4a66', 3);
    rr(-45, -62, 90, 32, 6, '#7a5f92', '#4d3862', 2.6);
    ['#ff9cc2', '#fff0a0', '#a96a40', '#a6e8b8'].forEach((k, i) => { const X = -32 + i * 21.5; el(X, -40, 8.5, 8, k, shade(k, -0.4), 2); el(X - 2.5, -43, 2.4, 1.6, 'rgba(255,255,255,.7)'); rr(X - 9, -38, 18, 9, 3, '#f2f5fa', '#7f8aa0', 1.8); });
    rr(-53, -31, 106, 9, 4.5, '#e8b46a', '#8a5a2c');
    rr(-66, -98, 132, 13, 6, '#fff6ea', '#8a4a66', 3); awning(-68, -86, 136, 13, 9, '#ff86b2', '#ffffff', '#a83f6d');
    at(0, -134, 1.5, ITEMS.ice);
  },
  shop() {
    wall(-64, -86, 128, 86, '#e9f7fb', '#3f7488');
    win(-57, -56, 32, 36); win(25, -56, 32, 36); door('#3f9ab8');
    roof(wideRoof(72, -78, -148), '#58b4d0', -72, -148, 144, 80); awning(-66, -78, 132, 13, 6, '#ffd15c', '#fffaf0', '#a87a24');
  },
  farm() {
    const r = '#e0594e', k = '#7d2620';
    path('M-84 0 L-84 -108 L-52 -168 L0 -196 L52 -168 L84 -108 L84 0Z', r, k, 3);
    for (let x = -66; x < 80; x += 18) line([[x, -4], [x, -118]], '#c4463c', 2);
    path('M-92 -104 L-58 -172 L0 -204 L58 -172 L92 -104', null, k, 15); path('M-92 -104 L-58 -172 L0 -204 L58 -172 L92 -104', null, '#fff4e6', 9);
    rr(-34, -78, 68, 78, 3, '#a83a32', '#fff4e6', 6); rr(-37, -81, 74, 81, 3, null, k, 2.4);
    for (const s of [-1, 1]) line([[s * 28, -6], [s * 3, -72]], '#fff4e6', 5); line([[0, -76], [0, -2]], k, 2.6);
    el(0, -166, 15, 15, '#6b3a34', '#fff4e6', 5); el(0, -160, 13, 8, '#ffd76b', '#b3801a', 1.8);
    for (const s of [-1, 1]) win(s * 59 - 13, -58, 26, 26);
    for (const [x, y] of [[-72, -9], [70, -9]]) { el(x, y, 17, 11, '#ffd76b', '#b3801a', 2.2); arc(x, y, 6, 0, 5, '#d9a63c', 2); }
  },
  bakery() {
    chimney(-52, -128, 40); for (const [x, y, r] of [[-52, -178, 7], [-44, -190, 10], [-52, -205, 7]]) el(x, y, r, r * 0.85, 'rgba(255,255,255,.75)');
    wall(-86, -86, 172, 86, '#ffe9c4', '#8a5a34');
    // bageovn med ild til venstre, brødhylde til højre
    rr(-78, -54, 50, 50, [25, 25, 4, 4], '#c98a6a', '#7d432c', 2.8); rr(-68, -40, 30, 34, [15, 15, 2, 2], '#4a2f30', '#7d432c', 2);
    path('M-60 -7 Q-64 -20 -54 -30 Q-52 -22 -47 -24 Q-42 -14 -47 -7Z', '#ff9f3c', '#d9541e', 1.8); el(-53, -10, 4, 5, '#ffe06b');
    rr(28, -56, 48, 34, 5, '#fff8ea', '#8a5a34', 2.6); for (const [x, y] of [[41, -44], [62, -44], [52, -30]]) at(x, y, 0.42, ITEMS.bread);
    door('#d98a4a'); roof(wideRoof(94, -78, -144), '#c98452', -96, -144, 192, 76); awning(-86, -78, 172, 13, 8, '#ffd15c', '#fff8ea', '#9c6a24');
  },
  cabin() {
    rr(-60, -72, 120, 72, 5, '#b9804a', '#5e3a20', 3);
    for (let y = -58; y < 0; y += 14) line([[-58, y], [58, y]], '#8a5a30', 2.2);
    for (const s of [-1, 1]) for (let y = -65; y < 0; y += 14) el(s * 60, y, 7, 6.5, '#dba86e', '#5e3a20', 2.2);
    win(25, -52, 26, 26); rr(-52, -52, 26, 26, 6, '#ffe08a', '#5e3a20', 2.6); line([[-39, -51], [-39, -27]], '#5e3a20', 2);
    door('#7d5230', false); chimney(38, -100, 26);
    roof('M-74 -62 L-6 -126 Q0 -131 6 -126 L74 -62 Q0 -54 -74 -62Z', '#5f9a68', -74, -130, 148, 72);
  },
  den() {
    path('M-76 0 Q-80 -58 -44 -82 Q0 -112 44 -82 Q80 -58 76 0Z', '#e9b552', '#7d5320', 3);
    clip('M-76 0 Q-80 -58 -44 -82 Q0 -112 44 -82 Q80 -58 76 0Z', () => { for (let y = -84; y < 0; y += 17) path(`M-90 ${y + 10} Q0 ${y - 12} 90 ${y + 10}`, null, '#c98f32', 3); el(-34, -72, 26, 9, 'rgba(255,255,255,.3)', null, 0, -0.4); });
    path('M-76 0 Q-80 -58 -44 -82 Q0 -112 44 -82 Q80 -58 76 0Z', null, '#7d5320', 3);
    rr(-24, -48, 48, 48, [24, 24, 2, 2], '#4a3428', '#7d5320', 3.5); el(0, 0, 20, 5, '#6b4a35');
    for (const [x, y] of [[-54, -34], [55, -42]]) { el(x, y, 5.5, 4.2, '#ffe36b', INK, 1.6); line([[x, y - 3.5], [x, y + 3.5]], INK, 1.8); for (const s of [-1, 1]) el(x + s * 2.6, y - 5.5, 2.4, 3.4, '#fff', INK, 1.1, s * 0.5); }
  },
};
