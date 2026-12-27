import { readdir, rm, stat, readFile, mkdir, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dist = path.join(root, 'dist');
const legacyRoots = [
  'species-transparent',
  'species-image-overrides',
  'species-display',
  'species-generated',
  'species-local',
  'species-white',
  'assets/qa',
];

const exists = async filePath => {
  try {
    await stat(filePath);
    return true;
  } catch {
    return false;
  }
};

const measure = async current => {
  const info = await stat(current);
  if (info.isFile()) return info.size;
  let total = 0;
  for (const name of await readdir(current)) total += await measure(path.join(current, name));
  return total;
};

if (!await exists(dist)) throw new Error('dist is missing; refusing to prune deployment assets');

let removedBytes = 0;
for (const rootName of legacyRoots) {
  const target = path.join(dist, rootName);
  if (!await exists(target)) continue;
  removedBytes += await measure(target);
  await rm(target, { recursive: true, force: true });
}

console.log(`Pruned legacy species source assets from deployment output: ${(removedBytes / 1024 / 1024).toFixed(1)} MB`);
// @fontsource-variable/geist@5.2.8 is distributed under SIL OFL-1.1.
// Ship the exact upstream copyright + license notice alongside the font files.
// A changed upstream notice requires a separate review, not silent reuse.
const geistLicense = await readFile(path.join(root, 'node_modules/@fontsource-variable/geist/LICENSE'));
const geistLicenseSHA256 = createHash('sha256').update(geistLicense).digest('hex');
if (geistLicenseSHA256 !== 'cc27b0f563500a9e0658866241d06d05ef20a9efbf8bac47fe0499a65ede5952' ||
    !geistLicense.toString('utf8').includes('SIL OPEN FONT LICENSE Version 1.1')) {
  throw new Error('GEIST_OFL_LICENSE_SOURCE_MISMATCH: exact upstream license must be reviewed');
}
const licenseDir = path.join(dist, 'licenses');
await mkdir(licenseDir, { recursive: true });
await writeFile(path.join(licenseDir, 'geist-OFL-1.1.txt'), geistLicense);
console.log('Bundled exact Geist SIL OFL-1.1 copyright and license notice');
