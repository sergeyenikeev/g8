import { createWriteStream, existsSync, mkdirSync } from 'node:fs';
import { join, relative } from 'node:path';
import { execSync } from 'node:child_process';
import archiver from 'archiver';
import { assertOk, projectPath, walk } from './shared_checks';

function run(command: string): void {
  execSync(command, { stdio: 'inherit' });
}

async function zipDist(): Promise<string> {
  const dist = projectPath('dist');
  const releaseDir = projectPath('release');
  mkdirSync(releaseDir, { recursive: true });
  const zipPath = join(releaseDir, 'kruk-courier-yandex.zip');
  const output = createWriteStream(zipPath);
  const archive = archiver('zip', { zlib: { level: 9 } });
  archive.pipe(output);

  for (const file of walk(dist)) {
    archive.file(file, { name: relative(dist, file).replaceAll('\\', '/') });
  }

  await archive.finalize();
  await new Promise<void>((resolve, reject) => {
    output.on('close', resolve);
    output.on('error', reject);
  });

  return zipPath;
}

run('npm run generate:assets');
run('npm run generate:audio');
run('npm run build');
run('npm run check:dist-paths');
run('npm run check:asset-names');
run('npm run check:build-size');

const zipPath = await zipDist();
assertOk(existsSync(zipPath), 'ZIP was not created');
console.log(`ZIP: ${zipPath}`);
