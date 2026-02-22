import { TILE_MAP, PALETTE_GROUPS } from '../data/tileCategories.js';

const GRID_COLS  = 20;
const GRID_ROWS  = 15;
const TILE_SRC   = 128;   // original tile size
const DISP_SIZE  = 80;    // display size in editor (px)
const PALETTE_W  = 380;   // left panel width
const MARGIN     = 20;
const GRID_X     = PALETTE_W + MARGIN;
const GRID_Y     = 180;   // top offset for grid
const SAVE_API   = '/api/tracks';

export default class EditorScene extends Phaser.Scene {
  constructor() { super('EditorScene'); }

  create() {
    const W = this.cameras.main.width;
    const H = this.cameras.main.height;

    // State
    this.gridData      = Array.from({ length: GRID_ROWS }, () => new Array(GRID_COLS).fill(0));
    this.selectedTile  = 1;  // default: asfalt lodret
    this.gridImages    = [];  // [row][col] = Phaser Image
    this.paletteTiles  = [];
    this.isDragging    = false;
    this.paletteScroll = 0;
    this.paletteGroupOpen = 0;

    // ── Background ───────────────────────────────────────────
    const bg = this.add.graphics();
    bg.fillStyle(0x1a1a2e, 1);
    bg.fillRect(0, 0, W, H);

    // ── Title bar ────────────────────────────────────────────
    this.add.text(W / 2, 80, '🔧  BANE-BYGGER', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '80px',
      color: '#f1c40f',
      stroke: '#000',
      strokeThickness: 8,
    }).setOrigin(0.5);

    // ── Palette panel ────────────────────────────────────────
    const panelBg = this.add.graphics();
    panelBg.fillStyle(0x12122a, 1);
    panelBg.fillRect(0, 0, PALETTE_W, H);

    this._buildPalette();

    // ── Grid ─────────────────────────────────────────────────
    this._buildGrid();

    // ── Grid interaction ─────────────────────────────────────
    const gridZone = this.add.zone(
      GRID_X, GRID_Y,
      GRID_COLS * DISP_SIZE,
      GRID_ROWS * DISP_SIZE
    ).setOrigin(0).setInteractive();

    gridZone.on('pointerdown', (ptr) => {
      this.isDragging = true;
      this._paintAt(ptr.x, ptr.y, ptr.rightButtonDown());
    });
    this.input.on('pointermove', (ptr) => {
      if (this.isDragging) this._paintAt(ptr.x, ptr.y, ptr.rightButtonDown());
    });
    this.input.on('pointerup', () => { this.isDragging = false; });

    // ── Buttons ──────────────────────────────────────────────
    this._actionButton(GRID_X + GRID_COLS * DISP_SIZE / 2 - 520, H - 120,
      460, 100, '💾  Gem bane', '#2ecc71', () => this._saveBane());

    this._actionButton(GRID_X + GRID_COLS * DISP_SIZE / 2,        H - 120,
      460, 100, '🗑️  Ryd alt',  '#e74c3c', () => this._clearGrid());

    this._actionButton(GRID_X + GRID_COLS * DISP_SIZE / 2 + 520,  H - 120,
      460, 100, '← Menu',      '#3498db', () => this.scene.start('MenuScene'));

    // ── Toast layer (for save confirmation) ──────────────────
    this.toastText = this.add.text(W / 2, H - 220, '', {
      fontFamily: 'Arial Black, Arial',
      fontSize: '52px',
      color: '#ffffff',
      backgroundColor: '#00000088',
      padding: { x: 24, y: 12 },
    }).setOrigin(0.5).setDepth(200).setAlpha(0);
  }

  // ── PALETTE ──────────────────────────────────────────────────────────────

  _buildPalette() {
    const colSize  = 4;
    const tileDisp = 80;
    let y = 160;

    PALETTE_GROUPS.forEach((group, gi) => {
      // Group label
      const lbl = this.add.text(PALETTE_W / 2, y, group.label, {
        fontFamily: 'Arial Black, Arial',
        fontSize: '44px',
        color: '#aaaacc',
      }).setOrigin(0.5);
      y += 60;

      group.tiles.forEach((tileId, ti) => {
        const col = ti % colSize;
        const row = Math.floor(ti / colSize);
        const tx  = 10 + col * (tileDisp + 6);
        const ty  = y + row * (tileDisp + 6);

        const def = TILE_MAP[tileId] ?? TILE_MAP[0];
        const img = this.add.image(tx, ty, 'tiles', def.frame)
          .setOrigin(0)
          .setDisplaySize(tileDisp, tileDisp)
          .setInteractive();

        // Selection highlight
        const highlight = this.add.graphics();
        const drawHighlight = (sel) => {
          highlight.clear();
          if (sel) {
            highlight.lineStyle(4, 0xf1c40f);
            highlight.strokeRect(tx - 2, ty - 2, tileDisp + 4, tileDisp + 4);
          }
        };
        drawHighlight(tileId === this.selectedTile);

        img.on('pointerdown', () => {
          this.selectedTile = tileId;
          // Update all highlights
          this.paletteTiles.forEach(pt => pt.drawHighlight(pt.tileId === tileId));
        });
        img.on('pointerover', () => img.setAlpha(0.8));
        img.on('pointerout',  () => img.setAlpha(1.0));

        this.paletteTiles.push({ img, highlight, tileId, drawHighlight });
      });

      const rowCount = Math.ceil(group.tiles.length / colSize);
      y += rowCount * (tileDisp + 6) + 30;
    });
  }

  // ── GRID ─────────────────────────────────────────────────────────────────

  _buildGrid() {
    // Grid background
    const gridBg = this.add.graphics();
    gridBg.fillStyle(0x3a7d44, 1);
    gridBg.fillRect(GRID_X, GRID_Y, GRID_COLS * DISP_SIZE, GRID_ROWS * DISP_SIZE);

    // Grid lines
    const gridLines = this.add.graphics();
    gridLines.lineStyle(1, 0x000000, 0.3);
    for (let c = 0; c <= GRID_COLS; c++) {
      gridLines.lineBetween(GRID_X + c * DISP_SIZE, GRID_Y,
        GRID_X + c * DISP_SIZE, GRID_Y + GRID_ROWS * DISP_SIZE);
    }
    for (let r = 0; r <= GRID_ROWS; r++) {
      gridLines.lineBetween(GRID_X, GRID_Y + r * DISP_SIZE,
        GRID_X + GRID_COLS * DISP_SIZE, GRID_Y + r * DISP_SIZE);
    }
    gridLines.setDepth(5);

    // Tile images for each cell
    this.gridImages = [];
    for (let row = 0; row < GRID_ROWS; row++) {
      this.gridImages[row] = [];
      for (let col = 0; col < GRID_COLS; col++) {
        const img = this.add.image(
          GRID_X + col * DISP_SIZE + DISP_SIZE / 2,
          GRID_Y + row * DISP_SIZE + DISP_SIZE / 2,
          'tiles',
          TILE_MAP[0].frame
        ).setDisplaySize(DISP_SIZE, DISP_SIZE).setDepth(3);
        this.gridImages[row][col] = img;
      }
    }
  }

  _paintAt(px, py, erase = false) {
    const col = Math.floor((px - GRID_X) / DISP_SIZE);
    const row = Math.floor((py - GRID_Y) / DISP_SIZE);
    if (col < 0 || col >= GRID_COLS || row < 0 || row >= GRID_ROWS) return;

    const tileId = erase ? 0 : this.selectedTile;
    this.gridData[row][col] = tileId;
    const def = TILE_MAP[tileId] ?? TILE_MAP[0];
    this.gridImages[row][col].setTexture('tiles', def.frame);
  }

  _clearGrid() {
    for (let row = 0; row < GRID_ROWS; row++) {
      for (let col = 0; col < GRID_COLS; col++) {
        this.gridData[row][col] = 0;
        this.gridImages[row][col].setTexture('tiles', TILE_MAP[0].frame);
      }
    }
  }

  // ── SAVE ─────────────────────────────────────────────────────────────────

  async _saveBane() {
    const name = `Min bane ${Date.now().toString(36).slice(-4).toUpperCase()}`;
    const track = {
      id:          `custom_${Date.now().toString(36)}`,
      name,
      emoji:       '🛠️',
      gridWidth:   GRID_COLS,
      gridHeight:  GRID_ROWS,
      tileSize:    TILE_SRC,
      grid:        this.gridData,
      waypoints:   this._autoWaypoints(),
      startPositions: this._autoStartPositions(),
      checkpoints: [],
      finishLine:  { x1: 0, y1: 0, x2: 0, y2: 0 },
    };

    try {
      const resp = await fetch(SAVE_API, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(track),
      });
      if (resp.ok) {
        this._toast('✅  Banen er gemt!');
      } else {
        this._toast('⚠️  Fejl ved gemning');
      }
    } catch (e) {
      this._toast('⚠️  Ingen forbindelse til server');
    }
  }

  // Simple auto-waypoints: scan first road tile in each quadrant
  _autoWaypoints() {
    const wps = [];
    const TS  = TILE_SRC;
    const quadrants = [
      { r0: 0,               c0: GRID_COLS / 2,   r1: GRID_ROWS / 2, c1: GRID_COLS },
      { r0: GRID_ROWS / 2,   c0: GRID_COLS / 2,   r1: GRID_ROWS,     c1: GRID_COLS },
      { r0: GRID_ROWS / 2,   c0: 0,               r1: GRID_ROWS,     c1: GRID_COLS / 2 },
      { r0: 0,               c0: 0,               r1: GRID_ROWS / 2, c1: GRID_COLS / 2 },
    ];
    for (const q of quadrants) {
      let found = false;
      for (let r = Math.floor(q.r0); r < q.r1 && !found; r++) {
        for (let c = Math.floor(q.c0); c < q.c1 && !found; c++) {
          if (this.gridData[r][c] !== 0) {
            wps.push({ x: c * TS + TS / 2, y: r * TS + TS / 2 });
            found = true;
          }
        }
      }
    }
    return wps.length ? wps : [{ x: 640, y: 960 }];
  }

  // Find first road tile for start positions
  _autoStartPositions() {
    const TS = TILE_SRC;
    for (let r = GRID_ROWS - 1; r >= 0; r--) {
      for (let c = 0; c < GRID_COLS; c++) {
        if (this.gridData[r][c] !== 0) {
          return [
            { x: c * TS + TS / 2,           y: r * TS + TS / 2, angle: 270 },
            { x: (c - 1) * TS + TS / 2,     y: r * TS + TS / 2, angle: 270 },
            { x: (c - 2) * TS + TS / 2,     y: r * TS + TS / 2, angle: 270 },
            { x: (c - 3) * TS + TS / 2,     y: r * TS + TS / 2, angle: 270 },
            { x: (c - 4) * TS + TS / 2,     y: r * TS + TS / 2, angle: 270 },
          ];
        }
      }
    }
    return [{ x: 640, y: 960, angle: 0 }];
  }

  _toast(msg) {
    this.toastText.setText(msg).setAlpha(1);
    this.tweens.add({
      targets: this.toastText,
      alpha: 0,
      delay: 2000,
      duration: 600,
    });
  }

  _actionButton(x, y, w, h, text, color, onClick) {
    const hex = parseInt(color.replace('#', ''), 16);
    const bg  = this.add.graphics().setDepth(10);
    bg.fillStyle(hex, 1);
    bg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 16);

    const lbl = this.add.text(x, y, text, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '46px',
      color: '#fff',
      stroke: '#000',
      strokeThickness: 5,
    }).setOrigin(0.5).setDepth(11);

    const zone = this.add.zone(x, y, w, h).setInteractive().setDepth(12);
    zone.on('pointerdown', onClick);
    zone.on('pointerover', () => lbl.setScale(1.05));
    zone.on('pointerout',  () => lbl.setScale(1));
  }
}
