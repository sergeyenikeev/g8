import { existsSync } from 'node:fs';
import { assertOk, finish, projectPath, readText, relativeProject, walk } from './shared_checks';

assertOk(existsSync(projectPath('docs', 'asset_rights.md')), 'docs/asset_rights.md is missing');

const assetFiles = walk(projectPath('public', 'assets')).filter((file) => file.endsWith('.svg'));
assertOk(assetFiles.length > 0, 'Generated image assets are missing');

for (const file of assetFiles) {
  const text = readText(file).replaceAll('http://www.w3.org/2000/svg', '');
  assertOk(!/https?:\/\//i.test(text), `External URL in asset: ${relativeProject(file)}`);
  assertOk(!/(Yandex|Яндекс)/.test(text), `Platform brand in asset: ${relativeProject(file)}`);
}

finish('check:asset-rights');
