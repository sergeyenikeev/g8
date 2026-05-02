import Phaser from 'phaser';

export class CoinCounter extends Phaser.GameObjects.Container {
  private readonly label: Phaser.GameObjects.Text;

  constructor(scene: Phaser.Scene, x: number, y: number, text: string) {
    super(scene, x, y);
    const bg = scene.add.rectangle(0, 0, 210, 52, 0x17324d, 0.88).setStrokeStyle(2, 0xffcf57);
    const icon = scene.add.image(-78, 0, 'coin').setDisplaySize(30, 30);
    this.label = scene.add
      .text(-48, 0, text, {
        fontFamily: 'Arial, sans-serif',
        fontSize: '22px',
        color: '#ffffff',
        fontStyle: '700',
      })
      .setOrigin(0, 0.5);
    this.add([bg, icon, this.label]);
    scene.add.existing(this);
  }

  setText(value: string): void {
    this.label.setText(value);
  }
}
