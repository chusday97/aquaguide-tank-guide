import assert from 'node:assert/strict';
import { createServer } from 'node:net';
import { readFileSync } from 'node:fs';
import { canBindLocalApiPort, chooseDevApiPort } from './aqua-dev-api-port.mjs';

// A real occupied loopback socket must not be mistaken for Aqua's own API.
const occupied = createServer();
await new Promise((resolve, reject) => {
  occupied.once('error', reject);
  occupied.listen(0, '127.0.0.1', resolve);
});
const occupiedPort = occupied.address().port;
try {
  assert.equal(await canBindLocalApiPort(occupiedPort), false);
  await assert.rejects(
    chooseDevApiPort({ explicitPort: String(occupiedPort) }),
    /AQUA_API_PORT_OCCUPIED/,
  );
  const checked = [];
  const selected = await chooseDevApiPort({
    candidatePorts: [occupiedPort, occupiedPort + 1],
    canBind: async port => {
      checked.push(port);
      return port !== occupiedPort;
    },
  });
  assert.deepEqual(selected, { port: occupiedPort + 1, fallback: true });
  assert.deepEqual(checked, [occupiedPort, occupiedPort + 1]);

  const explicit = await chooseDevApiPort({
    explicitPort: '18888',
    canBind: async port => port === 18888,
  });
  assert.deepEqual(explicit, { port: 18888, fallback: false });
  await assert.rejects(chooseDevApiPort({ explicitPort: '0' }), /AQUA_INVALID_API_PORT/);
  await assert.rejects(chooseDevApiPort({
    candidatePorts: [18888, 18889], canBind: async () => false,
  }), /AQUA_API_PORTS_OCCUPIED/);

  const entry = readFileSync(new URL('./dev-with-api.mjs', import.meta.url), 'utf8');
  const vite = readFileSync(new URL('../vite.config.ts', import.meta.url), 'utf8');
  assert.match(entry, /chooseDevApiPort\(\{ explicitPort: process\.env\.API_PORT \}\)/);
  assert.equal((entry.match(/env: sharedDevEnv/g) || []).length, 2,
    'Node API and Vite must receive the exact same chosen API_PORT');
  assert.match(vite, /const apiPort = process\.env\.API_PORT \|\| env\.API_PORT/);
  console.log('AQUA_DEV_API_PORT_COLLISION_TEST_PASS', JSON.stringify({
    occupiedPortRefused: true, fallbackSelected: true,
    explicitCollisionRejected: true, proxyAndApiSharePort: true,
  }));
} finally {
  await new Promise((resolve, reject) => occupied.close(error => error ? reject(error) : resolve()));
}
assert.equal(await canBindLocalApiPort(occupiedPort), true);
