import { assertOk, collectProductionTextFiles, finish, readText, relativeProject } from './shared_checks';

const banned = ['express(', 'fastify(', 'createServer(', 'app.listen(', 'http.createServer', 'ws://', 'wss://'];

for (const file of collectProductionTextFiles()) {
  const text = readText(file);
  for (const word of banned) {
    assertOk(!text.includes(word), `Backend/server token "${word}" in ${relativeProject(file)}`);
  }
}

finish('check:no-backend');
