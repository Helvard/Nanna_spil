import Car from './Car.js';

export default class AICar extends Car {
  constructor(scene, x, y, angle, color, label, waypoints, difficulty = 'normal') {
    super(scene, x, y, angle, color, label);

    this.waypoints     = waypoints;
    this.waypointIndex = 0;
    this.noise         = (Math.random() - 0.5) * 0.3; // personality variation

    // Difficulty settings
    switch (difficulty) {
      case 'easy':   this.maxSpeed = 200; break;
      case 'hard':   this.maxSpeed = 300; break;
      default:       this.maxSpeed = 250;
    }

    // Start AI at its first waypoint closest to start position
    this._findNearestWaypoint();
  }

  _findNearestWaypoint() {
    let best = 0;
    let bestDist = Infinity;
    for (let i = 0; i < this.waypoints.length; i++) {
      const wp = this.waypoints[i];
      const dx = wp.x - this.sprite.x;
      const dy = wp.y - this.sprite.y;
      const d = dx * dx + dy * dy;
      if (d < bestDist) { bestDist = d; best = i; }
    }
    // Advance to NEXT waypoint (the one ahead of start, not behind)
    this.waypointIndex = (best + 1) % this.waypoints.length;
  }

  _computeInputs() {
    const wp = this.waypoints[this.waypointIndex];
    const dx = wp.x - this.sprite.x;
    const dy = wp.y - this.sprite.y;
    const dist = Math.sqrt(dx * dx + dy * dy);

    // Advance to next waypoint when close enough
    if (dist < 100) {
      this.waypointIndex = (this.waypointIndex + 1) % this.waypoints.length;
    }

    // Target angle: atan2 gives angle from +x axis, convert to our convention
    // Our angle: 0=up, 90=right, 180=down, 270=left
    // atan2(dy, dx): 0=right, 90=down, -90=up
    // Convert: targetAngle = atan2Deg + 90
    const targetAngle = Phaser.Math.RadToDeg(Math.atan2(dy, dx)) + 90;

    // Shortest angular difference (-180 .. 180)
    let diff = targetAngle - this.angle;
    diff = ((diff + 180) % 360 + 360) % 360 - 180;

    const steer    = Phaser.Math.Clamp(diff / 25, -1, 1) + this.noise;
    const throttle = dist > 60 ? 1 : 0.5;

    return { throttle, steer };
  }

  update(dt, onRoad) {
    if (this.finished) {
      super.update(dt, onRoad);
      return;
    }
    const { throttle, steer } = this._computeInputs();
    this.throttle = throttle;
    this.steer    = steer;
    super.update(dt, onRoad);
  }
}
