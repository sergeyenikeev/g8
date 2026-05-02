import { assertOk, collectUserTextFiles, finish, readText, relativeProject } from './shared_checks';

const banned = ['Яндекс', 'Yandex', 'Яндекс Игры', 'Yandex Games'];

for (const file of collectUserTextFiles()) {
  const text = readText(file);
  for (const word of banned) {
    assertOk(!text.includes(word), `Platform brand in user text: ${relativeProject(file)}`);
  }
}

finish('check:no-yandex-brand-in-user-texts');
