import { createServer } from 'node:net';

// Only probe localhost; never terminate an unrelated process that already owns
// Aqua's legacy 8787 development port. This is a dev-only bind check.
export const canBindLocalApiPort = async (port) => new Promise((resolve, reject) => {
  const server = createServer();
  server.once('error', error => {
    if (error?.code === 'EADDRINUSE' || error?.code === 'EACCES') resolve(false);
    else reject(error);
  });
  server.listen(port, '127.0.0.1', () => server.close(() => resolve(true)));
});

export const chooseDevApiPort = async ({
  explicitPort,
  candidatePorts = [8787, 8788, 8789, 8790],
  canBind = canBindLocalApiPort,
} = {}) => {
  const explicitlySet = explicitPort !== undefined && explicitPort !== null && String(explicitPort).trim() !== '';
  const ports = explicitlySet ? [Number(explicitPort)] : candidatePorts;
  for (const port of ports) {
    if (!Number.isInteger(port) || port < 1024 || port > 65535) {
      throw new Error('AQUA_INVALID_API_PORT: expected an unprivileged TCP port');
    }
    if (await canBind(port)) return { port, fallback: !explicitlySet && port !== candidatePorts[0] };
  }
  throw new Error(explicitlySet
    ? 'AQUA_API_PORT_OCCUPIED: requested API_PORT is already owned; choose another port'
    : 'AQUA_API_PORTS_OCCUPIED: no free port in 8787-8790; set API_PORT explicitly');
};
