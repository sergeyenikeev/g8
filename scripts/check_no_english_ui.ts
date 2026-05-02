import { assertOk, collectUserTextFiles, extractStringLiterals, finish, readText, relativeProject, walk, projectPath } from './shared_checks';

const banned = [
  'Play',
  'Start',
  'Continue',
  'Resume',
  'Retry',
  'Restart',
  'Next',
  'Level',
  'Shop',
  'Skin',
  'Settings',
  'Pause',
  'Loading',
  'Error',
  'Reward',
  'Ads',
  'Ad',
  'Free',
  'Buy',
  'Back',
  'Exit',
  'Menu',
  'Score',
  'Best',
  'New',
  'Record',
  'Debug',
  'Test',
  'Demo',
  'Beta',
  'Alpha',
  'Prototype',
  'Coming soon',
  'Work in progress',
];

const files = [
  ...collectUserTextFiles(),
  ...walk(projectPath('src', 'game', 'scenes')).filter((file) => file.endsWith('.ts')),
  ...walk(projectPath('src', 'game', 'ui')).filter((file) => file.endsWith('.ts')),
];

for (const file of files) {
  const text = file.endsWith('.ts')
    ? extractStringLiterals(readText(file))
        .filter((literal) => !/[._/:-]/.test(literal))
        .filter((literal) => !/^[a-z0-9]+$/.test(literal))
        .join('\n')
    : readText(file);
  for (const word of banned) {
    const regex = new RegExp(`(^|[^A-Za-z])${word.replaceAll(' ', '\\s+')}(?=$|[^A-Za-z])`, 'i');
    assertOk(!regex.test(text), `English UI word "${word}" in ${relativeProject(file)}`);
  }
}

finish('check:no-english-ui');
