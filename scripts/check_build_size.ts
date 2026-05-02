import { assertOk, finish, projectPath, totalSize } from './shared_checks';

const maxBytes = 100 * 1024 * 1024;
const size = totalSize(projectPath('dist'));
assertOk(size > 0, 'dist is empty');
assertOk(size < maxBytes, `Build is too large: ${size} bytes`);

finish('check:build-size');
