// Små ting, som både hovedkortet og zonerne bruger.

export function startMusic(scene) {
  const music = scene.sound.get('music') || scene.sound.add('music', { loop: true, volume: 0.25 });
  if (!music.isPlaying) music.play();
  return music;
}

// Mellemrum/Enter = handling, M = lyd, F9 / Shift+F10 = forældre-taster.
export function setupKeys(scene, { onAction, onParentUnlock, onParentReset }) {
  const kb = scene.input.keyboard;
  kb.on('keydown-SPACE', () => onAction && onAction());
  kb.on('keydown-ENTER', () => onAction && onAction());
  kb.on('keydown-M', () => {
    scene.sound.mute = !scene.sound.mute;
  });
  kb.on('keydown-F9', () => onParentUnlock && onParentUnlock());
  kb.on('keydown-F10', (e) => { if (e.shiftKey && onParentReset) onParentReset(); });
  kb.addCapture([
    Phaser.Input.Keyboard.KeyCodes.SPACE,
    Phaser.Input.Keyboard.KeyCodes.UP,
    Phaser.Input.Keyboard.KeyCodes.DOWN,
    Phaser.Input.Keyboard.KeyCodes.LEFT,
    Phaser.Input.Keyboard.KeyCodes.RIGHT,
  ]);
}

export function sparkle(scene, x, y, count, { radius = 24, depth = 2000, scrollFactor = 1 } = {}) {
  for (let i = 0; i < count; i++) {
    const s = scene.add.image(x, y, 'star').setDepth(depth).setScale(0.6).setScrollFactor(scrollFactor);
    const ang = (i / count) * Math.PI * 2;
    scene.tweens.add({
      targets: s,
      x: x + Math.cos(ang) * radius,
      y: y + Math.sin(ang) * radius * 0.75,
      alpha: 0,
      angle: 180,
      duration: 700,
      ease: 'Quad.Out',
      onComplete: () => s.destroy(),
    });
  }
}

// Fade ud og skift scene.
export function goTo(scene, key, data) {
  if (scene.leaving) return;
  scene.leaving = true;
  scene.cameras.main.fadeOut(350, 0, 0, 0);
  scene.cameras.main.once('camerafadeoutcomplete', () => scene.scene.start(key, data));
}

// Kamera, der følger figuren inden for kortet.
export function followCamera(scene, player, width, height) {
  const cam = scene.cameras.main;
  cam.setBounds(0, 0, width, height);
  cam.startFollow(player, true, 0.15, 0.15);
  cam.setRoundPixels(true);
}
