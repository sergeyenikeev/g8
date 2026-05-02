import { TARGET_VIEWPORTS } from '../data/balance';
import type { LayoutSafeArea } from '../types/game';

export class ResponsiveLayoutService {
  getSafeArea(width: number, height: number): LayoutSafeArea {
    const scale = Math.max(0.75, Math.min(width / 1280, height / 720, 1.35));
    const paddingX = Math.max(24, width * 0.045);
    const paddingY = Math.max(20, height * 0.05);

    return {
      x: paddingX,
      y: paddingY,
      width: width - paddingX * 2,
      height: height - paddingY * 2,
      scale,
      fontMain: Math.max(20, Math.round(24 * scale)),
      fontSecondary: Math.max(18, Math.round(20 * scale)),
      buttonHeight: Math.max(52, Math.round(56 * scale)),
    };
  }

  getButtonWidth(width: number): number {
    return Math.max(230, Math.min(360, width * 0.28));
  }

  getWorldZoom(width: number, height: number): number {
    return Math.max(0.72, Math.min(width / 1280, height / 720, 1.35));
  }

  getGridColumns(width: number): number {
    if (width >= 1900) {
      return 10;
    }

    if (width >= 1360) {
      return 8;
    }

    return 6;
  }

  validateTargets(): boolean {
    return TARGET_VIEWPORTS.every(([width, height]) => {
      const area = this.getSafeArea(width, height);
      return area.fontMain >= 20 && area.fontSecondary >= 18 && area.buttonHeight >= 48 && area.width > 0 && area.height > 0;
    });
  }
}

export const responsiveLayout = new ResponsiveLayoutService();
