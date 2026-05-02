import { basename } from 'node:path';
import { assertOk, finish, projectPath, relativeProject, walk } from './shared_checks';

const roots = [projectPath('public'), projectPath('dist')];
for (const root of roots) {
  for (const file of walk(root)) {
    const name = basename(file);
    assertOk(!/\s/.test(name), `Asset filename contains spaces: ${relativeProject(file)}`);
    assertOk(!/[А-Яа-яЁё]/.test(name), `Asset filename contains Cyrillic: ${relativeProject(file)}`);
  }
}

finish('check:asset-names');
