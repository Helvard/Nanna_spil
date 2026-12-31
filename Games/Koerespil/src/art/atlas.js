// Samler alle tegningerne i få store billeder (et atlas), når spillet starter, så de er hurtige at vise.
// Hver tegning hedder det samme overalt: scene.add.image(x, y, 'art', 'ice').
import { setPen, at, shadow, U } from './pen.js';
import { HOUSES } from './houses.js';
import { PEOPLE, person, head, bear, chicken, bird } from './people.js';
import * as T from './things.js';
import { SIGNS } from '../systems/town.js';

const PAGE = 2048; // Raspberry Pi'ens grafikkort kan ikke have større billeder
const PAD = 2;

// Navn -> [bredde, højde, x og y for (0,0) i feltet, tegning], alt i streger.
function drawings() {
  const A = {};
  const mid = (name, w, h, draw) => { A[name] = [w, h, w / 2, h / 2, draw]; };       // midten i midten
  const foot = (name, w, h, draw, below = 6) => { A[name] = [w, h, w / 2, h - below, draw]; }; // står på jorden

  for (const [name, draw] of Object.entries(HOUSES)) foot(name, 206, { garage: 206, kiosk: 194, farm: 222, bakery: 220 }[name] || 172, draw);
  for (const p of PEOPLE) {
    const pose = (n, o) => { A[`${p}${n}`] = [62, 72, 31, 67, () => at(0, -31, 0.7, () => person(p, o))]; };
    pose('', {}); pose('_wave', { arms: 1 }); pose('_cheer', { arms: 2 });
    pose('_down0', { step: 1 }); pose('_down1', { step: -1 });
    pose('_up0', { step: 1, back: true }); pose('_up1', { step: -1, back: true });
    mid(`head_${p}`, 62, 60, () => at(0, 5, 0.85, () => head(p)));
    mid(`face_${p}`, 68, 68, () => { T.tile('#cdeefa', '#7fb4cc'); at(0, 8, 0.92, () => head(p)); });
  }
  mid('tile_item', 68, 68, () => T.tile('#fff3dc', '#dcbb84'));
  for (const [name, draw] of Object.entries(T.ITEMS)) mid(`item_${name}`, 58, 62, draw);
  for (const [place, what] of Object.entries(SIGNS)) {
    mid(`sign_${place}`, 68, 66, () => {
      T.signBoard();
      if (what.startsWith('face_')) at(0, 5, 0.66, () => head(what.slice(5))); else at(0, 1, 0.8, T.ITEMS[what]);
    });
  }
  for (const [name, draw] of Object.entries(T.CARGO_ART)) foot(`cargo_${name}`, 66, 66, draw, 4);
  for (const [name, draw] of Object.entries(T.PLANTS)) foot(name, ...({
    tree_round: [96, 102], tree_pine: [80, 100], tree_pink: [112, 116], tree_orange: [112, 116], berry_bush: [84, 54], bush: [60, 40], banner_red: [60, 104], banner_green: [60, 104],
  }[name] || [48, 66]), draw);
  for (const [c, col] of Object.entries({ ...T.CAR_COLORS, ...T.PARKED_COLORS })) mid(`car_${c}`, 118, 98, () => T.car(col));
  for (const [c, col] of Object.entries(T.CAR_COLORS)) mid(`car_${c}_wheels`, 118, 98, () => T.car(col, true));
  mid('car_shadow', 118, 98, () => T.carShadow(false)); mid('car_shadow_wheels', 118, 98, () => T.carShadow(true));
  mid('headlamps', 128, 98, T.headlamps);
  mid('trailer', 80, 72, T.trailer); mid('trailer_shadow', 80, 72, T.trailerShadow);
  mid('wheel_icon', 54, 54, T.wheelIcon); mid('trailer_icon', 78, 62, T.trailerIcon); mid('lights_icon', 76, 56, T.lightsIcon);
  mid('arrow', 66, 56, T.arrow); mid('ring', 124, 66, T.ring); mid('bubble', 74, 82, T.bubble);
  mid('heart', 44, 40, () => T.bigHeart()); mid('heart_empty', 44, 40, () => T.bigHeart(true));
  mid('panel_hearts', 132, 62, () => T.panel(124, 50)); mid('panel_task', 224, 96, () => T.panel(216, 84)); mid('panel_shop', 290, 144, () => T.panel(280, 132));
  for (const [name, draw] of Object.entries(T.KEYS)) mid(name, 132, 92, draw);
  for (const [name, draw] of Object.entries(T.BITS)) mid(name, 26, 26, draw);
  mid('person_shadow', 44, 18, () => shadow(0, 0, 19, 6));
  A.bear = [48, 62, 24, 58, () => at(0, -29, 0.62, bear)];
  for (const i of [0, 1]) { A[`chicken${i}`] = [48, 42, 24, 40, () => at(0, 0, 1, () => chicken(i ? 1 : -1))]; mid(`bird${i}`, 46, 46, () => bird(i === 1)); }
  return A;
}

export function buildAtlas(scene, density) {
  const S = density / U, jobs = [];
  for (const [name, [w, h, ox, oy, draw]] of Object.entries(drawings())) jobs.push({ name, w, h, ox, oy, draw, W: Math.ceil(w * S), H: Math.ceil(h * S) });
  jobs.sort((a, b) => b.H - a.H);
  let page = 0, x = 0, y = 0, rowH = 0;
  const heights = [0];
  for (const j of jobs) {
    if (x + j.W > PAGE) { x = 0; y += rowH + PAD; rowH = 0; }
    if (y + j.H > PAGE) { page += 1; heights.push(0); x = y = rowH = 0; }
    Object.assign(j, { page, x, y });
    x += j.W + PAD; rowH = Math.max(rowH, j.H); heights[page] = Math.max(heights[page], y + j.H);
  }
  const pages = heights.map((h) => { const c = document.createElement('canvas'); c.width = PAGE; c.height = h; return c; });
  const ctxs = pages.map((c) => c.getContext('2d'));
  for (const j of jobs) {
    const c = ctxs[j.page];
    c.save(); c.beginPath(); c.rect(j.x, j.y, j.W, j.H); c.clip();
    c.translate(j.x, j.y); c.scale(S, S); c.translate(j.ox, j.oy);
    setPen(c); j.draw(); c.restore();
  }
  const tex = scene.textures.create('art', pages);
  for (const j of jobs) worldFrame(scene, tex.add(j.name, j.page, j.x, j.y, j.W, j.H), j.w / U, j.h / U, j.ox / j.w, j.oy / j.h, density);
  return pages;
}

// Får en skarp tegning til at fylde w x h px i byen, så resten af spillet kan regne i byens px og skala 1.
export function worldFrame(scene, f, w, h, px, py, density) {
  f.width = f.data.sourceSize.w = w; f.height = f.data.sourceSize.h = h; // realWidth og realHeight læser sourceSize
  f.halfWidth = w / 2; f.halfHeight = h / 2; f.centerX = w / 2; f.centerY = h / 2;
  if (scene.game.renderer.type === Phaser.WEBGL) { f.cutWidth = w; f.cutHeight = h; } else f.source.resolution = density;
  f.customPivot = true; f.pivotX = px; f.pivotY = py;
  return f;
}
