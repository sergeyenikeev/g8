import Phaser from 'phaser';
import { fitTextToWidth } from './responsive_text';

export type ButtonOptions = {
  width: number;
  height: number;
  label: string;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  disabled?: boolean;
  hitPadding?: number;
  onClick: () => void;
};

const colors = {
  primary: { fill: 0x35c678, stroke: 0x116a3d, text: '#092414' },
  secondary: { fill: 0xffcf57, stroke: 0x9b6b12, text: '#3d2800' },
  danger: { fill: 0xf36f65, stroke: 0x8f2f2b, text: '#ffffff' },
  ghost: { fill: 0x244d72, stroke: 0x8ec8f2, text: '#ffffff' },
};

export class Button extends Phaser.GameObjects.Container {
  private readonly bg: Phaser.GameObjects.Rectangle;
  private readonly text: Phaser.GameObjects.Text;
  private disabled: boolean;

  constructor(scene: Phaser.Scene, x: number, y: number, options: ButtonOptions) {
    super(scene, x, y);
    this.disabled = Boolean(options.disabled);
    const palette = colors[options.variant ?? 'primary'];
    this.bg = scene.add
      .rectangle(0, 0, options.width, options.height, palette.fill, this.disabled ? 0.55 : 1)
      .setStrokeStyle(3, palette.stroke)
      .setOrigin(0.5);
    this.text = scene.add
      .text(0, 0, options.label, {
        fontFamily: 'Arial, sans-serif',
        fontSize: `${Math.max(20, Math.floor(options.height * 0.38))}px`,
        color: palette.text,
        fontStyle: '700',
        align: 'center',
      })
      .setOrigin(0.5);
    fitTextToWidth(this.text, options.width - 22, 18);

    this.add([this.bg, this.text]);
    this.setSize(options.width, options.height);
    const hitPadding = options.hitPadding ?? 14;
    this.setInteractive(
      new Phaser.Geom.Rectangle(
        -hitPadding,
        -hitPadding,
        options.width + hitPadding * 2,
        options.height + hitPadding * 2,
      ),
      Phaser.Geom.Rectangle.Contains,
    );
    if (this.input) {
      this.input.cursor = this.disabled ? 'default' : 'pointer';
    }

    this.on('pointerover', () => {
      if (!this.disabled) {
        this.bg.setScale(1.02);
      }
    });
    this.on('pointerout', () => this.bg.setScale(1));
    this.on('pointerdown', () => {
      if (!this.disabled) {
        this.bg.setScale(0.98);
      }
    });
    this.on('pointerup', () => {
      this.bg.setScale(1);
      if (!this.disabled) {
        options.onClick();
      }
    });
    this.on('pointerupoutside', () => this.bg.setScale(1));

    scene.add.existing(this);
  }

  setDisabled(value: boolean): this {
    this.disabled = value;
    this.bg.setAlpha(value ? 0.55 : 1);
    if (this.input) {
      this.input.cursor = value ? 'default' : 'pointer';
    }
    return this;
  }

  setLabel(value: string): this {
    this.text.setText(value);
    fitTextToWidth(this.text, this.bg.width - 22, 18);
    return this;
  }
}
