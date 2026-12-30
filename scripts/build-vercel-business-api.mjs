import { mkdir, rm, stat } from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { build } from 'esbuild';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outfile = path.join(root, 'api/v1/_business-app.bundle.mjs');
const legacyOutfile = path.join(root, 'api/v1/business-app.bundle.mjs');
const includeLegacyQa = process.env.AQUA_QA_ENGINE === 'legacy';

const excludeLegacyQaPlugin = {
  name: 'exclude-legacy-qa-in-default-bundle',
  setup(esbuild) {
    if (includeLegacyQa) return;
    esbuild.onResolve(
      { filter: /(?:aquarium-qa-answer-service|aquarium-qa-reviewed-source-condition-local)$/ },
      (args) => ({ path: args.path, namespace: 'legacy-qa-stub' }),
    );
    esbuild.onLoad({ filter: /.*/, namespace: 'legacy-qa-stub' }, () => ({
      contents: `
        export const isAquaReviewedSourceApiLocal = () => false;
        export const answerAquariumReviewedSourceApiLocal = async () => {
          throw new Error('Legacy QA engine is excluded from this bundle. Rebuild with AQUA_QA_ENGINE=legacy.');
        };
        export const answerAquariumQuestion = async () => {
          throw new Error('Legacy QA engine is excluded from this bundle. Rebuild with AQUA_QA_ENGINE=legacy.');
        };
      `,
      loader: 'js',
    }));
  },
};

await mkdir(path.dirname(outfile), { recursive: true });
await rm(legacyOutfile, { force: true });
await rm(outfile, { force: true });
await build({
  entryPoints: [path.join(root, 'apps/api/src/business-app.ts')],
  outfile,
  bundle: true,
  platform: 'node',
  format: 'esm',
  target: 'node22',
  packages: 'external',
  sourcemap: false,
  legalComments: 'none',
  logLevel: 'info',
  plugins: [excludeLegacyQaPlugin],
});
const { size } = await stat(outfile);
console.log(`Vercel Business API bundle (${includeLegacyQa ? 'with legacy QA' : 'streaming backbone only'}): ${(size / 1024 / 1024).toFixed(2)} MB`);
