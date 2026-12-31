// Tegner en banes baggrund (jord, sti, pynt) ét samlet billede, så den er gratis at vise bagefter.
import { W, H } from './data.js';

const TAU = Math.PI * 2;
export const THEMES = {
  meadow: { base: '#a5d66f', blot: ['#97cb60', '#b3df80'], path: '#ecd9a6', edge: '#c9ae72', deco: ['tree', 'flower', 'flower', 'bush', 'tuft', 'tuft'] },
  beach:  { base: '#f6e3ae', blot: ['#efd89a', '#fbecc3'], path: '#dcb878', edge: '#b98f52', deco: ['palm', 'shell', 'star', 'shell', 'tuft', 'ball'] },
  forest: { base: '#7dbb6a', blot: ['#70ad5e', '#8bc878'], path: '#d3b487', edge: '#a07f52', deco: ['tree', 'pine', 'pine', 'mushroom', 'bush', 'tuft'] },
  snow:   { base: '#eaf4fb', blot: ['#dcebf6', '#f7fcff'], path: '#c9d3e4', edge: '#9fb0c9', deco: ['snowpine', 'snowpine', 'snowman', 'rock', 'snowtuft', 'snowtuft'] },
  candy:  { base: '#fbd3e4', blot: ['#f7c4da', '#fde1ec'], path: '#fff3d9', edge: '#e5b98d', deco: ['lolly', 'cupcake', 'lolly', 'sweet', 'sweet', 'sweet'] },
  night:  { base: '#56679f', blot: ['#4d5d93', '#6071ab'], path: '#a9a3cf', edge: '#6f6aa3', deco: ['nighttree', 'nighttree', 'crystal', 'glow', 'glow', 'crystal'] },
  // Verden 2
  farm:   { base: '#e6d47a', blot: ['#dcc763', '#efe093'], path: '#c99b63', edge: '#94683a', deco: ['hay', 'sunflower', 'pumpkin', 'sunflower', 'tuft', 'tree'] },
  jungle: { base: '#4fa564', blot: ['#449757', '#5cb371'], path: '#c9a06c', edge: '#8a6238', deco: ['palm', 'fern', 'bigflower', 'fern', 'palm', 'mushroom'] },
  desert: { base: '#f3c884', blot: ['#ecbb70', '#f8d79d'], path: '#dd9a5c', edge: '#b06f38', deco: ['cactus', 'redrock', 'cactus', 'shell', 'redrock', 'tuft'] },
  playground: { base: '#a9e0b4', blot: ['#9ad6a7', '#bbeac4'], path: '#ffc9a0', edge: '#e2855c', deco: ['slide', 'ball', 'blocks', 'flower', 'swing', 'flower'] },
  castle: { base: '#b9c79a', blot: ['#abbb8b', '#c6d3a9'], path: '#d5d0dc', edge: '#8f88a3', deco: ['tower', 'flag', 'bush', 'flower', 'flag', 'tuft'] },
  space:  { base: '#3a3570', blot: ['#332e65', '#443f7e'], path: '#9d8fd6', edge: '#5f539e', deco: ['planet', 'glow', 'rocket', 'crystal', 'starbit', 'starbit'] },
  rainbow: { base: '#bfe4fa', blot: ['#d3eefc', '#b3dcf6'], path: '#ffffff', edge: '#f7a9c9', deco: ['puff', 'starbit', 'puff', 'balloon', 'starbit', 'puff'] },
  sea:    { base: '#7fcbe6', blot: ['#74c2df', '#8dd4ec'], path: '#f6e3ae', edge: '#cfae72', deco: ['starbit'] },
};

function el(c, x, y, rx, ry, fill, stroke, lw = 2) {
  c.beginPath(); c.ellipse(x, y, rx, ry, 0, 0, TAU);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = lw; c.stroke(); }
}
function tri(c, x, y, w, h, fill, ink) { c.beginPath(); c.moveTo(x - w, y); c.lineTo(x, y - h); c.lineTo(x + w, y); c.quadraticCurveTo(x, y + 6, x - w, y); c.fillStyle = fill; c.fill(); c.strokeStyle = ink; c.lineWidth = 2.2; c.lineJoin = 'round'; c.stroke(); }
const shadow = (c, r) => el(c, 0, 0, r, r * 0.35, 'rgba(30,40,20,.18)');
function trunk(c, col = '#9a6b45', h = 22) { c.fillStyle = col; c.strokeStyle = 'rgba(60,40,30,.8)'; c.lineWidth = 2; c.beginPath(); c.roundRect(-5, -h, 10, h + 2, 3); c.fill(); c.stroke(); }
function crown(c, col, ink, hi) { const b = [[-15, -30, 15], [15, -30, 15], [0, -44, 18], [0, -28, 16]]; for (const [x, y, r] of b) el(c, x, y, r, r, col, ink, 4); for (const [x, y, r] of b) el(c, x, y, r - 0.5, r - 0.5, col); el(c, -7, -49, 8, 5, hi); }
function pine(c, col, ink, snow) { shadow(c, 22); trunk(c, '#8a5f3f', 12); for (const [y, w, h] of [[-8, 24, 26], [-23, 20, 24], [-37, 15, 22]]) { tri(c, 0, y, w, h, col, ink); if (snow) { c.beginPath(); c.moveTo(-w * 0.45, y - h * 0.55); c.lineTo(0, y - h); c.lineTo(w * 0.45, y - h * 0.55); c.quadraticCurveTo(0, y - h * 0.35, -w * 0.45, y - h * 0.55); c.fillStyle = '#fff'; c.fill(); } } }

const RAINBOW = ['#ffb3bd', '#ffd3a0', '#fff0ad', '#bdebc8', '#b5e0f7', '#d8c6f7'];
const PINK = ['#ff8fa3', '#ffd95c', '#ffffff', '#b48cf0', '#ff9f6b'];
// r = plads der skal være fri omkring pynten
export const DECO = {
  tree:   { r: 34, draw(c) { shadow(c, 25); trunk(c); crown(c, '#6fb84e', '#3f7a35', 'rgba(255,255,255,.28)'); } },
  bush:   { r: 26, draw(c) { shadow(c, 24); for (const [x, y, r] of [[-12, -8, 11], [12, -8, 11], [0, -13, 13]]) el(c, x, y, r, r, '#7cc05a', '#3f7a35', 3); el(c, 0, -8, 17, 9, '#7cc05a'); for (const [x, y] of [[-10, -11], [4, -17], [11, -7]]) el(c, x, y, 2.6, 2.6, '#ff6b81'); } },
  flower: { r: 13, draw(c, n) { const col = PINK[n % 5]; for (let i = 0; i < 5; i++) el(c, Math.cos((i / 5) * TAU) * 5, Math.sin((i / 5) * TAU) * 5 - 6, 4, 4, col); el(c, 0, -6, 3.2, 3.2, col === '#ffd95c' ? '#e8893a' : '#ffc93c'); } },
  tuft:   { r: 12, draw(c) { c.strokeStyle = 'rgba(60,110,40,.5)'; c.lineWidth = 2.5; c.lineCap = 'round'; for (const x of [-5, 0, 5]) { c.beginPath(); c.moveTo(x, 0); c.quadraticCurveTo(x, -6, x * 1.7, -10); c.stroke(); } } },
  palm:   { r: 36, draw(c) { shadow(c, 22); c.strokeStyle = '#7a5230'; c.lineCap = 'round'; c.lineWidth = 11; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(-3, -25, 6, -46); c.stroke(); c.strokeStyle = '#c08c57'; c.lineWidth = 7; c.stroke(); for (const a of [-2.9, -2.2, -1.2, -0.5, 0.25, 2.8]) { c.save(); c.translate(6, -47); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(16, -12, 32, 5); c.quadraticCurveTo(15, 4, 0, 0); c.fillStyle = '#62b35a'; c.fill(); c.strokeStyle = '#2f7038'; c.lineWidth = 2; c.stroke(); c.restore(); } for (const x of [2, 10]) el(c, x, -42, 4, 4, '#8a5a3a', '#4a3020'); } },
  shell:  { r: 14, draw(c, n) { const col = ['#ffb3b3', '#ffd8b0', '#d8c4f5'][n % 3]; c.beginPath(); c.moveTo(0, 2); c.lineTo(-9, -7); c.arc(0, -7, 9, Math.PI, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#a56a5a'; c.lineWidth = 1.8; c.stroke(); for (const x of [-4, 0, 4]) { c.beginPath(); c.moveTo(0, 1); c.lineTo(x, -13); c.stroke(); } } },
  star:   { r: 16, draw(c) { c.beginPath(); for (let i = 0; i < 10; i++) { const a = -1.4 + (i * Math.PI) / 5, r = i % 2 ? 5 : 12; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.lineJoin = 'round'; c.fillStyle = '#ff9f6b'; c.fill(); c.strokeStyle = '#b5603a'; c.lineWidth = 2.5; c.stroke(); } },
  ball:   { r: 24, draw(c) { shadow(c, 15); el(c, 0, -12, 14, 14, '#fff', '#4a3428', 2.5); for (const [a, col] of [[0, '#ff6b81'], [2.1, '#5cb8ee'], [4.2, '#ffd95c']]) { c.beginPath(); c.moveTo(0, -12); c.arc(0, -12, 12.6, a, a + 1.05); c.closePath(); c.fillStyle = col; c.fill(); } } },
  pine:   { r: 30, draw(c) { pine(c, '#4f9a5b', '#2c6139'); } },
  snowpine: { r: 30, draw(c) { pine(c, '#5fa388', '#326b57', true); } },
  mushroom: { r: 18, draw(c, n) { shadow(c, 11); c.beginPath(); c.roundRect(-4, -12, 8, 13, 3); c.fillStyle = '#fff3dc'; c.fill(); c.strokeStyle = '#6b4a3a'; c.lineWidth = 2; c.stroke(); c.beginPath(); c.arc(0, -11, 12, Math.PI, 0); c.closePath(); c.fillStyle = n % 2 ? '#e2495b' : '#f2924a'; c.fill(); c.stroke(); for (const [x, y] of [[-5, -16], [3, -19], [7, -14]]) el(c, x, y, 2, 2, '#fff'); } },
  snowman: { r: 30, draw(c) { shadow(c, 18); el(c, 0, -13, 16, 14, '#fff', '#8fa3b8', 2.5); el(c, 0, -36, 11, 11, '#fff', '#8fa3b8', 2.5); for (const s of [-4, 4]) el(c, s, -38, 1.6, 1.6, '#333'); c.beginPath(); c.moveTo(0, -36); c.lineTo(11, -33); c.lineTo(0, -32.5); c.fillStyle = '#f2924a'; c.fill(); c.fillStyle = '#e2495b'; c.beginPath(); c.roundRect(-11, -29, 22, 5, 2); c.fill(); } },
  rock:   { r: 22, draw(c) { shadow(c, 17); c.beginPath(); c.moveTo(-15, 0); c.lineTo(-10, -13); c.lineTo(3, -18); c.lineTo(15, -5); c.lineTo(15, 1); c.closePath(); c.lineJoin = 'round'; c.fillStyle = '#b3bccb'; c.fill(); c.strokeStyle = '#6f7c92'; c.lineWidth = 2.5; c.stroke(); } },
  snowtuft: { r: 14, draw(c) { el(c, 0, 0, 13, 5, '#fff'); el(c, 5, -3, 7, 4, '#fff'); } },
  lolly:  { r: 26, draw(c, n) { shadow(c, 11); c.strokeStyle = '#c9a97e'; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -28); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 3; c.stroke(); const col = ['#ff7b9c', '#7bc8f0', '#a98cf0'][n % 3]; el(c, 0, -38, 16, 16, col, 'rgba(110,50,80,.7)', 2.5); c.strokeStyle = '#fff'; c.lineWidth = 3; c.beginPath(); for (let a = 0; a < 11; a += 0.3) c.lineTo(Math.cos(a) * a * 1.15, -38 + Math.sin(a) * a * 1.15); c.stroke(); } },
  cupcake: { r: 26, draw(c) { shadow(c, 16); c.beginPath(); c.moveTo(-14, -16); c.lineTo(14, -16); c.lineTo(10, 1); c.lineTo(-10, 1); c.closePath(); c.fillStyle = '#7bc8f0'; c.fill(); c.strokeStyle = '#6b4a5a'; c.lineWidth = 2.3; c.lineJoin = 'round'; c.stroke(); for (const [y, w] of [[-18, 17], [-26, 12], [-33, 7]]) el(c, 0, y, w, 6.5, '#fff3f7', '#6b4a5a', 2); el(c, 0, -41, 4.5, 4.5, '#e2495b', '#7a2030'); } },
  sweet:  { r: 15, draw(c, n) { const col = ['#ffd95c', '#8fe0b0', '#ff9fbf', '#a9c8ff'][n % 4]; el(c, 0, -4, 8, 6, col, 'rgba(110,50,80,.55)'); el(c, -2, -6, 2.5, 1.5, 'rgba(255,255,255,.8)'); } },
  nighttree: { r: 34, draw(c) { shadow(c, 25); trunk(c, '#6b567a'); crown(c, '#7a6fc0', '#3d3777', 'rgba(255,255,255,.22)'); for (const [x, y] of [[-14, -32], [10, -44], [13, -26], [-3, -36]]) el(c, x, y, 2.6, 2.6, '#ffe89a'); } },
  crystal: { r: 22, draw(c, n) { shadow(c, 14); const col = ['#8ee6f0', '#f0a5e6', '#b5f0a5'][n % 3]; for (const [x, h, w] of [[-8, 17, 5], [8, 14, 5], [0, 28, 7]]) { c.beginPath(); c.moveTo(x - w, 0); c.lineTo(x - w, -h + 7); c.lineTo(x, -h); c.lineTo(x + w, -h + 7); c.lineTo(x + w, 0); c.closePath(); c.fillStyle = col; c.fill(); c.strokeStyle = '#3d3777'; c.lineWidth = 2; c.stroke(); } } },
  glow:   { r: 13, draw(c, n) { const col = ['255,232,140', '150,240,255', '255,180,240'][n % 3]; el(c, 0, -5, 11, 11, `rgba(${col},.22)`); el(c, 0, -5, 4.5, 4.5, `rgb(${col})`); } },
};

Object.assign(DECO, {
  hay:    { r: 28, draw(c) { shadow(c, 22); c.lineWidth = 2.5; c.strokeStyle = '#8a6420'; c.fillStyle = '#f2c64b'; c.beginPath(); c.roundRect(-20, -26, 40, 28, 12); c.fill(); c.stroke(); el(c, 10, -12, 12, 14, '#ffd978', '#8a6420', 2.5); c.beginPath(); for (let a = 0; a < 12; a += 0.4) c.lineTo(10 + Math.cos(a) * a * 0.75, -12 + Math.sin(a) * a * 0.9); c.lineWidth = 1.8; c.stroke(); } },
  sunflower: { r: 20, draw(c) { c.strokeStyle = '#4f8f3a'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -24); c.stroke(); el(c, 6, -8, 7, 3.5, '#6fb84e'); for (let i = 0; i < 10; i++) el(c, Math.cos((i / 10) * TAU) * 9, -30 + Math.sin((i / 10) * TAU) * 9, 4.2, 4.2, '#ffc52e'); el(c, 0, -30, 7, 7, '#7a4a26'); } },
  pumpkin: { r: 20, draw(c) { shadow(c, 16); for (const x of [-9, 9, 0]) el(c, x, -9, 9, 10, '#f28c38', '#a3541b', 2); c.fillStyle = '#4f8f3a'; c.beginPath(); c.roundRect(-3, -25, 6, 8, 2); c.fill(); } },
  fern:   { r: 22, draw(c) { for (const a of [-2.7, -2.2, -1.57, -0.95, -0.45]) { c.save(); c.rotate(a); c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(14, -9, 27, 2); c.quadraticCurveTo(13, 5, 0, 0); c.fillStyle = '#2f8a4a'; c.fill(); c.strokeStyle = '#1f6135'; c.lineWidth = 1.8; c.stroke(); c.restore(); } } },
  bigflower: { r: 22, draw(c, n) { const col = ['#ff6f9c', '#ffb03e', '#b77cf0'][n % 3]; shadow(c, 13); for (let i = 0; i < 6; i++) el(c, Math.cos((i / 6) * TAU) * 10, -11 + Math.sin((i / 6) * TAU) * 8, 7.5, 6.5, col, 'rgba(90,30,60,.6)', 1.8); el(c, 0, -11, 6, 5, '#ffe06b'); } },
  cactus: { r: 28, draw(c) { shadow(c, 16); c.lineCap = 'round'; for (const [w, col] of [[17, '#2f6b3c'], [12, '#5fb56a']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(0, -3); c.lineTo(0, -42); c.stroke(); c.lineWidth = w * 0.72; c.beginPath(); c.moveTo(0, -16); c.lineTo(15, -18); c.lineTo(15, -30); c.moveTo(0, -23); c.lineTo(-14, -25); c.lineTo(-14, -35); c.stroke(); } el(c, 0, -51, 4.5, 4.5, '#ff7ba5', '#a83a55', 1.5); } },
  redrock: { r: 24, draw(c) { shadow(c, 20); c.beginPath(); c.moveTo(-19, 1); c.lineTo(-13, -16); c.lineTo(-3, -13); c.lineTo(4, -25); c.lineTo(14, -20); c.lineTo(19, 1); c.closePath(); c.lineJoin = 'round'; c.fillStyle = '#d98258'; c.fill(); c.strokeStyle = '#8f4a2c'; c.lineWidth = 2.5; c.stroke(); } },
  slide:  { r: 34, draw(c) { shadow(c, 27); c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[6, '#8a5a3a'], [3, '#ffd95c']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); for (const x of [-22, -10]) { c.moveTo(x, 0); c.lineTo(x, -40); } for (const y of [-10, -20, -30]) { c.moveTo(-22, y); c.lineTo(-10, y); } c.stroke(); } for (const [w, col] of [[14, '#9c2f3d'], [9, '#ff6b81']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-10, -38); c.quadraticCurveTo(4, -10, 26, -3); c.stroke(); } } },
  swing:  { r: 34, draw(c) { shadow(c, 28); c.lineCap = c.lineJoin = 'round'; for (const [w, col] of [[7, '#2f5f8a'], [4, '#6cc5f0']]) { c.strokeStyle = col; c.lineWidth = w; c.beginPath(); c.moveTo(-28, 0); c.lineTo(-20, -44); c.lineTo(20, -44); c.lineTo(28, 0); c.stroke(); } c.strokeStyle = '#6b5a4a'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(-9, -44); c.lineTo(-9, -14); c.moveTo(9, -44); c.lineTo(9, -14); c.stroke(); c.fillStyle = '#ff8fa3'; c.beginPath(); c.roundRect(-13, -15, 26, 6, 2); c.fill(); c.stroke(); } },
  blocks: { r: 24, draw(c) { shadow(c, 20); c.lineWidth = 2.2; c.strokeStyle = 'rgba(70,50,40,.85)'; for (const [x, y, col] of [[-17, -16, '#ff8fa3'], [1, -16, '#6cc5f0'], [-8, -32, '#ffd95c']]) { c.fillStyle = col; c.beginPath(); c.roundRect(x, y, 17, 17, 3); c.fill(); c.stroke(); } } },
  tower:  { r: 36, draw(c) { shadow(c, 24); c.lineJoin = 'round'; c.fillStyle = '#d3cbe0'; c.strokeStyle = '#6b5f80'; c.lineWidth = 2.5; c.beginPath(); c.rect(-16, -42, 32, 43); c.fill(); c.stroke(); tri(c, 0, -40, 22, 28, '#e2607a', '#8a2f45'); el(c, 0, -26, 4, 6, '#5a4f70'); c.fillStyle = '#8a5a3a'; c.beginPath(); c.arc(0, -8, 7, Math.PI, 0); c.lineTo(7, 1); c.lineTo(-7, 1); c.fill(); } },
  flag:   { r: 20, draw(c, n) { c.strokeStyle = '#7a5230'; c.lineWidth = 4; c.lineCap = 'round'; c.beginPath(); c.moveTo(-6, 0); c.lineTo(-6, -40); c.stroke(); c.beginPath(); c.moveTo(-4, -40); c.lineTo(18, -32); c.lineTo(-4, -22); c.closePath(); c.fillStyle = PINK[(n % 2) * 3]; c.fill(); c.strokeStyle = 'rgba(80,40,70,.7)'; c.lineWidth = 2; c.stroke(); } },
  planet: { r: 32, draw(c, n) { const col = ['#ff9f6b', '#7bd8c0', '#f08cc0'][n % 3]; el(c, 0, -18, 17, 17, col, '#241f4d', 2.5); el(c, -5, -24, 6, 3.5, 'rgba(255,255,255,.4)'); c.save(); c.translate(0, -18); c.rotate(-0.35); c.beginPath(); c.ellipse(0, 0, 28, 7.5, 0, 0.05 * Math.PI, 0.95 * Math.PI); c.strokeStyle = '#ffe9a8'; c.lineWidth = 4.5; c.stroke(); c.restore(); } },
  rocket: { r: 32, draw(c) { c.save(); c.translate(0, -20); c.rotate(0.45); c.lineJoin = 'round'; c.strokeStyle = '#241f4d'; c.lineWidth = 2.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 9, 6); c.lineTo(s * 18, 20); c.lineTo(s * 8, 16); c.closePath(); c.fillStyle = '#ff6b81'; c.fill(); c.stroke(); } el(c, 0, 22, 5, 9, '#ffb03e'); c.beginPath(); c.moveTo(0, -28); c.quadraticCurveTo(15, -8, 9, 18); c.lineTo(-9, 18); c.quadraticCurveTo(-15, -8, 0, -28); c.fillStyle = '#fff'; c.fill(); c.stroke(); el(c, 0, -5, 5.5, 5.5, '#6cc5f0', '#241f4d', 2); c.restore(); } },
  starbit: { r: 12, draw(c, n) { c.beginPath(); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4, r = i % 2 ? 2.5 : 8; c.lineTo(Math.cos(a) * r, -4 + Math.sin(a) * r); } c.closePath(); c.fillStyle = ['#fff6c2', '#ffffff', '#ffd3ea'][n % 3]; c.fill(); } },
  puff:   { r: 28, draw(c) { for (const [x, y, r] of [[-14, -6, 11], [14, -6, 11], [0, -12, 15], [0, -4, 12]]) el(c, x, y, r, r, '#fff'); } },
  balloon: { r: 24, draw(c, n) { c.strokeStyle = 'rgba(90,80,120,.6)'; c.lineWidth = 1.8; c.beginPath(); c.moveTo(0, -14); c.quadraticCurveTo(5, -7, 0, 0); c.stroke(); el(c, 0, -29, 12, 15, PINK[(n % 2) * 3], 'rgba(90,50,90,.6)', 2); el(c, -4, -35, 3, 5, 'rgba(255,255,255,.6)'); } },
});

export function rng(seed) { let s = seed * 7919 + 17; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }

export function trace(c, pts) { c.beginPath(); pts.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); }

export function drawRoads(c, paths, th, z = 1) {
  c.lineCap = c.lineJoin = 'round';
  for (const [w, col] of [[74, 'rgba(60,50,20,.13)'], [66, th.edge], [58, th.path]]) {
    c.strokeStyle = col; c.lineWidth = w * z;
    for (const p of paths) { trace(c, p); c.stroke(); }
  }
}

// Fylder en flade med pynt uden at ramme noget i `busy` ([x, y, afstand]).
export function scatter(c, th, rand, busy, n = 420) {
  const put = [];
  for (let i = 0; i < n; i++) {
    const name = th.deco[Math.floor(rand() * th.deco.length)], d = DECO[name];
    const x = 14 + rand() * (W - 28), y = 40 + rand() * (H - 44);
    if (busy.some(([a, b, r]) => Math.hypot(a - x, b - (y - d.r * 0.5)) < r + d.r)) continue;
    if (put.some((p) => Math.hypot(p.x - x, p.y - y) < (p.r + d.r) * 1.15)) continue;
    if (put.length > 46) break;
    put.push({ x, y, r: d.r, d, n: Math.floor(rand() * 100) });
  }
  put.sort((a, b) => a.y - b.y);
  for (const p of put) { c.save(); c.translate(p.x, p.y); p.d.draw(c, p.n); c.restore(); }
}

export function baseGround(c, th, rand) {
  c.fillStyle = th.base; c.fillRect(0, 0, W, H);
  for (let i = 0; i < 46; i++) { c.globalAlpha = 0.6; el(c, rand() * W, rand() * H, 40 + rand() * 90, 22 + rand() * 45, th.blot[i % 2]); }
  c.globalAlpha = 1;
}

export function drawLevel(c, level, paths, goal, index) {
  const th = THEMES[level.theme], rand = rng((index === 'endless' ? 40 : index) + 3);
  baseGround(c, th, rand);
  if (level.theme === 'beach') {   // hav i venstre side
    for (const [o, col] of [[26, '#fdf6df'], [12, '#bfeaf5'], [0, '#7fd0ea']]) { c.beginPath(); c.moveTo(-5, 215); c.bezierCurveTo(70 + o, 250, 40 + o, 350, 110 + o, 420); c.bezierCurveTo(170 + o, 480, 120 + o, 560, 190 + o, 605); c.lineTo(-5, 605); c.closePath(); c.fillStyle = col; c.fill(); }
  }
  // mudderpøl, hvor dyrene kommer fra
  for (const p of paths) { const a = p.at(58); el(c, a.x, a.y, 62, 44, 'rgba(90,60,35,.25)'); }
  drawRoads(c, paths.map((p) => p.points), th);
  for (const p of paths) {
    for (let d = 90; d < p.length - 30; d += 24) { const a = p.at(d); el(c, a.x + (rand() - 0.5) * 40, a.y + (rand() - 0.5) * 34, 2 + rand() * 3, 1.5 + rand() * 2, th.edge); }
    for (const [d, r] of [[20, 33], [58, 30], [95, 19]]) { const a = p.at(d); el(c, a.x, a.y, r * 1.1, r * 0.8, '#6f4a2d'); el(c, a.x - r * 0.25, a.y - r * 0.25, r * 0.5, r * 0.2, 'rgba(255,225,180,.28)'); }
  }
  if (level.theme === 'rainbow') RAINBOW.forEach((col, i) => { c.strokeStyle = col; c.lineWidth = 8; c.lineCap = c.lineJoin = 'round'; for (const p of paths) { c.beginPath(); for (let d = 105; d < p.length; d += 6) { const a = p.at(d), b = p.at(d + 4), n = Math.atan2(b.y - a.y, b.x - a.x) + Math.PI / 2, o = (i - 2.5) * 8; c.lineTo(a.x + Math.cos(n) * o, a.y + Math.sin(n) * o); } c.stroke(); } });
  // en lys plæne under vasketøjet
  el(c, goal.x, goal.y + 22, 112, 48, 'rgba(255,255,255,.35)');
  const busy = [[goal.x, goal.y - 10, 110], [70, 40, 90], [620, 34, 40], [690, 34, 40], [770, 34, 40], [880, 40, 100], [70, 540, 72], ...(index > 5 || level.endless ? [[185, 540, 72]] : [])];
  for (const p of paths) for (let d = 0; d < p.length; d += 18) { const a = p.at(d); busy.push([a.x, a.y, 34]); }
  for (const [x, y] of level.spots) busy.push([x, y - 8, 46]);
  scatter(c, th, rand, busy);
  // tørresnor
  c.strokeStyle = '#6b4a30'; c.lineCap = 'round';
  for (const s of [-1, 1]) { c.lineWidth = 9; c.beginPath(); c.moveTo(goal.x + s * 100, goal.y + 40); c.lineTo(goal.x + s * 100, goal.y - 42); c.stroke(); c.strokeStyle = '#b98a5a'; c.lineWidth = 5; c.stroke(); c.strokeStyle = '#6b4a30'; }
  c.lineWidth = 2.5; c.beginPath(); c.moveTo(goal.x - 100, goal.y - 36); c.quadraticCurveTo(goal.x, goal.y - 22, goal.x + 100, goal.y - 36); c.stroke();
}
