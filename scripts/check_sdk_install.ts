import { existsSync } from 'node:fs';
import { assertOk, finish, projectPath, readText, walk } from './shared_checks';

const html = readText(projectPath('index.html'));
const sdkTag = '<script src="/sdk.js"></script>';
const sdkIndex = html.indexOf(sdkTag);
const moduleIndex = html.indexOf('<script type="module" src="/src/main.ts"></script>');

assertOk(sdkIndex >= 0, 'SDK must be connected exactly as <script src="/sdk.js"></script>');
assertOk(moduleIndex >= 0, 'Main module script is missing from index.html');
assertOk(sdkIndex < moduleIndex, 'SDK script must be declared before the main module');
assertOk(!/sdk\.js["'][^>]*(async|defer)/i.test(html), 'SDK script must not be async or deferred');

const localSdkFiles = [
  projectPath('sdk.js'),
  ...walk(projectPath('public')).filter((file) => file.replaceAll('\\', '/').endsWith('/sdk.js')),
  ...walk(projectPath('src')).filter((file) => file.replaceAll('\\', '/').endsWith('/sdk.js')),
];

assertOk(!localSdkFiles.some((file) => existsSync(file)), 'sdk.js must not be downloaded into the project');
assertOk(readText(projectPath('vite.config.ts')).includes("base: './'"), "Vite base must be './'");

finish('check:sdk-install');
