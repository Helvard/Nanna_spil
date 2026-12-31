// Små effekter, der bruges flere steder.

export function sparkle(scene, x, y, count) {
  for (let i = 0; i < count; i++) {
    const s = scene.add.image(x, y, 'star').setDepth(2000).setScale(0.6);
    const ang = (i / count) * Math.PI * 2;
    scene.tweens.add({
      targets: s,
      x: x + Math.cos(ang) * 24,
      y: y + Math.sin(ang) * 18,
      alpha: 0,
      angle: 180,
      duration: 700,
      ease: 'Quad.Out',
      onComplete: () => s.destroy(),
    });
  }
}

// Forældre-taster, der virker overalt: Shift+F10 nulstiller, M slår lyd fra.
export function bindCommonKeys(scene, { onReset, onUnlock }) {
  const kb = scene.input.keyboard;
  kb.on('keydown-M', () => {
    scene.sound.mute = !scene.sound.mute;
    scene.sfx.muted = scene.sound.mute;
  });
  kb.on('keydown-H', (e) => { e.preventDefault(); scene.player.hop(); });
  kb.on('keydown-F9', () => onUnlock && onUnlock());
  kb.on('keydown-F10', (e) => { if (e.shiftKey && onReset) onReset(); });
  kb.addCapture([
    Phaser.Input.Keyboard.KeyCodes.SPACE,
    Phaser.Input.Keyboard.KeyCodes.UP,
    Phaser.Input.Keyboard.KeyCodes.DOWN,
    Phaser.Input.Keyboard.KeyCodes.LEFT,
    Phaser.Input.Keyboard.KeyCodes.RIGHT,
  ]);
}

export function startMusic(scene) {
  const music = scene.sound.get('music') || scene.sound.add('music', { loop: true, volume: 0.25 });
  if (!music.isPlaying) music.play();
}
