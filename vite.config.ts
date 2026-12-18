import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import {defineConfig, loadEnv} from 'vite';
import * as ts from 'typescript';
import { careImagePublicationGuard, validateCareImageReleaseManifest } from './scripts/release/care-image-publication-guard';
import { speciesMediaSafePreviewGuard, speciesMediaSafePreviewSourceMask } from './scripts/release/species-media-safe-preview-guard';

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

/**
 * Start the exact anonymous public bootstrap GETs while HTML is parsed.
 * The original authority barrier still selects/validates the responses.
 * Restrict to the atlas on same-origin API deployments; DEV/admin and custom
 * API origins retain their ordinary request path.
 */
const atlasStartupModulePreload = (explicitApiBase: string): import('vite').Plugin => ({
  name: 'aquaguide-atlas-startup-module-preload',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, context) {
      if (!context.bundle) return;
      const chunks = Object.values(context.bundle).filter(
        (entry): entry is import('rollup').OutputChunk => entry.type === 'chunk',
      );
      const files = ['App', 'Encyclopedia'].map(name => chunks.find(chunk =>
        chunk.name === name || chunk.fileName.startsWith(`assets/${name}-`),
      )?.fileName);
      if (files.some(file => !file)) throw new Error('Atlas startup preload: expected App and Encyclopedia chunks');
      const hrefs = JSON.stringify(files.map(file => '/' + file));
      const startupScript = `if (location.pathname === '/encyclopedia' || location.pathname === '/encyclopedia/') {
          const configuredApi = ${JSON.stringify(explicitApiBase).replace(/</g, '\\u003c')};
          const apiBase = configuredApi || (location.hostname === 'aquaguide.chusday.dpdns.org' ? 'https://aqua-tank-guide.vercel.app' : '');
          if (!apiBase || new URL(apiBase, location.href).origin === location.origin && new URL(apiBase, location.href).pathname === '/') {
            let locale;
            try { locale = localStorage.getItem('aquaguide_locale'); } catch {}
            if (locale !== 'zh-CN' && locale !== 'en') locale = navigator.language.toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
            const reads = window.__aquaStartupReads = Object.create(null);
            const paths = ['/runtime-authority.json', '/api/v1/content-bootstrap?locale=' + locale + '&view=runtime', '/api/v1/compatibility-bootstrap'];
            if (locale === 'en') paths.push('/api/v1/content-bootstrap?locale=zh-CN&view=runtime');
            for (const path of paths) {
              const url = new URL(path, location.href).href;
              const controller = new AbortController();
              const timer = setTimeout(() => controller.abort(), 45000);
              reads[url] = { expiresAt: Date.now() + 60000, response: fetch(url, {
                headers: { Accept: 'application/json' }, signal: controller.signal,
                credentials: 'same-origin',
              }).then(async r => {
                if (!r.ok || !r.headers.get('content-type')?.includes('application/json')) return null;
                const text = await r.text();
                const value = JSON.parse(text);
                if (path !== '/runtime-authority.json' && (!value || !('data' in value))) return null;
                return new Response(text, { status: r.status, headers: { 'Content-Type': 'application/json' } });
              }).catch(() => null).finally(() => clearTimeout(timer)) };
            }
          }
          for (const href of ${hrefs}) {
            const link = document.createElement('link');
            link.rel = 'modulepreload';
            link.href = href;
            link.crossOrigin = 'anonymous';
            link.setAttribute('fetchpriority', 'low');
            document.head.appendChild(link);
          }
        }`;
      // Keep the UTF-8 declaration first, and run before the entry module.
      const charset = /<meta charset="UTF-8"\s*\/?>/i;
      if (!charset.test(html)) throw new Error('Atlas startup: expected UTF-8 meta tag');
      return html.replace(charset, tag => tag + '\n    <script>' + startupScript + '</script>');
    },
  },
});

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
    plugins: [browserReviewNoteProjection(), atlasStartupModulePreload((env.VITE_API_BASE_URL || '').trim()), speciesMediaSafePreviewSourceMask(), react(), tailwindcss(), careImagePublicationGuard(), speciesMediaSafePreviewGuard()],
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
