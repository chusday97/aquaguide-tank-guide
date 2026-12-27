import { spawn } from 'node:child_process';
import { chooseDevApiPort } from './aqua-dev-api-port.mjs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __filename = fileURLToPath(import.meta.url);
const rootDir = path.resolve(path.dirname(__filename), '..');
const binDir = path.join(rootDir, 'node_modules', '.bin');
const viteBin = path.join(binDir, process.platform === 'win32' ? 'vite.cmd' : 'vite');
const tsxBin = path.join(binDir, process.platform === 'win32' ? 'tsx.cmd' : 'tsx');

const seoAdminRequested = process.env.START_SEO_ADMIN === 'true';
const seoAdminPort = process.env.SEO_ADMIN_PORT || process.env.VITE_SEO_ADMIN_PORT || '3010';

const detectExistingSeoAdmin = async () => {
  if (!seoAdminRequested) return false;
  try {
    const response = await fetch(`http://127.0.0.1:${seoAdminPort}/`, { signal: AbortSignal.timeout(800) });
    const html = await response.text();
    if (response.ok && html.includes('<title>AquaGuide Species SEO Admin</title>')) return true;
    throw new Error(`Port ${seoAdminPort} is already serving another application.`);
  } catch (cause) {
    if (cause instanceof Error && cause.message.includes('already serving another application')) throw cause;
    return false;
  }
};

const reuseSeoAdmin = await detectExistingSeoAdmin();
const selectedApi = await chooseDevApiPort({ explicitPort: process.env.API_PORT });
const sharedDevEnv = { ...process.env, API_PORT: String(selectedApi.port) };
if (selectedApi.fallback) {
  console.log(`AQUA_DEV_API_PORT_COLLISION: 8787 is occupied; Node API and Vite proxy will both use ${selectedApi.port}.`);
}
console.log(`AQUA_DEV_API_TARGET=http://127.0.0.1:${selectedApi.port}/api/v1/business-health`);
const children = [
  // Reload API routes and services when their imported files change, just like Vite reloads the web app.
  spawn(tsxBin, ['watch', 'apps/api/src/index.ts'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: sharedDevEnv,
  }),
  spawn(viteBin, [`--port=${process.env.WEB_PORT || '3000'}`, '--host=0.0.0.0', '--strictPort'], {
    cwd: rootDir,
    stdio: 'inherit',
    env: sharedDevEnv,
  }),
];

if (seoAdminRequested && !reuseSeoAdmin) {
  children.push(spawn(viteBin, [`--port=${seoAdminPort}`, '--host=0.0.0.0', '--strictPort'], {
    cwd: path.join(rootDir, 'apps/admin-content'),
    stdio: 'inherit',
    env: process.env,
  }));
} else if (reuseSeoAdmin) {
  console.log(`Reusing AquaGuide Species SEO Admin at http://127.0.0.1:${seoAdminPort}`);
}

const stopAll = () => {
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM');
  }
};

process.on('SIGINT', () => {
  stopAll();
  process.exit(0);
});

process.on('SIGTERM', () => {
  stopAll();
  process.exit(0);
});

for (const child of children) {
  child.on('exit', code => {
    if (code && code !== 0) {
      stopAll();
      process.exit(code);
    }
  });
}
