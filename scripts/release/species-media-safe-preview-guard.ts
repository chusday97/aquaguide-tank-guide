/**
 * T6 preview-only media quarantine. Never treats a provenance receipt as
 * a rights grant and never alters original source assets or production behavior.
 *
 * Usage for an isolated, protected *local* preview build:
 *   AQUA_MEDIA_SAFE_PREVIEW=1 VITE_AQUA_MEDIA_SAFE_PREVIEW=1 npm run build:web
 *
 * Publishing remains separately gated by T0/T6 Owner acceptance and SSO grant.
 */
import { existsSync, lstatSync, realpathSync, rmSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

export const unapprovedSpeciesAssetRoots = [
  'responsive/species',
  'species-image-overrides',
  'species-transparent',
  'species-display',
  'species-generated',
  'species-local',
  'species-white',
  // The existing Care image gate publishes no signed hand-drawn media today.
  // This opt-in, imageless Preview also withholds unsigned Care/QA photos.
  'responsive/care',
  'assets/qa',
  'care-guides-handdrawn',
] as const;

type MediaSafeEnvironment = {
  AQUA_MEDIA_SAFE_PREVIEW?: string;
  VITE_AQUA_MEDIA_SAFE_PREVIEW?: string;
  VERCEL_ENV?: string;
};

export const parseMediaSafePreview = (env: MediaSafeEnvironment): boolean => {
  const server = env.AQUA_MEDIA_SAFE_PREVIEW === '1';
  const client = env.VITE_AQUA_MEDIA_SAFE_PREVIEW === '1';

  if (server !== client) throw new Error('AQUA_MEDIA_PREVIEW_FLAGS_MUST_BOTH_BE_ONE');
  if (env.AQUA_MEDIA_SAFE_PREVIEW && env.AQUA_MEDIA_SAFE_PREVIEW !== '1') {
    throw new Error('AQUA_MEDIA_PREVIEW_FLAG_INVALID');
  }
  if (env.VITE_AQUA_MEDIA_SAFE_PREVIEW && env.VITE_AQUA_MEDIA_SAFE_PREVIEW !== '1') {
    throw new Error('AQUA_CLIENT_MEDIA_PREVIEW_FLAG_INVALID');
  }
  if (server && env.VERCEL_ENV && env.VERCEL_ENV !== 'preview') {
    throw new Error('AQUA_MEDIA_PREVIEW_CANNOT_DEPLOY_TO_PRODUCTION');
  }
  return server;
};

/**
 * Rewrite ONLY literal, local unsigned Care media URLs in the isolated Vite
 * Preview browser bundle. The project sources and approved image manifest
 * remain unchanged. Dynamic API URLs must be separately audited.
 *
 * Delimiters are explicitly captured to avoid rewriting arbitrary prose,
 * unrelated image paths, third-party URLs or JavaScript expressions.
 */
export type MediaPublicationMode = 'local-default' | 'imageless-preview' | 'species-only';

// Keep the legacy explicit imageless Preview unchanged. Hosted builds without
// those flags publish the existing species derivatives only; unsigned Care/QA
// assets remain quarantined. Local development retains its original behavior.
export const resolveMediaPublicationMode = (env: MediaSafeEnvironment): MediaPublicationMode => {
  if (parseMediaSafePreview(env)) return 'imageless-preview';
  return env.VERCEL_ENV === 'preview' || env.VERCEL_ENV === 'production'
    ? 'species-only' : 'local-default';
};

export const maskUnsignedPreviewMediaLiterals = (source: string): string =>
  source.replace(
    /(["'`])\/(?:care-guides-handdrawn|assets\/qa|responsive\/care)\/[^"'`\r\n]*?\.(?:png|jpe?g|webp|gif|avif)(?:\?[^"'`\r\n]*)?\1/gi,
    (_, quote: string) => quote + '/image-placeholder.svg' + quote,
  );

/** No-op except when both explicit safe Preview flags are present. */
export const speciesMediaSafePreviewSourceMask = (): Plugin => {
  let root = '';
  let enabled = false;
  return {
    name: 'aquaguide-imageless-preview-static-care-url-mask',
    apply: 'build',
    enforce: 'pre',
    configResolved(config: ResolvedConfig) {
      root = config.root.replace(/\\/g, '/');
      enabled = resolveMediaPublicationMode({ ...config.env, ...process.env }) !== 'local-default';
    },
    transform(source, inputId) {
      if (!enabled) return null;
      const id = inputId.split('?')[0].replace(/\\/g, '/');
      if (!id.startsWith(root + '/src/') || !/\.[cm]?[jt]sx?$/.test(id)) return null;
      const masked = maskUnsignedPreviewMediaLiterals(source);
      return masked === source ? null : { code: masked, map: null };
    },
  };
};

const inside = (base: string, target: string): boolean => {
  const rest = relative(base, target);
  return rest.length > 0 && rest !== '..' && !rest.startsWith('..' + sep) &&
    !isAbsolute(rest);
};

/** Remove only generated output media directories, preserving all input assets. */
export const quarantinePreviewSpeciesMedia = (projectRoot: string, outputRoot: string, mode: 'imageless-preview' | 'species-only' = 'imageless-preview'): {
  removedRoots: string[];
} => {
  const canonicalProjectRoot = realpathSync(projectRoot);
  if (!existsSync(outputRoot) || lstatSync(outputRoot).isSymbolicLink() ||
      !lstatSync(outputRoot).isDirectory()) {
    throw new Error('AQUA_MEDIA_PREVIEW_OUTPUT_MISSING_OR_SYMLINK');
  }
  const actualOutputRoot = realpathSync(outputRoot);
  if (!inside(canonicalProjectRoot, actualOutputRoot)) {
    throw new Error('AQUA_MEDIA_PREVIEW_OUTPUT_OUTSIDE_PROJECT');
  }
  const relativeOutput = relative(canonicalProjectRoot, actualOutputRoot);
  const sourceRoots = ['public', 'src', 'scripts', 'evals', '.ai', '.git', 'node_modules'];
  if (sourceRoots.some(part => relativeOutput === part || relativeOutput.startsWith(part + sep))) {
    throw new Error('AQUA_MEDIA_PREVIEW_OUTPUT_IS_SOURCE_DIRECTORY');
  }
  const removedRoots: string[] = [];
  const roots = unapprovedSpeciesAssetRoots.filter(root => mode !== 'species-only' || root !== 'responsive/species');
  for (const relativeRoot of roots) {
    const full = resolve(actualOutputRoot, relativeRoot);
    if (!inside(actualOutputRoot, full)) {
      throw new Error('AQUA_MEDIA_PREVIEW_UNSAFE_ROOT');
    }
    let meta;
    try {
      meta = lstatSync(full);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') continue;
      throw error;
    }
    // Fail rather than follow a symlink to a different tree.
    if (!meta.isDirectory() || meta.isSymbolicLink()) {
      throw new Error('AQUA_MEDIA_PREVIEW_EXPECTED_DIRECTORY:' + relativeRoot);
    }
    if (realpathSync(full) !== full) {
      throw new Error('AQUA_MEDIA_PREVIEW_SYMLINKED_DIRECTORY:' + relativeRoot);
    }
    rmSync(full, { recursive: true, force: false });
    removedRoots.push(relativeRoot);
  }
  for (const relativeRoot of roots) {
    try {
      lstatSync(join(actualOutputRoot, relativeRoot));
      throw new Error('AQUA_MEDIA_PREVIEW_UNQUARANTINED_ROOT:' + relativeRoot);
    } catch (error) {
      if (error instanceof Error && 'code' in error && error.code === 'ENOENT') continue;
      throw error;
    }
  }
  return { removedRoots };
};

export const speciesMediaSafePreviewGuard = (): Plugin => {
  let root = '';
  let outDir = '';
  let mode: MediaPublicationMode = 'local-default';
  return {
    name: 'aquaguide-species-media-imageless-preview-guard',
    apply: 'build',
    enforce: 'post',
    configResolved(config: ResolvedConfig) {
      root = config.root;
      outDir = resolve(root, config.build.outDir);
      mode = resolveMediaPublicationMode({ ...config.env, ...process.env });
    },
    closeBundle() {
      if (mode === 'local-default') return;
      const report = quarantinePreviewSpeciesMedia(root, outDir, mode);
      console.log('[Aqua media ' + mode + '] Quarantined ' +
        report.removedRoots.length + ' fish/Care asset roots; no media-rights grant implied.');
    },
  };
};
