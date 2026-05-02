import { existsSync } from 'node:fs';
import { assertOk, finish, projectPath, readText } from './shared_checks';

const indexPath = projectPath('dist', 'index.html');
assertOk(existsSync(indexPath), 'dist/index.html is missing');
const html = readText(indexPath);
assertOk(html.includes('src="/sdk.js"'), 'SDK must be connected as /sdk.js');
assertOk(!html.includes('"/assets/') && !html.includes("'/assets/"), 'Game asset paths must not be absolute /assets/');
assertOk(html.includes('./assets/'), 'Built JS/CSS assets must use ./assets/');

finish('check:dist-paths');
