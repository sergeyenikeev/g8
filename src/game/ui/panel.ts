import Phaser from 'phaser';

export class Panel extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number, width: number, height: number, alpha = 0.92) {
    super(scene, x, y);
    const bg = scene.add
      .rectangle(0, 0, width, height, 0x1f4364, alpha)
      .setStrokeStyle(3, 0x8ec8f2)
      .setOrigin(0.5);
    this.add(bg);
    this.setSize(width, height);
    scene.add.existing(this);
  }
}
