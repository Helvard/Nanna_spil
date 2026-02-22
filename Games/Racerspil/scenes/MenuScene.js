// MenuScene – track selection + player/AI/lap configuration

const TRACKS = ['track_oval', 'track_long', 'track_wide', 'track_beach', 'track_dirt'];

const DIFFICULTIES = [
  { key: 'easy',   label: 'Nem',    color: '#2ecc71' },
  { key: 'normal', label: 'Normal', color: '#f1c40f' },
  { key: 'hard',   label: 'Svær',   color: '#e74c3c' },
];

export default class MenuScene extends Phaser.Scene {
  constructor() { super('MenuScene'); }

  create() {
    const W = this.cameras.main.width;
    const H = this.cameras.main.height;

    // Background gradient
    const bg = this.add.graphics();
    bg.fillGradientStyle(0x1a1a2e, 0x1a1a2e, 0x16213e, 0x16213e, 1);
    bg.fillRect(0, 0, W, H);

    // Title
    this.add.text(W / 2, 100, '🏎️  RACERSPIL', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '130px',
      color: '#f1c40f',
      stroke: '#000',
      strokeThickness: 10,
    }).setOrigin(0.5);

    // State
    this.selectedTrack  = 0;
    this.numHumans      = 1;
    this.numAI          = 1;
    this.totalLaps      = 3;
    this.difficultyIdx  = 1; // 'normal'

    // ── Section: Vælg bane ───────────────────────────────────
    this._sectionLabel(W / 2, 290, 'VÆLG BANE');
    this.trackBtns = [];
    const trackData = TRACKS.map(k => this.cache.json.get(k));
    const btnW = 380, btnH = 120, startX = W / 2 - (TRACKS.length * btnW + (TRACKS.length - 1) * 20) / 2;
    for (let i = 0; i < TRACKS.length; i++) {
      const td  = trackData[i];
      const bx  = startX + i * (btnW + 20);
      const btn = this._trackButton(bx, 340, btnW, btnH, `${td.emoji ?? '🏁'}  ${td.name}`, i);
      this.trackBtns.push(btn);
    }

    // ── Section: Spillere ────────────────────────────────────
    this._sectionLabel(W / 2, 530, 'ANTAL SPILLERE');
    this.humanBtns = [];
    for (let n = 1; n <= 2; n++) {
      const btn = this._optionButton(W / 2 - 160 + (n - 1) * 320, 600, 280, 100,
        `${n} Spiller${n > 1 ? 'e' : ''}`, () => {
          this.numHumans = n;
          this.humanBtns.forEach((b, i) => b.setSelected(i + 1 === n));
        });
      btn.setSelected(n === 1);
      this.humanBtns.push(btn);
    }

    // ── Section: Computer-spillere ───────────────────────────
    this._sectionLabel(W / 2, 760, 'COMPUTER-SPILLERE');
    this.aiBtns = [];
    for (let n = 0; n <= 3; n++) {
      const btn = this._optionButton(W / 2 - 240 + n * 190, 830, 170, 100,
        n === 0 ? 'Ingen' : `${n}`, () => {
          this.numAI = n;
          this.aiBtns.forEach((b, i) => b.setSelected(i === n));
        });
      btn.setSelected(n === 1);
      this.aiBtns.push(btn);
    }

    // ── Section: Sværhedsgrad ────────────────────────────────
    this._sectionLabel(W / 2, 990, 'SVÆRHEDSGRAD (AI)');
    this.diffBtns = [];
    for (let i = 0; i < DIFFICULTIES.length; i++) {
      const d   = DIFFICULTIES[i];
      const btn = this._optionButton(W / 2 - 320 + i * 330, 1060, 300, 100,
        d.label, () => {
          this.difficultyIdx = i;
          this.diffBtns.forEach((b, j) => b.setSelected(j === i));
        }, d.color);
      btn.setSelected(i === 1);
      this.diffBtns.push(btn);
    }

    // ── Section: Omgange ─────────────────────────────────────
    this._sectionLabel(W / 2, 1220, 'ANTAL OMGANGE');
    this.lapBtns = [];
    [3, 5, 7].forEach((laps, i) => {
      const btn = this._optionButton(W / 2 - 320 + i * 330, 1290, 300, 100,
        `${laps} omgange`, () => {
          this.totalLaps = laps;
          this.lapBtns.forEach((b, j) => b.setSelected(j === i));
        });
      btn.setSelected(i === 0);
      this.lapBtns.push(btn);
    });

    // ── Buttons: Start + Editor ──────────────────────────────
    this._bigButton(W / 2 - 380, 1530, 700, 140, '🏁  START LØB!', '#2ecc71', () => this._startRace());
    this._bigButton(W / 2 + 380, 1530, 500, 140, '🔧  Byg bane',   '#3498db', () => this._openEditor());

    // Select first track button
    this.trackBtns[0]?.setSelected(true);

    // Back button (to main site)
    this._bigButton(80, 1820, 240, 80, '← Tilbage', '#555', () => {
      window.location.href = '../../index.html';
    });
  }

  _sectionLabel(x, y, text) {
    this.add.text(x, y, text, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '52px',
      color: '#aaaacc',
    }).setOrigin(0.5);
  }

  // Track selection button (returns an object with setSelected method)
  _trackButton(x, y, w, h, text, idx) {
    const container = this.add.container(x, y);
    const bg = this.add.graphics();
    const label = this.add.text(w / 2, h / 2, text, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '38px',
      color: '#ffffff',
      wordWrap: { width: w - 20 },
      align: 'center',
    }).setOrigin(0.5);

    container.add([bg, label]);
    container.setSize(w, h);
    container.setInteractive();

    const draw = (selected) => {
      bg.clear();
      bg.fillStyle(selected ? 0xf1c40f : 0x2a2a4e, 1);
      bg.fillRoundedRect(0, 0, w, h, 12);
      bg.lineStyle(3, selected ? 0xffffff : 0x4a4a6e);
      bg.strokeRoundedRect(0, 0, w, h, 12);
      label.setColor(selected ? '#000' : '#fff');
    };
    draw(false);

    container.on('pointerdown', () => {
      this.selectedTrack = idx;
      this.trackBtns.forEach((b, i) => b.setSelected(i === idx));
    });
    container.on('pointerover', () => {
      if (this.selectedTrack !== idx) bg.setAlpha(0.8);
    });
    container.on('pointerout', () => bg.setAlpha(1));

    container.setSelected = (sel) => draw(sel);
    return container;
  }

  // Generic option button
  _optionButton(x, y, w, h, text, onClick, activeColor = '#f1c40f') {
    const container = this.add.container(x - w / 2, y);
    const bg = this.add.graphics();
    const label = this.add.text(w / 2, h / 2, text, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '38px',
      color: '#fff',
    }).setOrigin(0.5);

    container.add([bg, label]);
    container.setSize(w, h);
    container.setInteractive();

    const hex = parseInt(activeColor.replace('#', ''), 16);
    const draw = (selected) => {
      bg.clear();
      bg.fillStyle(selected ? hex : 0x2a2a4e, 1);
      bg.fillRoundedRect(0, 0, w, h, 12);
      label.setColor(selected ? '#000' : '#fff');
    };
    draw(false);

    container.on('pointerdown', () => { onClick(); });
    container.setSelected = (sel) => draw(sel);
    return container;
  }

  _bigButton(x, y, w, h, text, color, onClick) {
    const hex = parseInt(color.replace('#', ''), 16);
    const bg  = this.add.graphics();
    bg.fillStyle(hex, 1);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 20);

    const label = this.add.text(x, y, text, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '56px',
      color: '#fff',
      stroke: '#000',
      strokeThickness: 6,
    }).setOrigin(0.5);

    const zone = this.add.zone(x, y, w, h).setInteractive();
    zone.on('pointerdown', () => {
      this.tweens.add({ targets: [bg, label], y: '+= 4', duration: 60, yoyo: true });
      onClick();
    });
    zone.on('pointerover', () => label.setScale(1.05));
    zone.on('pointerout',  () => label.setScale(1.0));
  }

  _startRace() {
    const key  = TRACKS[this.selectedTrack];
    const td   = this.cache.json.get(key);
    this.scene.start('RaceScene', {
      trackData:  td,
      numHumans:  this.numHumans,
      numAI:      this.numAI,
      totalLaps:  this.totalLaps,
      difficulty: DIFFICULTIES[this.difficultyIdx].key,
    });
  }

  _openEditor() {
    this.scene.start('EditorScene');
  }
}
