import { TILE_MAP } from '../data/tileCategories.js';

export default class TrackRenderer {
  constructor(scene, trackData) {
    const { grid, tileSize } = trackData;
    this.scene     = scene;
    this.tileSize  = tileSize;
    this.container = scene.add.container(0, 0);

    for (let row = 0; row < grid.length; row++) {
      for (let col = 0; col < grid[row].length; col++) {
        const tileId = grid[row][col];
        const def    = TILE_MAP[tileId] ?? TILE_MAP[0];
        const img    = scene.add.image(
          col * tileSize + tileSize / 2,
          row * tileSize + tileSize / 2,
          'tiles',
          def.frame
        );
        this.container.add(img);
      }
    }
  }

  destroy() {
    this.container.destroy(true);
  }
}
