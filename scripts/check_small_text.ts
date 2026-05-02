import { assertOk, finish, projectPath, readText, walk } from './shared_checks';
import { responsiveLayout } from '../src/game/systems/responsive_layout_service';
import { TARGET_VIEWPORTS } from '../src/game/data/balance';

for (const [width, height] of TARGET_VIEWPORTS) {
  const safe = responsiveLayout.getSafeArea(width, height);
  assertOk(safe.fontMain >= 20, `Main font too small at ${width}x${height}`);
  assertOk(safe.fontSecondary >= 18, `Secondary font too small at ${width}x${height}`);
  assertOk(safe.buttonHeight >= 48, `Button too small at ${width}x${height}`);
}

for (const file of walk(projectPath('src', 'game')).filter((item) => item.endsWith('.ts'))) {
  const text = readText(file);
  const matches = [...text.matchAll(/fontSize:\s*['"`](\d+)px['"`]/g)];
  for (const match of matches) {
    assertOk(Number(match[1]) >= 18, `Font below 18px in ${file}`);
  }
}

finish('check:small-text');
