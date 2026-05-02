import Phaser from 'phaser';

export class StarRating extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number, stars: number, size = 36) {
    super(scene, x, y);
    for (let index = 0; index < 3; index += 1) {
      const star = scene.add.image((index - 1) * (size + 8), 0, index < stars ? 'star_full' : 'star_empty');
      star.setDisplaySize(size, size);
      this.add(star);
    }
    scene.add.existing(this);
  }
}
