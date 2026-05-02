import { assertOk, collectProductionTextFiles, finish, readText, relativeProject } from './shared_checks';

const banned = ['getPayments', 'payments.purchase', 'purchase(', 'catalog', 'paywall'];

for (const file of collectProductionTextFiles()) {
  const text = readText(file);
  for (const word of banned) {
    assertOk(!text.includes(word), `Forbidden purchase token "${word}" in ${relativeProject(file)}`);
  }
}

finish('check:no-purchases');
