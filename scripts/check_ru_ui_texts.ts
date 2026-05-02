import { existsSync } from 'node:fs';
import { assertOk, collectUserTextFiles, finish, readText, relativeProject } from './shared_checks';

const files = collectUserTextFiles();
assertOk(files.length > 0, 'No user text files found');

for (const file of files) {
  assertOk(existsSync(file), `Missing file: ${relativeProject(file)}`);
  const text = readText(file);
  assertOk(/[А-Яа-яЁё]/.test(text), `No Russian text in ${relativeProject(file)}`);
}

finish('check:ru');
