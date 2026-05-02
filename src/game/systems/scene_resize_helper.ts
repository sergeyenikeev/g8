import Phaser from 'phaser';

export function restartSceneOnResize<T>(scene: Phaser.Scene, getData: () => T, delayMs = 80): void {
  let timer: number | undefined;
  const onResize = () => {
    window.clearTimeout(timer);
    timer = window.setTimeout(() => {
      if (scene.scene.isActive()) {
        scene.scene.restart(getData());
      }
    }, delayMs);
  };

  scene.scale.on(Phaser.Scale.Events.RESIZE, onResize);
  scene.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
    window.clearTimeout(timer);
    scene.scale.off(Phaser.Scale.Events.RESIZE, onResize);
  });
}
