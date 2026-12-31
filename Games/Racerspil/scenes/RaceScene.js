import TrackRenderer from '../systems/TrackRenderer.js';
import CollisionMap  from '../systems/CollisionMap.js';
import LapTracker    from '../systems/LapTracker.js';
import Car, { CAR_COLORS } from '../entities/Car.js';
import AICar         from '../entities/AICar.js';

// HUD colours per player
const PLAYER_COLORS = ['#e74c3c', '#3498db', '#2ecc71', '#f1c40f', '#9b59b6'];
const PLAYER_LABELS = ['P1', 'P2', 'Computer 1', 'Computer 2', 'Computer 3'];

export default class RaceScene extends Phaser.Scene {
  constructor() { super('RaceScene'); }

  init(data) {
    this.trackData      = data.trackData;
    this.numHumans      = data.numHumans  ?? 1;
    this.numAI          = data.numAI      ?? 1;
    this.totalLaps      = data.totalLaps  ?? 3;
    this.aiDifficulty   = data.difficulty ?? 'normal';
  }

  create() {
    const td = this.trackData;

    // ── Track ────────────────────────────────────────────────
    this.trackRenderer = new TrackRenderer(this, td);
    this.collisionMap  = new CollisionMap(td);
    this.lapTracker    = new LapTracker(td, this.totalLaps);

    // ── Cars ─────────────────────────────────────────────────
    this.cars = [];
    const totalCars = this.numHumans + this.numAI;
    const positions = td.startPositions.slice(0, totalCars);

    for (let i = 0; i < totalCars; i++) {
      const pos   = positions[i] ?? positions[0];
      const color = CAR_COLORS[i % CAR_COLORS.length];
      const label = PLAYER_LABELS[i];

      if (i < this.numHumans) {
        const car = new Car(this, pos.x, pos.y, pos.angle, color, label);
        car.isHuman = true;
        car.playerIndex = i;
        this.cars.push(car);
      } else {
        const ai = new AICar(
          this, pos.x, pos.y, pos.angle, color, label,
          td.waypoints, this.aiDifficulty
        );
        this.cars.push(ai);
      }
      this.lapTracker.register(i);
    }

    // ── Input ────────────────────────────────────────────────
    this.cursors = this.input.keyboard.createCursorKeys();
    this.wasd    = this.input.keyboard.addKeys({
      W: Phaser.Input.Keyboard.KeyCodes.W,
      A: Phaser.Input.Keyboard.KeyCodes.A,
      S: Phaser.Input.Keyboard.KeyCodes.S,
      D: Phaser.Input.Keyboard.KeyCodes.D,
    });

    // ESC to pause/menu
    this.input.keyboard.on('keydown-ESC', (e) => { e.preventDefault(); this._goToMenu(); });

    // Joysticket flytter også musen. Skjul den, mens der køres.
    this.input.setDefaultCursor('none');
    this.events.once('shutdown', () => this.input.setDefaultCursor('default'));

    // ── Countdown ────────────────────────────────────────────
    this.raceStarted = false;
    this._showCountdown();

    // ── HUD ──────────────────────────────────────────────────
    this._buildHUD();

    // ── Finish tracking ──────────────────────────────────────
    this.raceFinished = false;
    this.finishedDelay = 0;
  }

  _showCountdown() {
    const cx = this.cameras.main.width  / 2;
    const cy = this.cameras.main.height / 2;

    const nums = ['3', '2', '1', 'KØR!'];
    let step = 0;

    const label = this.add.text(cx, cy, nums[0], {
      fontFamily: 'Arial Black, Arial',
      fontSize: '300px',
      color: '#f1c40f',
      stroke: '#000',
      strokeThickness: 16,
    }).setOrigin(0.5).setDepth(100);

    const tick = () => {
      step++;
      if (step < nums.length) {
        label.setText(nums[step]);
        label.setAlpha(1);
        this.tweens.add({
          targets: label,
          scaleX: 1.4, scaleY: 1.4, alpha: 0,
          duration: 700,
          ease: 'Power2',
        });
        this.time.delayedCall(1000, tick);
      } else {
        label.destroy();
        this.raceStarted = true;
      }
    };

    this.tweens.add({
      targets: label, scaleX: 1.3, scaleY: 1.3, alpha: 0,
      duration: 700, ease: 'Power2',
    });
    this.time.delayedCall(1000, tick);
  }

  _buildHUD() {
    const W = this.cameras.main.width;
    // Semi-transparent top bar
    this.hudBar = this.add.graphics().setDepth(50);
    this.hudBar.fillStyle(0x000000, 0.45);
    this.hudBar.fillRect(0, 0, W, 110);

    this.hudTexts = [];
    const total = this.numHumans + this.numAI;
    const colW   = W / total;

    for (let i = 0; i < total; i++) {
      const cx = colW * i + colW / 2;
      const t  = this.add.text(cx, 55, '', {
        fontFamily: 'Arial Black, Arial',
        fontSize: '48px',
        color: PLAYER_COLORS[i % PLAYER_COLORS.length],
        stroke: '#000',
        strokeThickness: 6,
      }).setOrigin(0.5).setDepth(51);
      this.hudTexts.push(t);
    }

    // Lap total label
    this.add.text(W / 2, 55, `Omgange: ${this.totalLaps}`, {
      fontFamily: 'Arial', fontSize: '40px',
      color: '#ffffff', stroke: '#000', strokeThickness: 4,
      alpha: 0.7,
    }).setOrigin(0.5).setDepth(51);
  }

  _updateHUD() {
    for (let i = 0; i < this.cars.length; i++) {
      const laps = this.lapTracker.getLaps(i);
      const pos  = this.lapTracker.getPosition(i);
      const label = i < this.numHumans ? PLAYER_LABELS[i] : `Computer ${i - this.numHumans + 1}`;
      const posStr = ['1.', '2.', '3.', '4.', '5.'][pos - 1] ?? `${pos}.`;
      this.hudTexts[i].setText(`${label}: ${posStr}  Omg ${laps}/${this.totalLaps}`);
    }
  }

  _readHumanInputs() {
    // Player 1 – arrow keys
    if (this.numHumans >= 1) {
      const car = this.cars[0];
      car.throttle = this.cursors.up.isDown   ? 1 : (this.cursors.down.isDown  ? -1 : 0);
      car.steer    = this.cursors.right.isDown ? 1 : (this.cursors.left.isDown  ? -1 : 0);
      // Controllerens joystick, når ingen piletast er nede. Bilen kan styres blødt.
      const stick = window.controller.stick;
      if (!car.throttle) car.throttle = stick.y < -0.25 ? 1 : (stick.y > 0.5 ? -1 : 0);
      if (!car.steer) car.steer = stick.x;
    }
    // Player 2 – WASD
    if (this.numHumans >= 2) {
      const car = this.cars[1];
      car.throttle = this.wasd.W.isDown ? 1 : (this.wasd.S.isDown ? -1 : 0);
      car.steer    = this.wasd.D.isDown ? 1 : (this.wasd.A.isDown ? -1 : 0);
    }
  }

  update(time, delta) {
    if (!this.raceStarted || this.raceFinished) return;

    const dt = delta / 1000;

    this._readHumanInputs();

    for (let i = 0; i < this.cars.length; i++) {
      const car    = this.cars[i];
      const onRoad = this.collisionMap.isOnRoad(car.x, car.y);

      // Store prev position before update moves it
      const px = car.prevX;
      const py = car.prevY;

      car.update(dt, onRoad);

      // Lap tracking
      const result = this.lapTracker.update(i, car.x, car.y, px, py);
      if (result === 'finished') {
        car.finished = true;
        car.finishRank = this.lapTracker.getRank(i);
        this._onCarFinished(i);
      }
    }

    this._updateHUD();
  }

  _onCarFinished(idx) {
    const rank  = this.lapTracker.getRank(idx);
    const label = idx < this.numHumans ? PLAYER_LABELS[idx] : `Computer ${idx - this.numHumans + 1}`;

    if (rank === 1) {
      // Winner!
      this._showWinnerBanner(label);
      this.time.delayedCall(3000, () => this._endRace());
      this.raceFinished = true;
    }
  }

  _showWinnerBanner(name) {
    const cx = this.cameras.main.width  / 2;
    const cy = this.cameras.main.height / 2;

    const bg = this.add.graphics().setDepth(200);
    bg.fillStyle(0x000000, 0.6);
    bg.fillRoundedRect(cx - 600, cy - 150, 1200, 300, 40);

    this.add.text(cx, cy, `🏆 ${name} VANDT! 🏆`, {
      fontFamily: 'Arial Black, Arial',
      fontSize: '120px',
      color: '#f1c40f',
      stroke: '#000',
      strokeThickness: 10,
    }).setOrigin(0.5).setDepth(201);
  }

  _endRace() {
    // Build results: sort cars by finish rank, unfinished by laps
    const results = this.cars.map((car, i) => ({
      label: i < this.numHumans ? PLAYER_LABELS[i] : `Computer ${i - this.numHumans + 1}`,
      laps:  this.lapTracker.getLaps(i),
      rank:  this.lapTracker.getRank(i) || 999,
      color: CAR_COLORS[i % CAR_COLORS.length],
    })).sort((a, b) => a.rank - b.rank);

    this.scene.start('ResultsScene', {
      results,
      trackData: this.trackData,
      numHumans: this.numHumans,
      numAI:     this.numAI,
      totalLaps: this.totalLaps,
      difficulty: this.aiDifficulty,
    });
  }

  _goToMenu() {
    this.scene.start('MenuScene');
  }
}
