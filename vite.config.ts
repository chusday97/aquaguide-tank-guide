import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {defineConfig, loadEnv} from 'vite';
import { careImagePublicationGuard, validateCareImageReleaseManifest } from './scripts/release/care-image-publication-guard';

const readGitValue = (args: string[], fallback: string) => {
  try {
    return execFileSync('git', args, { encoding: 'utf8' }).trim() || fallback;
  } catch {
    return fallback;
  }
};

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const apiPort = process.env.API_PORT || env.API_PORT || '8787';
  // Validate rights and exact asset SHA at build time, never ship the
  // 81-row internal reviewer manifest (notes, draft diagnoses) to browsers.
  const careManifestPath = path.resolve(__dirname, 'evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json');
  const formalCareReview = JSON.parse(readFileSync(careManifestPath, 'utf8'));
  const approvedCareImagePaths = validateCareImageReleaseManifest(
    path.resolve(__dirname, 'public'), formalCareReview,
  ).map(item => item.path);
  const previewMetadata = {
    branch: env.VITE_PREVIEW_BRANCH || readGitValue(['branch', '--show-current'], 'unknown-branch'),
    sha: env.VITE_GIT_SHA || readGitValue(['rev-parse', 'HEAD'], 'unknown-sha'),
    seed: env.VITE_PREVIEW_SEED || 'interactive-preview',
    builtAt: env.VITE_BUILD_TIME || new Date().toISOString(),
  };
  return {
    define: {
      __AQUAGUIDE_PREVIEW_METADATA__: JSON.stringify(previewMetadata),
      __AQUAGUIDE_APPROVED_CARE_IMAGE_PATHS__: JSON.stringify(approvedCareImagePaths),
    },
    plugins: [react(), tailwindcss(), careImagePublicationGuard()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      proxy: {
        '/api': {
          target: `http://localhost:${apiPort}`,
          changeOrigin: true,
        },
      },
    },
    preview: {
      proxy: {
        '/api': {
          target: `http://localhost:${apiPort}`,
          changeOrigin: true,
        },
      },
    },
  };
});
