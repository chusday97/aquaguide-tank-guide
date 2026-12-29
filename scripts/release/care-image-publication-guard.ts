/**
 * Production build quarantine for pending Aqua care images.
 *
 * Vite copies public/ unchanged, even when the React UI hides an image. This
 * plugin makes the actual deliverable fail closed: remove the hand-drawn
 * directory from the freshly built dist, re-add ONLY files with exact current
 * bytes and explicit independent visual and rights approval. Never touch the
 * source public directory, other public assets, database, or Git working tree.
 */
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, lstatSync, mkdirSync, readFileSync, rmSync } from 'node:fs';
import { isAbsolute, join, relative, resolve, sep } from 'node:path';
import type { Plugin, ResolvedConfig } from 'vite';

export type CareImageApproval = {
  path: string;
  reviewStatus: string;
  canRelease: boolean;
  sha256?: string | null;
  approvedBy?: string;
  reviewedAt?: string;
  licenseEvidence?: string;
};
type Manifest = { items: CareImageApproval[] };

const RELEASE_ROOT = 'care-guides-handdrawn';
const isInside = (base: string, item: string): boolean => {
  const r = relative(base, item);
  return r.length > 0 && r !== '..' && !r.startsWith('..' + sep) && !isAbsolute(r);
};

export const validateCareImageReleaseManifest = (
  publicDir: string,
  manifest: Manifest,
): Array<{ path: string; sha256: string; sourcePath: string }> => {
  if (!manifest || !Array.isArray(manifest.items)) {
    throw new Error('CARE_RELEASE_MANIFEST_MISSING_ITEMS');
  }
  const selected = new Set<string>();
  const result: Array<{ path: string; sha256: string; sourcePath: string }> = [];
  for (const item of manifest.items) {
    const requestsRelease = item.reviewStatus === 'approved' || item.canRelease === true;
    if (!requestsRelease) continue;
    const validPath = typeof item.path === 'string' &&
      /^\/care-guides-handdrawn\/[a-zA-Z0-9_./-]+\.(?:jpg|jpeg|png|webp)$/.test(item.path) &&
      !item.path.split('/').includes('..');
    if (!validPath || item.reviewStatus !== 'approved' || item.canRelease !== true ||
        !/^[a-f0-9]{64}$/.test(item.sha256 ?? '') ||
        typeof item.approvedBy !== 'string' || item.approvedBy.trim().length === 0 ||
        typeof item.reviewedAt !== 'string' || !Number.isFinite(Date.parse(item.reviewedAt)) ||
        typeof item.licenseEvidence !== 'string' || item.licenseEvidence.trim().length === 0) {
      throw new Error('CARE_RELEASE_APPROVAL_INVALID:' + item.path);
    }
    if (selected.has(item.path)) throw new Error('CARE_RELEASE_APPROVAL_DUPLICATE:' + item.path);
    selected.add(item.path);
    const asset = resolve(publicDir, '.' + item.path);
    if (!isInside(publicDir, asset) || !existsSync(asset) || !lstatSync(asset).isFile()) {
      throw new Error('CARE_RELEASE_APPROVED_ASSET_MISSING:' + item.path);
    }
    const foundSHA = createHash('sha256').update(readFileSync(asset)).digest('hex');
    if (foundSHA !== item.sha256) throw new Error('CARE_RELEASE_APPROVED_SHA_MISMATCH:' + item.path);
    result.push({ path: item.path, sha256: item.sha256, sourcePath: asset });
  }
  return result;
};

export const careImagePublicationGuard = (): Plugin => {
  let root = '';
  let output = '';
  let publicDir = '';
  return {
    name: 'aquaguide-care-image-release-guard',
    apply: 'build',
    enforce: 'post',
    configResolved(config: ResolvedConfig) {
      root = config.root;
      output = resolve(root, config.build.outDir);
      publicDir = config.publicDir;
      if (!isInside(root, output)) {
        throw new Error('CARE_RELEASE_UNSAFE_DIST_OUTSIDE_PROJECT');
      }
    },
    closeBundle() {
      const manifestPath = join(root, 'evals/visual-audit/CARE_IMAGE_APPROVAL_MANIFEST_2026-11-03.json');
      const hasManifest = existsSync(manifestPath);
      const approved = hasManifest
        ? validateCareImageReleaseManifest(
            publicDir,
            JSON.parse(readFileSync(manifestPath, 'utf8')) as Manifest,
          )
        : [];
      const quarantine = join(output, RELEASE_ROOT);
      if (existsSync(quarantine)) {
        if (!lstatSync(quarantine).isDirectory() || lstatSync(quarantine).isSymbolicLink()) {
          throw new Error('CARE_RELEASE_UNSAFE_OUTPUT_DIRECTORY');
        }
        rmSync(quarantine, { recursive: true, force: true });
      }
      for (const asset of approved) {
        const target = resolve(output, '.' + asset.path);
        if (!isInside(output, target)) throw new Error('CARE_RELEASE_OUTPUT_PATH_TRAVERSAL');
        mkdirSync(resolve(target, '..'), { recursive: true });
        copyFileSync(asset.sourcePath, target);
      }
      console.log(
        hasManifest
          ? '[Aqua care release gate] Published ' + approved.length +
            ' current-SHA signed images; all unsigned care images excluded from build artifact.'
          : '[Aqua care release gate] Formal manifest absent in checkout; published 0 images and excluded all unsigned care images from build artifact.',
      );
    },
  };
};
