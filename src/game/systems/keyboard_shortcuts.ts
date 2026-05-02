import Phaser from 'phaser';

type ShortcutKey = 'SPACE' | 'ENTER' | 'ESC';

export function bindKeyboardShortcut(scene: Phaser.Scene, keys: ShortcutKey[], action: () => void): void {
  const keyboard = scene.input.keyboard;
  if (!keyboard) {
    return;
  }

  const handler = (event: KeyboardEvent) => {
    event.preventDefault();
    if (!event.repeat) {
      action();
    }
  };

  keys.forEach((key) => keyboard.on(`keydown-${key}`, handler));
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    keys.forEach((key) => keyboard.off(`keydown-${key}`, handler));
  });
}

export function bindConfirmShortcut(scene: Phaser.Scene, action: () => void): void {
  bindKeyboardShortcut(scene, ['SPACE', 'ENTER'], action);
}

export function bindBackShortcut(scene: Phaser.Scene, action: () => void): void {
  bindKeyboardShortcut(scene, ['ESC'], action);
}
