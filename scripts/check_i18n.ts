import { assertOk, extractStringLiterals, finish, projectPath, readText, relativeProject, walk } from './shared_checks';
import { ru } from '../src/game/data/i18n/ru';

for (const [key, value] of Object.entries(ru)) {
  assertOk(value.trim().length > 0, `Empty i18n value: ${key}`);
}

const sourceFiles = [
  ...walk(projectPath('src', 'game', 'data')).filter((file) => !file.replaceAll('\\', '/').includes('/i18n/')),
  ...walk(projectPath('src', 'game', 'scenes')),
  ...walk(projectPath('src', 'game', 'systems')),
  ...walk(projectPath('src', 'game', 'ui')),
].filter((file) => file.endsWith('.ts'));

for (const file of sourceFiles) {
  const literals = extractStringLiterals(readText(file));
  const visibleRussian = literals.filter((literal) => /[А-Яа-яЁё]/.test(literal));
  assertOk(visibleRussian.length === 0, `Direct Russian UI string outside i18n in ${relativeProject(file)}: ${visibleRussian.join(', ')}`);
}

finish('check:i18n');
