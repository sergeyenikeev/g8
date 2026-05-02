import Phaser from 'phaser';
import { Button } from './button';
import { addText } from './responsive_text';

export type ModalOptions = {
  title: string;
  body: string;
  confirm: string;
  cancel: string;
  onConfirm: () => void;
  onCancel: () => void;
};

export class Modal extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, options: ModalOptions) {
    super(scene, scene.scale.width / 2, scene.scale.height / 2);
    const overlay = scene.add.rectangle(0, 0, scene.scale.width, scene.scale.height, 0x06131f, 0.72);
    const panel = scene.add.rectangle(0, 0, 620, 330, 0x1f4364, 0.98).setStrokeStyle(3, 0x8ec8f2);
    const title = addText(scene, 0, -105, options.title, { fontSize: '30px', fontStyle: '700' });
    const body = addText(scene, 0, -38, options.body, { fontSize: '22px', wordWrap: { width: 520 } });
    const confirm = new Button(scene, -145, 102, {
      width: 240,
      height: 56,
      label: options.confirm,
      variant: 'danger',
      onClick: options.onConfirm,
    });
    const cancel = new Button(scene, 145, 102, {
      width: 240,
      height: 56,
      label: options.cancel,
      variant: 'ghost',
      onClick: options.onCancel,
    });

    this.add([overlay, panel, title, body, confirm, cancel]);
    scene.add.existing(this);
  }
}
