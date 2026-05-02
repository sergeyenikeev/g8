import { assertOk, finish } from './shared_checks';
import { LEVELS } from '../src/game/data/levels';
import { responsiveLayout } from '../src/game/systems/responsive_layout_service';
import { TARGET_VIEWPORTS } from '../src/game/data/balance';

assertOk(responsiveLayout.validateTargets(), 'Responsive layout target validation failed');

for (const [width, height] of TARGET_VIEWPORTS) {
  const safe = responsiveLayout.getSafeArea(width, height);
  assertOk(safe.width > width * 0.7, `Safe width too small at ${width}x${height}`);
  assertOk(safe.height > height * 0.7, `Safe height too small at ${width}x${height}`);
}

for (const level of LEVELS) {
  assertOk(level.finish.x + level.finish.width <= level.worldWidth, `Finish outside world in level ${level.id}`);
  assertOk(level.hookPoints.length >= 5, `Not enough hook points in level ${level.id}`);
  assertOk(level.coins.length >= 3, `Not enough coins in level ${level.id}`);
}

finish('check:layout');
