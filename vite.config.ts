import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import {defineConfig, loadEnv} from 'vite';
import * as ts from 'typescript';
import { careImagePublicationGuard, validateCareImageReleaseManifest } from './scripts/release/care-image-publication-guard';

const readGitValue = (args: string[], fallback: string) => {
  try {
    return execFileSync('git', args, { encoding: 'utf8' }).trim() || fallback;
  } catch {
    return fallback;
  }
};

/**
 * Release-only boundary: the client needs reviewed facts and citation IDs,
 * not the original Reviewer working notes. Keep the field shape required by
 * existing contracts while removing all note values from browser modules.
 * This does not edit, approve, or reclassify the underlying source records.
 */
const browserReviewNoteProjection = () => ({
  name: 'aquaguide-browser-review-notes-projection',
  apply: 'build' as const,
  enforce: 'pre' as const,
  transform(source: string, rawId: string) {
    const id = rawId.split('?')[0].replace(/\\/g, '/');
    const isReviewerSource = id.includes('/src/data/catalogReviewBatches/') ||
      id.includes('/src/data/compatibilityAuthorityPatches/');
    if (!isReviewerSource || !id.endsWith('.ts')) return null;

    const ast = ts.createSourceFile(id, source, ts.ScriptTarget.Latest, true, ts.ScriptKind.TS);
    // TypeScript records parser diagnostics at runtime, but SourceFile's public
    // type does not expose them. Fail closed if a reviewer module is malformed.
    const parsed = ast as ts.SourceFile & { parseDiagnostics?: readonly ts.Diagnostic[] };
    if (parsed.parseDiagnostics?.length) throw new Error('AQUA_PUBLIC_REVIEWER_SOURCE_PARSE_FAILED');
    const spans: Array<{ start: number; end: number; replacement: string }> = [];
    const visit = (node: ts.Node) => {
      if (ts.isPropertyAssignment(node) &&
          (ts.isIdentifier(node.name) || ts.isStringLiteral(node.name)) &&
          node.name.text === 'conflictNotes') {
        spans.push({ start: node.initializer.getStart(ast), end: node.initializer.end, replacement: '[]' });
      } else if (ts.isShorthandPropertyAssignment(node) && node.name.text === 'conflictNotes') {
        spans.push({ start: node.getStart(ast), end: node.end, replacement: 'conflictNotes: []' });
      }
      ts.forEachChild(node, visit);
    };
    visit(ast);
    if (!spans.length) return null;

    let safe = source;
    for (const { start, end, replacement } of spans.sort((a, b) => b.start - a.start)) {
      safe = safe.slice(0, start) + replacement + safe.slice(end);
    }
    return { code: safe, map: null };
  },
});

export default defineConfig(({mode}) => {
  const env = loadEnv(mode, '.', '');
  const apiPort = process.env.API_PORT || env.API_PORT || '8787';
  // Validate rights and exact asset SHA at build time, never ship the
  // 81-row internal reviewer manifest (notes, draft diagnoses) to browsers.
  const careManifestPath = path.resolve(__dirname, 'evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json');
  const approvedCareImagePaths = existsSync(careManifestPath)
    ? validateCareImageReleaseManifest(
        path.resolve(__dirname, 'public'),
        JSON.parse(readFileSync(careManifestPath, 'utf8')),
      ).map(item => item.path)
    : [];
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
    plugins: [browserReviewNoteProjection(), react(), tailwindcss(), careImagePublicationGuard()],
    resolve: {
      alias: {
        '@': path.resolve(__dirname, '.'),
      },
    },
    build: {
      target: 'es2020',
      cssCodeSplit: true,
      chunkSizeWarningLimit: 900,
      rollupOptions: {
        output: {
          manualChunks(id) {
            if (!id.includes('node_modules')) return undefined;
            if (
              id.includes('/node_modules/react/')
              || id.includes('/node_modules/react-dom/')
              || id.includes('/node_modules/react-router/')
              || id.includes('/node_modules/react-router-dom/')
              || id.includes('/node_modules/scheduler/')
            ) {
              return 'vendor-react';
            }
            if (
              id.includes('/node_modules/three/')
              || id.includes('/node_modules/@react-three/')
              || id.includes('/node_modules/three-stdlib/')
            ) {
              return 'vendor-three';
            }
            if (id.includes('/node_modules/motion/') || id.includes('/node_modules/framer-motion/')) {
              return 'vendor-motion';
            }
            if (id.includes('/node_modules/@supabase/')) {
              return 'vendor-supabase';
            }
            if (id.includes('/node_modules/posthog-js/')) {
              return 'vendor-analytics';
            }
            if (id.includes('/node_modules/i18next/') || id.includes('/node_modules/react-i18next/')) {
              return 'vendor-i18n';
            }
            if (id.includes('/node_modules/lucide-react/')) {
              return 'vendor-icons';
            }
            if (
              id.includes('/node_modules/@base-ui/')
              || id.includes('/node_modules/date-fns/')
              || id.includes('/node_modules/zod/')
              || id.includes('/node_modules/clsx/')
              || id.includes('/node_modules/tailwind-merge/')
              || id.includes('/node_modules/class-variance-authority/')
            ) {
              return 'vendor-ui';
            }
            return undefined;
          },
        },
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: {
        ignored: ['**/.worktrees/**', '**/dist/**'],
      },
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
