// Henter grafik, klipper udsnit ud af arkene og tegner de få småting, der ikke findes i pakkerne.

// Versionsnummeret fra index.html, så nye billeder ikke blandes med gamle fra browserens lager.
const A = (file) => `assets/${file}?v=${window.KORESPIL_VERSION || 0}`;

// Bilens farver, i den rækkefølge malerværkstedet tilbyder dem.
import { drawCar, drawHeadlamps, CAR_PALETTES, PARKED_PALETTES, CAR_W, CAR_H } from '../systems/carArt.js';
import { ITEMS, BEAR, drawGrid, drawSignBoard, SIGN_W, SIGN_H, drawKiosk, KIOSK_W, KIOSK_H } from '../systems/purposeArt.js';
import { SIGNS } from '../systems/town.js';

export const CAR_COLORS = ['blue', 'red', 'green', 'yellow'];

export const PEOPLE = ['boy', 'princess', 'green_man', 'cave_girl'];

export default class BootScene extends Phaser.Scene {
  constructor() {
    super('Boot');
  }

  preload() {
    const w = this.scale.width;
    const h = this.scale.height;
    const bar = this.add.rectangle(w / 2 - 60, h / 2, 0, 6, 0xffd53d).setOrigin(0, 0.5);
    this.add.rectangle(w / 2, h / 2, 122, 8).setStrokeStyle(1, 0xffffff);
    this.load.on('progress', (p) => { bar.width = 120 * p; });

    this.load.spritesheet('floor', A('tileset_floor.png'), { frameWidth: 16, frameHeight: 16 });
    this.load.image('houses', A('tileset_house.png'));
    this.load.image('nature', A('tileset_nature.png'));
    for (const name of PEOPLE) {
      this.load.spritesheet(`char_${name}`, A(`char_${name}.png`), { frameWidth: 16, frameHeight: 16 });
      this.load.image(`face_${name}`, A(`face_${name}.png`));
    }
    this.load.spritesheet('heart', A('heart.png'), { frameWidth: 16, frameHeight: 16 });
    this.load.image('shadow', A('Shadow.png'));
    this.load.audio('music', A('music.ogg'));
  }

  create() {
    // Udsnit af huse og natur (koordinater i pixels på arkene).
    // Bageriet er tre bageovne; de små gryder ved siden af på arket viskes ud først.
    const sheet = this.textures.get('houses').getSourceImage();
    const copy = this.textures.createCanvas('houses_clean', sheet.width, sheet.height);
    copy.getContext().drawImage(sheet, 0, 0);
    copy.getContext().clearRect(496, 176, 32, 15);
    copy.refresh();
    this.textures.remove('houses');
    this.textures.addCanvas('houses', copy.getCanvas());
    const houses = this.textures.get('houses');
    houses.add('house_orange', 0, 0, 0, 64, 48);
    houses.add('house_orange2', 0, 128, 0, 64, 48);
    houses.add('house_tan', 0, 64, 0, 64, 48);
    houses.add('banner_red', 0, 352, 320, 16, 32);
    houses.add('banner_green', 0, 384, 320, 16, 32);
    houses.add('house_red', 0, 192, 0, 64, 48);
    houses.add('shop_blue', 0, 256, 0, 48, 48);
    houses.add('shop_green', 0, 304, 0, 64, 48);
    houses.add('garage', 0, 464, 0, 64, 64);
    houses.add('farm', 0, 400, 112, 64, 112);
    houses.add('bakery', 0, 464, 176, 64, 64);
    houses.add('barrel', 0, 256, 232, 16, 24);
    houses.add('hut_wood', 0, 2, 119, 44, 41);
    houses.add('hut_straw', 0, 48, 127, 48, 33);
    houses.add('crate', 0, 304, 224, 16, 16);
    const nature = this.textures.get('nature');
    nature.add('tree_round', 0, 0, 0, 32, 32);
    nature.add('tree_pine', 0, 32, 0, 32, 32);
    nature.add('sunflower', 0, 0, 176, 16, 16);
    nature.add('heart_flower', 0, 48, 176, 16, 16);
    nature.add('daisy', 0, 96, 176, 16, 16);
    nature.add('tree_pink', 0, 0, 288, 48, 48);
    nature.add('tree_orange', 0, 144, 288, 48, 48);
    nature.add('berry_bush', 0, 112, 224, 32, 32);

    // Figur-arkene: kolonner = retning (ned, op, venstre, højre), rækker 0-3 = gå-cyklus.
    for (const name of PEOPLE) {
      ['down', 'up', 'left', 'right'].forEach((dir, col) => {
        this.anims.create({
          key: `walk-${name}-${dir}`,
          frames: [0, 1, 2, 3].map((row) => ({ key: `char_${name}`, frame: row * 4 + col })),
          frameRate: 8,
          repeat: -1,
        });
      });
    }

    this.makeTextures();
    for (const c of CAR_COLORS) {
      this.makeCarTexture(`car_hd_${c}`, c, false);
      this.makeCarTexture(`car_hd_wheels_${c}`, c, true);
      // Lille ikon af bilen til garageskærmen (malerværkstedet).
      this.makePixelArt(`car_icon_${c}`, CAR_W, CAR_H, (ctx) => drawCar(ctx, CAR_PALETTES[c], false));
    }
    for (const [name, pal] of Object.entries(PARKED_PALETTES)) {
      this.makeSmooth(`parked_${name}`, CAR_W, CAR_H, (c) => drawCar(c, pal, false));
    }
    // Forlygterne: to gule lamper foran på bilen (samme størrelse og retning som bilen).
    this.makeSmooth('headlamps_hd', CAR_W, CAR_H, drawHeadlamps);
    this.makeLightCone();
    this.makePurposeArt();
    this.makeSmooth('trailer_hd', 16, 16, (c) => {
      // Trailer set fra oven, trækstang opad.
      c.fillStyle = '#2e2a2a'; c.fillRect(7, 0, 2, 4);           // trækstang
      c.fillStyle = '#2e2a2a'; c.fillRect(1, 7, 2, 5); c.fillRect(13, 7, 2, 5); // hjul
      c.fillStyle = '#3a3a4a'; c.fillRect(2, 3, 12, 12);         // kant
      c.fillStyle = '#9a6a3a'; c.fillRect(3, 4, 10, 10);         // ladet
      c.fillStyle = '#7a5030'; c.fillRect(3, 7, 10, 1); c.fillRect(3, 10, 10, 1);
    });
    this.scene.start('Town');
  }

  // Bilen drejer frit, så den tegnes i små pixels (se carArt.js), forstørres 8 gange med skarpe
  // pixels og vises derefter med blød filtrering. Så bliver den ikke takket på skrå.
  makeCarTexture(key, color, bigWheels) {
    this.makeSmooth(key, CAR_W, CAR_H, (c) => drawCar(c, CAR_PALETTES[color], bigWheels));
  }

  // Formålenes ting, skiltene på bygningerne, iskiosken og bjørneungen (se purposeArt.js).
  makePurposeArt() {
    for (const [name, item] of Object.entries(ITEMS)) {
      this.makePixelArt(`item_${name}`, 12, 12, (c) => drawGrid(c, item.art));
    }
    this.makePixelArt('bear', 12, 12, (c) => drawGrid(c, BEAR));
    this.makePixelArt('kiosk', KIOSK_W, KIOSK_H, drawKiosk);
    // Skiltene tegnes i dobbelt størrelse, så ansigterne på husenes skilte bliver skarpe nok.
    const S = 2;
    for (const [place, what] of Object.entries(SIGNS)) {
      this.makePixelArt(`sign_${place}`, SIGN_W * S, SIGN_H * S, (c) => {
        drawSignBoard(c, S);
        if (what.startsWith('face_')) {
          const img = this.textures.get(what).getSourceImage();
          c.imageSmoothingEnabled = true;
          c.drawImage(img, 0, 0, img.width, img.height, 3 * S, 2.5 * S, 12 * S, 12 * S);
        } else {
          drawGrid(c, ITEMS[what].art, 3 * S, 2 * S, S);
        }
      });
    }
  }

  // Tegner en lille figur på et 1x-lærred og forstørrer den 8 gange, ligesom bilen.
  makeSmooth(key, w, h, draw) {
    const S = 8;
    const tmp = document.createElement('canvas');
    tmp.width = w;
    tmp.height = h;
    draw(tmp.getContext('2d'));
    const tex = this.textures.createCanvas(key, w * S, h * S);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, w * S, h * S);
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  // Små pixeltegninger, der ikke findes i pakkerne: køleskab, sofa og trailer-ikon.
  makePixelArt(key, w, h, draw) {
    const tex = this.textures.createCanvas(key, w, h);
    draw(tex.getContext());
    tex.refresh();
  }

  // Lyset fra forlygterne: en blød kegle fremad og et lille skær rundt om bilen.
  // Den bruges til at viske mørket ud, så formen er hvid med blød kant. Peger mod højre.
  makeLightCone() {
    const W = 200;
    const H = 140;
    const tex = this.textures.createCanvas('light_cone', W, H);
    const c = tex.getContext();
    const cx = 40;
    const cy = H / 2;
    let g = c.createRadialGradient(cx, cy, 4, cx, cy, 38);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.fillRect(0, 0, W, H);
    g = c.createRadialGradient(cx, cy, 10, cx, cy, W - cx);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.7, 'rgba(255,255,255,0.8)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    c.fillStyle = g;
    c.beginPath();
    c.moveTo(cx + 6, cy - 6);
    c.lineTo(W, cy - 62);
    c.lineTo(W, cy + 62);
    c.lineTo(cx + 6, cy + 6);
    c.closePath();
    c.fill();
    tex.refresh();

    // Rundt lampeskær ved husene i skoven.
    const glow = this.textures.createCanvas('glow', 96, 96);
    const gc = glow.getContext();
    const gg = gc.createRadialGradient(48, 48, 6, 48, 48, 48);
    gg.addColorStop(0, 'rgba(255,255,255,0.9)');
    gg.addColorStop(1, 'rgba(255,255,255,0)');
    gc.fillStyle = gg;
    gc.fillRect(0, 0, 96, 96);
    glow.refresh();

    // Blød overgang fra dag til skovens mørke.
    const fade = this.textures.createCanvas('dark_fade', 4, 32);
    const fc = fade.getContext();
    const fg = fc.createLinearGradient(0, 0, 0, 32);
    fg.addColorStop(0, 'rgba(10,15,36,0)');
    fg.addColorStop(1, 'rgba(10,15,36,0.78)');
    fc.fillStyle = fg;
    fc.fillRect(0, 0, 4, 32);
    fade.refresh();
  }

  makeTextures() {
    // Høne (to gå-billeder) og lille fugl (vinger oppe/nede).
    const hen = (key, legs) => this.makePixelArt(key, 9, 9, (c) => {
      c.fillStyle = '#d8392b'; c.fillRect(5, 0, 2, 1);           // kam
      c.fillStyle = '#3a3a4a'; c.fillRect(1, 2, 7, 5); c.fillRect(4, 1, 4, 2);
      c.fillStyle = '#ffffff'; c.fillRect(2, 3, 5, 3); c.fillRect(5, 2, 2, 1);
      c.fillStyle = '#e6e0d0'; c.fillRect(2, 5, 4, 1);
      c.fillStyle = '#f0a020'; c.fillRect(8, 2, 1, 1);           // næb
      c.fillStyle = '#000000'; c.fillRect(6, 2, 1, 1);           // øje
      c.fillStyle = '#f0a020';
      if (legs) { c.fillRect(3, 7, 1, 2); c.fillRect(5, 7, 1, 2); } else { c.fillRect(2, 7, 1, 2); c.fillRect(6, 7, 1, 2); }
    });
    hen('chicken0', true);
    hen('chicken1', false);
    const bird = (key, up) => this.makePixelArt(key, 7, 5, (c) => {
      c.fillStyle = '#4a3a30'; c.fillRect(2, 2, 3, 2); c.fillRect(5, 1, 1, 2);
      c.fillStyle = '#f0a020'; c.fillRect(6, 2, 1, 1);
      c.fillStyle = '#6a5444';
      if (up) { c.fillRect(1, 0, 2, 2); c.fillRect(3, 0, 1, 1); } else { c.fillRect(1, 3, 3, 2); }
    });
    bird('bird0', false);
    bird('bird1', true);
    this.makePixelArt('lights_icon', 24, 20, (c) => {
      // Lygte med lysstråler.
      c.fillStyle = '#3a3a4a'; c.fillRect(1, 5, 10, 10);
      c.fillStyle = '#8c8a86'; c.fillRect(2, 6, 8, 8);
      c.fillStyle = '#fff2a0'; c.fillRect(6, 6, 5, 8);
      c.fillStyle = '#ffd53d';
      c.fillRect(13, 9, 9, 2);
      c.fillRect(13, 4, 7, 2); c.fillRect(19, 2, 3, 2);
      c.fillRect(13, 14, 7, 2); c.fillRect(19, 16, 3, 2);
    });
    this.makePixelArt('cargo_fridge', 12, 18, (c) => {
      c.fillStyle = '#2f3440'; c.fillRect(0, 0, 12, 18);
      c.fillStyle = '#eef3f6'; c.fillRect(1, 1, 10, 16);
      c.fillStyle = '#c9d6de'; c.fillRect(9, 1, 2, 16);
      c.fillStyle = '#2f3440'; c.fillRect(1, 6, 10, 1);
      c.fillStyle = '#8c8a86'; c.fillRect(2, 3, 1, 2); c.fillRect(2, 8, 1, 4);
    });
    this.makePixelArt('cargo_sofa', 18, 12, (c) => {
      c.fillStyle = '#3a2228'; c.fillRect(0, 1, 18, 11); c.fillRect(1, 0, 16, 1);
      c.fillStyle = '#a83a46'; c.fillRect(1, 1, 16, 5);          // ryglæn
      c.fillStyle = '#c84e5a'; c.fillRect(1, 6, 16, 4);          // sæde
      c.fillStyle = '#8a2c38'; c.fillRect(1, 6, 3, 5); c.fillRect(14, 6, 3, 5); // armlæn
      c.fillStyle = '#e07a84'; c.fillRect(5, 7, 4, 1); c.fillRect(10, 7, 3, 1);
      c.fillStyle = '#3a2228'; c.fillRect(9, 6, 1, 4);
    });
    this.makePixelArt('trailer_icon', 26, 18, (c) => {
      // Trailer set fra siden: lad, hjul og trækstang.
      c.fillStyle = '#2e2a2a'; c.fillRect(0, 9, 7, 2);
      c.fillStyle = '#3a3a4a'; c.fillRect(6, 3, 19, 9);
      c.fillStyle = '#b07a44'; c.fillRect(7, 4, 17, 7);
      c.fillStyle = '#8a5a30'; c.fillRect(7, 7, 17, 1);
      c.fillStyle = '#2e2a2a'; c.fillRect(12, 11, 7, 7); c.fillRect(11, 12, 9, 5);
      c.fillStyle = '#8c8a86'; c.fillRect(14, 13, 3, 3);
    });

    // Gul pil, der peger mod højre (roteres i spillet).
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0x5a3510, 1);
    g.fillPoints([{ x: 0, y: 3 }, { x: 8, y: 3 }, { x: 8, y: 0 }, { x: 15, y: 7 }, { x: 8, y: 14 }, { x: 8, y: 11 }, { x: 0, y: 11 }], true);
    g.fillStyle(0xffd53d, 1);
    g.fillPoints([{ x: 1, y: 4 }, { x: 9, y: 4 }, { x: 9, y: 2 }, { x: 14, y: 7 }, { x: 9, y: 12 }, { x: 9, y: 10 }, { x: 1, y: 10 }], true);
    g.generateTexture('arrow', 16, 15);
    g.clear();

    // Ring på jorden, hvor bilen skal holde stille.
    g.lineStyle(2, 0xffffff, 1);
    g.strokeEllipse(20, 11, 36, 18);
    g.lineStyle(1, 0xffd53d, 1);
    g.strokeEllipse(20, 11, 30, 13);
    g.generateTexture('ring', 40, 22);
    g.clear();

    // Mellemrumstast, så hun ved, hvilken knap der tager opgaven.
    g.fillStyle(0x3a3a4a, 1);
    g.fillRoundedRect(0, 2, 40, 14, 3);
    g.fillStyle(0xf4f1e8, 1);
    g.fillRoundedRect(0, 0, 40, 13, 3);
    g.fillStyle(0xb9b4a6, 1);
    g.fillRect(8, 8, 24, 2);
    g.generateTexture('key_space', 40, 16);
    g.clear();

    // Piletasterne (op i midten øverst, venstre-ned-højre nederst), til hjælpen i starten.
    const key = (x, y, dir) => {
      g.fillStyle(0x3a3a4a, 1);
      g.fillRoundedRect(x, y + 2, 16, 15, 3);
      g.fillStyle(0xf4f1e8, 1);
      g.fillRoundedRect(x, y, 16, 14, 3);
      g.fillStyle(0x3a3a4a, 1);
      const cx = x + 8;
      const cy = y + 7;
      const pts = {
        up: [[cx, cy - 4], [cx - 4, cy + 3], [cx + 4, cy + 3]],
        down: [[cx, cy + 4], [cx - 4, cy - 3], [cx + 4, cy - 3]],
        left: [[cx - 4, cy], [cx + 3, cy - 4], [cx + 3, cy + 4]],
        right: [[cx + 4, cy], [cx - 3, cy - 4], [cx - 3, cy + 4]],
      }[dir];
      g.fillTriangle(pts[0][0], pts[0][1], pts[1][0], pts[1][1], pts[2][0], pts[2][1]);
    };
    key(18, 0, 'up');
    key(0, 18, 'left');
    key(18, 18, 'down');
    key(36, 18, 'right');
    g.generateTexture('key_arrows', 52, 36);
    g.clear();

    // Det samme på controlleren: en rund knap og et joystick med en pil opad.
    g.fillStyle(0x3a3a4a, 1);
    g.fillEllipse(20, 10, 26, 12);
    g.fillStyle(0x2f8a45, 1);
    g.fillEllipse(20, 8, 20, 10);
    g.fillStyle(0x5cc46f, 1);
    g.fillEllipse(20, 5, 20, 9);
    g.fillStyle(0xc4f0c4, 1);
    g.fillEllipse(17, 4, 6, 2);
    g.generateTexture('ctrl_button', 40, 16);
    g.clear();
    g.fillStyle(0x3a3a4a, 1);
    g.fillEllipse(26, 29, 36, 14);
    g.fillStyle(0xf4f1e8, 1);
    g.fillEllipse(26, 27, 32, 11);
    g.fillStyle(0x3a3a4a, 1);
    g.fillRect(24, 15, 4, 13);
    g.fillCircle(26, 14, 7);
    g.fillStyle(0x8a8aa0, 1);
    g.fillCircle(24, 12, 2);
    g.fillStyle(0xffd53d, 1);
    g.fillTriangle(26, 0, 21, 5, 31, 5);
    g.fillTriangle(2, 20, 7, 15, 7, 25);
    g.fillTriangle(50, 20, 45, 15, 45, 25);
    g.generateTexture('ctrl_stick', 52, 36);
    g.clear();

    // Lille boble over bilen med passageren i.
    g.fillStyle(0x3a3a4a, 1);
    g.fillRoundedRect(0, 0, 20, 19, 5);
    g.fillTriangle(7, 18, 13, 18, 10, 23);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(1, 1, 18, 17, 4);
    g.fillTriangle(8, 17, 12, 17, 10, 21);
    g.generateTexture('bubble', 20, 24);
    g.clear();

    // Terrænhjul til opgaveskærmen og garagen.
    g.fillStyle(0x2e2a2a, 1);
    g.fillCircle(12, 12, 12);
    g.fillStyle(0x4a4444, 1);
    for (let i = 0; i < 8; i++) {
      const a = (i / 8) * Math.PI * 2;
      g.fillCircle(12 + Math.cos(a) * 10, 12 + Math.sin(a) * 10, 2.5);
    }
    g.fillStyle(0x8c8a86, 1);
    g.fillCircle(12, 12, 5);
    g.fillStyle(0xd8d4cc, 1);
    g.fillCircle(12, 12, 2);
    g.generateTexture('wheel_icon', 24, 24);
    g.destroy();
  }
}
