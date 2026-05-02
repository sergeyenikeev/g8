import Phaser from 'phaser';

export type HookInputState = {
  holding: boolean;
  justReleased: boolean;
};

export class InputSystem {
  private holdingPointer = false;
  private holdingKeyboard = false;
  private released = false;

  bind(scene: Phaser.Scene): void {
    scene.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (pointer.leftButtonDown()) {
        this.holdingPointer = true;
      }
    });
    scene.input.on('pointerup', () => {
      if (this.holdingPointer) {
        this.released = true;
      }
      this.holdingPointer = false;
    });

    const space = scene.input.keyboard?.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    space?.on('down', () => {
      this.holdingKeyboard = true;
    });
    space?.on('up', () => {
      if (this.holdingKeyboard) {
        this.released = true;
      }
      this.holdingKeyboard = false;
    });
  }

  read(): HookInputState {
    const state = {
      holding: this.holdingPointer || this.holdingKeyboard,
      justReleased: this.released,
    };
    this.released = false;
    return state;
  }

  reset(): void {
    this.holdingPointer = false;
    this.holdingKeyboard = false;
    this.released = false;
  }
}
