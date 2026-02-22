// Top-down car physics.
// angle=0 → facing up, 90 → facing right, 180 → down, 270 → left.
// Sprite originates from Kenney (71×131px, facing up).

export const CAR_COLORS = ['red', 'blue', 'green', 'yellow', 'black'];

export default class Car {
  constructor(scene, x, y, angle, color = 'red', label = '') {
    this.scene   = scene;
    this.angle   = angle;   // logical facing angle
    this.speed   = 0;
    this.maxSpeed     = 280;  // px/s on road
    this.offRoadMax   = 100;  // px/s off road

    // Physics sprite
    this.sprite = scene.physics.add.image(x, y, 'vehicles', `car_${color}_1.png`);
    this.sprite.setCollideWorldBounds(false);
    this.sprite.setAngle(angle);
    // Scale car to fit nicely within a 128px tile
    this.sprite.setDisplaySize(70, 130);

    // Name label floating above car
    if (label) {
      this.label = scene.add.text(x, y - 80, label, {
        fontFamily: 'Arial Black, Arial',
        fontSize: '36px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 6,
      }).setOrigin(0.5);
    }

    // Input state (set from outside each frame)
    this.throttle = 0;  // -1 (brake/reverse), 0 (coast), 1 (accelerate)
    this.steer    = 0;  // -1 (left), 0 (straight), 1 (right)

    // Lap / race state
    this.finished = false;
    this.finishRank = 0;

    // Previous position for crossing detection
    this.prevX = x;
    this.prevY = y;
  }

  get x() { return this.sprite.x; }
  get y() { return this.sprite.y; }

  update(dt, onRoad) {
    if (this.finished) {
      this.sprite.setVelocity(0, 0);
      return;
    }

    const cap = onRoad ? this.maxSpeed : this.offRoadMax;

    // Acceleration / braking / coasting
    if (this.throttle > 0) {
      this.speed = Math.min(this.speed + 380 * dt, cap);
    } else if (this.throttle < 0) {
      this.speed = Math.max(this.speed - 520 * dt, -cap * 0.4);
    } else {
      // Friction coast
      this.speed *= Math.pow(0.04, dt);  // exponential decay → naturally slows fast
      if (Math.abs(this.speed) < 4) this.speed = 0;
    }

    // Clamp to current surface cap (handles sudden off-road transition)
    this.speed = Phaser.Math.Clamp(this.speed, -cap * 0.4, cap);

    // Steering: only effective when moving, proportional to speed
    if (Math.abs(this.speed) > 8) {
      const grip = Math.min(Math.abs(this.speed) / this.maxSpeed, 1);
      this.angle += this.steer * 110 * grip * dt * Math.sign(this.speed);
      this.angle = ((this.angle % 360) + 360) % 360;
    }

    // Velocity vector from angle
    const rad = Phaser.Math.DegToRad(this.angle - 90);
    this.sprite.setVelocity(
      Math.cos(rad) * this.speed,
      Math.sin(rad) * this.speed
    );
    this.sprite.setAngle(this.angle);

    // Update floating label
    if (this.label) {
      this.label.setPosition(this.sprite.x, this.sprite.y - 90);
    }

    this.prevX = this.sprite.x;
    this.prevY = this.sprite.y;
  }

  destroy() {
    this.sprite.destroy();
    if (this.label) this.label.destroy();
  }
}
