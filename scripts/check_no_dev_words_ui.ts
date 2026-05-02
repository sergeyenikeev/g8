import { assertOk, collectUserTextFiles, finish, readText, relativeProject } from './shared_checks';

const banned = ['тест', 'демо', 'бета', 'альфа', 'прототип', 'в разработке', 'скоро', 'черновик', 'временно', 'заглушка'];

for (const file of collectUserTextFiles()) {
  const text = readText(file).toLowerCase();
  for (const word of banned) {
    const escaped = word.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const pattern = new RegExp(`(^|[^а-яёa-z])${escaped}($|[^а-яёa-z])`, 'i');
    assertOk(!pattern.test(text), `Development word "${word}" in ${relativeProject(file)}`);
  }
}

finish('check:no-dev-words-ui');
