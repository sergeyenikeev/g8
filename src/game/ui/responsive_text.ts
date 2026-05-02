import Phaser from 'phaser';
import { responsiveLayout } from '../systems/responsive_layout_service';

export function addText(
  scene: Phaser.Scene,
  x: number,
  y: number,
  text: string,
  options: Partial<Phaser.Types.GameObjects.Text.TextStyle> = {},
): Phaser.GameObjects.Text {
  const area = responsiveLayout.getSafeArea(scene.scale.width, scene.scale.height);
  return scene.add
    .text(x, y, text, {
      fontFamily: 'Arial, sans-serif',
      fontSize: `${area.fontMain}px`,
      color: '#f8fbff',
      align: 'center',
      wordWrap: { width: Math.max(240, scene.scale.width * 0.78) },
      ...options,
    })
    .setOrigin(0.5);
}

export function fitTextToWidth(text: Phaser.GameObjects.Text, maxWidth: number, minSize = 18): void {
  const current = Number.parseInt(String(text.style.fontSize), 10);
  let size = Number.isFinite(current) ? current : 24;
  while (text.width > maxWidth && size > minSize) {
    size -= 1;
    text.setFontSize(size);
  }
}
