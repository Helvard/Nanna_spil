import { ROAD_IDS } from '../data/tileCategories.js';

export default class CollisionMap {
  constructor(trackData) {
    this.grid     = trackData.grid;
    this.tileSize = trackData.tileSize;
    this.rows     = trackData.gridHeight;
    this.cols     = trackData.gridWidth;
  }

  // Returns true if the world position (wx, wy) is on a drivable road tile.
  isOnRoad(wx, wy) {
    const col = Math.floor(wx / this.tileSize);
    const row = Math.floor(wy / this.tileSize);
    if (row < 0 || row >= this.rows) return false;
    if (col < 0 || col >= this.cols) return false;
    return ROAD_IDS.has(this.grid[row][col]);
  }
}
