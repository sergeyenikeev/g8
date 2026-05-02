import { describe, expect, it } from 'vitest';
import { responsiveLayout } from '../../src/game/systems/responsive_layout_service';

describe('ResponsiveLayoutService', () => {
  it('changes world zoom with viewport size', () => {
    const compact = responsiveLayout.getWorldZoom(960, 540);
    const standard = responsiveLayout.getWorldZoom(1280, 720);
    const wide = responsiveLayout.getWorldZoom(1920, 1080);

    expect(compact).toBeLessThan(standard);
    expect(standard).toBe(1);
    expect(wide).toBeGreaterThan(standard);
    expect(wide).toBeLessThanOrEqual(1.35);
  });
});
