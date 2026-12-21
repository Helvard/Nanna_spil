// Spillerens bil, tegnet pixel for pixel: en rund, blå familiebil set lige oppefra (fronten opad).
// Den tegnes i 24 x 34 pixels (inkl. en kant til omridset) og forstørres siden i BootScene.

export const CAR_W = 24;
export const CAR_H = 34;

const W = 22; // selve bilens bredde
const H = 32; // og længde
const OUT = [42, 32, 48];
const GLASS = '#3b4a6b';
const SHINE = '#cfe6ff';
const TIRE = '#2b2730';
const HUB = '#5c5866';

export const CAR_PALETTES = {
  blue: { body: '#3d8bd9', light: '#74b6f0', dark: '#2a64a8' },
  red: { body: '#e05a3a', light: '#f08a62', dark: '#b0402a' },
  green: { body: '#4caf50', light: '#7fd17f', dark: '#2e7d32' },
  yellow: { body: '#f2c230', light: '#ffe07a', dark: '#c99a1c' },
};

// Farver til de parkerede biler i byen, så de ikke ligner hendes egen.
export const PARKED_PALETTES = {
  purple: { body: '#9a5cc6', light: '#c08ae0', dark: '#6e3c96' },
  white: { body: '#dcdcd4', light: '#ffffff', dark: '#a8a8a0' },
  orange: { body: '#f08a2a', light: '#ffb060', dark: '#c0601a' },
};

// Tegner bilen på et 2d-lærred på mindst CAR_W x CAR_H. `bigWheels` giver brede terrænhjul.
export function drawCar(c, pal, bigWheels = false) {
  c.save();
  c.translate(1, 1);
  const px = (x, y, col) => { c.fillStyle = col; c.fillRect(x, y, 1, 1); };
  const rect = (x0, y0, x1, y1, col) => { c.fillStyle = col; c.fillRect(x0, y0, x1 - x0 + 1, y1 - y0 + 1); };
  // Afrundet rektangel uden udglatning, så pixlerne forbliver skarpe.
  const round = (x0, y0, x1, y1, r, col) => {
    c.fillStyle = col;
    for (let y = y0; y <= y1; y++) {
      for (let x = x0; x <= x1; x++) {
        const cx = Math.min(Math.max(x, x0 + r), x1 - r);
        const cy = Math.min(Math.max(y, y0 + r), y1 - r);
        if ((x - cx) ** 2 + (y - cy) ** 2 <= r * r + r * 0.6) c.fillRect(x, y, 1, 1);
      }
    }
  };
  // Trapez (ruder): venstre/højre kant går lineært fra top til bund.
  const trap = (yt, yb, lt, rt, lb, rb, col) => {
    c.fillStyle = col;
    for (let y = yt; y <= yb; y++) {
      const t = (y - yt) / (yb - yt);
      const l = Math.round(lt + (lb - lt) * t);
      const r = Math.round(rt + (rb - rt) * t);
      c.fillRect(l, y, r - l + 1, 1);
    }
  };

  // Hjul
  for (const y of [6, 21]) {
    if (bigWheels) {
      rect(0, y - 1, 3, y + 6, TIRE);
      rect(W - 4, y - 1, W - 1, y + 6, TIRE);
      rect(1, y + 1, 1, y + 4, HUB);
      rect(W - 2, y + 1, W - 2, y + 4, HUB);
    } else {
      rect(1, y, 3, y + 5, TIRE);
      rect(W - 4, y, W - 2, y + 5, TIRE);
      px(2, y + 2, HUB);
      px(W - 3, y + 2, HUB);
    }
  }
  // Karosseri med lys venstre side og skyggeside til højre.
  round(3, 2, W - 4, H - 3, 6, pal.body);
  round(3, 2, 6, H - 3, 3, pal.light);
  round(W - 7, 2, W - 4, H - 3, 3, pal.dark);
  round(5, 3, W - 6, 6, 2, pal.light);
  rect(6, 7, W - 7, 7, pal.dark); // motorhjelmens kant
  // Forrude med genskin
  trap(9, 13, 5, W - 6, 6, W - 7, GLASS);
  rect(7, 10, 10, 10, SHINE);
  px(7, 11, SHINE);
  // Tag
  round(6, 13, W - 7, 22, 2, pal.body);
  rect(7, 14, 7, 20, pal.light);
  rect(8, 14, 11, 14, pal.light);
  rect(W - 8, 15, W - 8, 21, pal.dark);
  // Bagrude
  trap(22, 25, 6, W - 7, 5, W - 6, GLASS);
  // Lygter og spejle
  rect(5, 2, 6, 3, '#fff2a0');
  rect(W - 7, 2, W - 6, 3, '#fff2a0');
  rect(5, H - 4, 6, H - 4, '#e04848');
  rect(W - 7, H - 4, W - 6, H - 4, '#e04848');
  px(2, 11, pal.body);
  px(W - 3, 11, pal.body);
  c.restore();
  addOutline(c);
}

// Mørkt omrids rundt om alt, der er tegnet.
function addOutline(c) {
  const img = c.getImageData(0, 0, CAR_W, CAR_H);
  const p = img.data;
  const a = (x, y) => (x < 0 || y < 0 || x >= CAR_W || y >= CAR_H ? 0 : p[(y * CAR_W + x) * 4 + 3]);
  const out = [];
  for (let y = 0; y < CAR_H; y++) {
    for (let x = 0; x < CAR_W; x++) {
      if (a(x, y) === 0 && (a(x + 1, y) || a(x - 1, y) || a(x, y + 1) || a(x, y - 1))) out.push([x, y]);
    }
  }
  for (const [x, y] of out) {
    const i = (y * CAR_W + x) * 4;
    p[i] = OUT[0]; p[i + 1] = OUT[1]; p[i + 2] = OUT[2]; p[i + 3] = 255;
  }
  c.putImageData(img, 0, 0);
}

// Forlygterne, når de er tændt: samme placering som lygterne på bilen, bare lysere.
export function drawHeadlamps(c) {
  c.fillStyle = '#fffbe0';
  c.fillRect(6, 2, 2, 3);
  c.fillRect(16, 2, 2, 3);
}
