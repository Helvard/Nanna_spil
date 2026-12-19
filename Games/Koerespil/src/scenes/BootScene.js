// Henter grafik, klipper udsnit ud af arkene og tegner de få småting, der ikke findes i pakkerne.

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

    this.load.spritesheet('floor', 'assets/tileset_floor.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('houses', 'assets/tileset_house.png');
    this.load.image('nature', 'assets/tileset_nature.png');
    this.load.spritesheet('car', 'assets/car_blue.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('ninja', 'assets/ninja.png', { frameWidth: 16, frameHeight: 16 });
    this.load.spritesheet('heart', 'assets/heart.png', { frameWidth: 16, frameHeight: 16 });
    this.load.image('shadow', 'assets/Shadow.png');
  }

  create() {
    // Udsnit af huse og natur (koordinater i pixels på arkene).
    const houses = this.textures.get('houses');
    houses.add('house_orange', 0, 0, 0, 64, 48);
    houses.add('house_orange2', 0, 128, 0, 64, 48);
    houses.add('house_red', 0, 192, 0, 64, 48);
    houses.add('shop_blue', 0, 256, 0, 48, 48);
    houses.add('shop_green', 0, 304, 0, 64, 48);
    const nature = this.textures.get('nature');
    nature.add('tree_round', 0, 0, 0, 32, 32);
    nature.add('tree_pine', 0, 32, 0, 32, 32);

    // Ninja-arket: kolonner = retning (ned, op, venstre, højre), rækker 0-3 = gå-cyklus.
    ['down', 'up', 'left', 'right'].forEach((dir, col) => {
      this.anims.create({
        key: `walk-${dir}`,
        frames: [0, 1, 2, 3].map((row) => ({ key: 'ninja', frame: row * 4 + col })),
        frameRate: 8,
        repeat: -1,
      });
    });

    this.makeTextures();
    this.makeSmoothCar();
    this.scene.start('Town');
  }

  // Bilen drejer frit, så den tegnes fra den lige opadvendte tegning, forstørret 8 gange
  // med skarpe pixels og derefter vist med blød filtrering. Så bliver den ikke takket på skrå.
  // Den indbyggede skygge (næsten sort) fjernes; skyggen tegnes separat under bilen.
  makeSmoothCar() {
    const S = 8;
    const src = this.textures.getFrame('car', 0);
    const img = src.source.image;
    const tmp = document.createElement('canvas');
    tmp.width = 16;
    tmp.height = 16;
    const tctx = tmp.getContext('2d');
    tctx.drawImage(img, src.cutX, src.cutY, 16, 16, 0, 0, 16, 16);
    const data = tctx.getImageData(0, 0, 16, 16);
    const p = data.data;
    for (let i = 0; i < p.length; i += 4) {
      if (p[i] < 30 && p[i + 1] < 30 && p[i + 2] < 30) p[i + 3] = 0;
    }
    tctx.putImageData(data, 0, 0);

    const tex = this.textures.createCanvas('car_hd', 16 * S, 16 * S);
    const ctx = tex.getContext();
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(tmp, 0, 0, 16 * S, 16 * S);
    tex.refresh();
    tex.setFilter(Phaser.Textures.FilterMode.LINEAR);
  }

  makeTextures() {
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

    // Lille boble over bilen med passageren i.
    g.fillStyle(0x3a3a4a, 1);
    g.fillRoundedRect(0, 0, 20, 19, 5);
    g.fillTriangle(7, 18, 13, 18, 10, 23);
    g.fillStyle(0xffffff, 1);
    g.fillRoundedRect(1, 1, 18, 17, 4);
    g.fillTriangle(8, 17, 12, 17, 10, 21);
    g.generateTexture('bubble', 20, 24);
    g.destroy();
  }
}
