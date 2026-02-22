// Tracks laps for each car using ordered checkpoints + finish line.
// Cars must cross all checkpoints in order before a finish-line crossing counts.
// This prevents both lap-counting at start AND backwards-driving cheats.

export default class LapTracker {
  constructor(trackData, totalLaps) {
    this.checkpoints = trackData.checkpoints;  // [{x1,y1,x2,y2}, ...]
    this.finishLine  = trackData.finishLine;   // {x1,y1,x2,y2}
    this.totalLaps   = totalLaps;
    this.states      = new Map();
    this.finishRank  = 0;
    this._lineA      = new Phaser.Geom.Line();
    this._lineB      = new Phaser.Geom.Line();
  }

  register(id) {
    this.states.set(id, {
      laps: 0,
      nextCheckpoint: 0,
      hasPassedCheckpoints: false,  // true once ALL checkpoints crossed in order
      finished: false,
      finishRank: 0,
    });
  }

  // Call each frame with current + previous position.
  // Returns 'finished' when this car completes the race.
  update(id, currX, currY, prevX, prevY) {
    const state = this.states.get(id);
    if (!state || state.finished) return null;

    // ── Step 1: advance through required checkpoints ──────────
    if (this.checkpoints.length > 0 && !state.hasPassedCheckpoints) {
      const cp = this.checkpoints[state.nextCheckpoint];
      if (this._crossed(prevX, prevY, currX, currY, cp)) {
        state.nextCheckpoint++;
        if (state.nextCheckpoint >= this.checkpoints.length) {
          state.nextCheckpoint = 0;
          state.hasPassedCheckpoints = true;
        }
      }
    }

    // ── Step 2: count finish line only after all checkpoints ──
    const canCount = this.checkpoints.length === 0 || state.hasPassedCheckpoints;
    if (canCount && this._crossed(prevX, prevY, currX, currY, this.finishLine)) {
      state.laps++;
      state.hasPassedCheckpoints = false;
      state.nextCheckpoint = 0;
      if (state.laps >= this.totalLaps) {
        state.finished = true;
        state.finishRank = ++this.finishRank;
        return 'finished';
      }
    }

    return null;
  }

  getLaps(id)    { return this.states.get(id)?.laps ?? 0; }
  isFinished(id) { return this.states.get(id)?.finished ?? false; }
  getRank(id)    { return this.states.get(id)?.finishRank ?? 0; }
  allFinished()  { return [...this.states.values()].every(s => s.finished); }

  // Live race position (1=leader) based on laps + checkpoint progress
  getPosition(id) {
    const me = this.states.get(id);
    if (!me) return 1;
    let pos = 1;
    for (const [otherId, other] of this.states) {
      if (otherId === id) continue;
      if (other.laps > me.laps) { pos++; continue; }
      if (other.laps === me.laps) {
        const otherCPs = other.hasPassedCheckpoints ? this.checkpoints.length : other.nextCheckpoint;
        const myCPs    = me.hasPassedCheckpoints    ? this.checkpoints.length : me.nextCheckpoint;
        if (otherCPs > myCPs) pos++;
      }
    }
    return pos;
  }

  _crossed(x1, y1, x2, y2, seg) {
    this._lineA.setTo(x1, y1, x2, y2);
    this._lineB.setTo(seg.x1, seg.y1, seg.x2, seg.y2);
    return Phaser.Geom.Intersects.LineToLine(this._lineA, this._lineB);
  }
}
