#!/usr/bin/env node
/**
 * Read-only Aqua worktree provenance audit.
 *
 * Does not reset/clean/stage/commit, update tracked generated JSON, move user
 * image candidates, or write inside the repository. Deterministic generators
 * are run only against disposable copies under os.tmpdir().
 *
 * Run: node scripts/audit-worktree-generated-provenance.mjs [--verify]
 */
import { createHash } from 'node:crypto';
import { execFileSync, spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdtempSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, utimesSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
const absolute = name => join(root, name);
const status = git('status', '--porcelain=v1', '--untracked-files=all')
  .split('\n').filter(Boolean);
const statusCodes = {};
const byTopDirectory = {};
for (const entry of status) {
  const kind = entry.slice(0, 2);
  const path = entry.slice(3);
  const part = path.split('/')[0];
  statusCodes[kind] = (statusCodes[kind] ?? 0) + 1;
  byTopDirectory[part] = (byTopDirectory[part] ?? 0) + 1;
}

const catalogFile = 'apps/admin-content/src/catalog.generated.json';
const groupsFile = 'apps/admin-content/src/species-groups.generated.json';
const tmp = mkdtempSync(join(tmpdir(), 'aqua-generated-provenance-'));
const generated = {};
let noOpGeneratorsPreserveMtime = false;try {
  const copy = (source, target) => {
    mkdirSync(dirname(join(tmp, target)), { recursive: true });
    copyFileSync(absolute(source), join(tmp, target));
  };
  copy('src/data/fishData.ts', 'src/data/fishData.ts');
  mkdirSync(join(tmp, 'apps/admin-content/src'), { recursive: true });  for (const name of ['generate-catalog.mjs', 'generate-species-groups.mjs']) {
    copy('apps/admin-content/scripts/' + name, 'apps/admin-content/scripts/' + name);
    const run = spawnSync(process.execPath, [join(tmp, 'apps/admin-content/scripts', name)], {
      cwd: tmp,
      encoding: 'utf8',
      timeout: 30000,
    });
    if (run.error || run.status !== 0) {
      throw new Error(name + ' isolated generation failed: ' + String(run.error?.code || run.stderr || run.status).slice(0, 250));
    }
  }
  // A repeated generation with unchanged source must not rewrite output.
  // The deliberately old timestamp makes even a redundant write detectable.
  const outputNames = [catalogFile, groupsFile];
  const epoch = new Date('2001-01-01T00:00:00.000Z');
  const firstHashes = Object.fromEntries(outputNames.map(name => [name, sha(readFileSync(join(tmp, name)))]));
  for (const name of outputNames) utimesSync(join(tmp, name), epoch, epoch);
  for (const name of ['generate-catalog.mjs', 'generate-species-groups.mjs']) {
    const again = spawnSync(process.execPath, [join(tmp, 'apps/admin-content/scripts', name)], {
      cwd: tmp, encoding: 'utf8', timeout: 30000,
    });
    if (again.error || again.status !== 0) throw new Error(name + ' second isolated generation failed');
  }
  noOpGeneratorsPreserveMtime = outputNames.every(name =>
    statSync(join(tmp, name)).mtimeMs === epoch.getTime()
    && sha(readFileSync(join(tmp, name))) === firstHashes[name],
  );
  for (const name of [catalogFile, groupsFile]) {    const working = readFileSync(absolute(name));
    const recreated = readFileSync(join(tmp, name));
    generated[name] = {
      matchesCurrentSource: working.equals(recreated),
      workingSha256: sha(working),
      reproducibleSha256: sha(recreated),
      bytes: working.length,
      rows: Array.isArray(JSON.parse(working.toString()))
        ? JSON.parse(working.toString()).length
        : JSON.parse(working.toString()).groups?.length ?? null,      generator: name === catalogFile
        ? 'apps/admin-content/scripts/generate-catalog.mjs (input: src/data/fishData.ts)'
        : 'apps/admin-content/scripts/generate-species-groups.mjs (input: apps/admin-content/src/catalog.generated.json)',
    };
  }
} finally {
  // Only remove the disposable folder created by this script.
  rmSync(tmp, { recursive: true, force: true });
}

const imageRoot = absolute('public/care-guides-handdrawn');
const candidates = [];
for (const folder of ['rebuild-candidates', 'covers/rebuild-candidates']) {
  const dir = join(imageRoot, folder);
  if (!existsSync(dir)) continue;
  for (const name of readdirSync(dir).sort()) {
    const candidate = join(dir, name);
    if (!statSync(candidate).isFile() || !name.endsWith('__candidate_v2.jpg')) continue;
    const original = join(dirname(dir), name.replace('__candidate_v2.jpg', '.jpg'));
    const bytes = readFileSync(candidate);
    candidates.push({
      candidate: relative(root, candidate).replaceAll('\\', '/'),
      original: relative(root, original).replaceAll('\\', '/'),
      bytes: bytes.length,
      originalExists: existsSync(original),
      identicalToOriginal: existsSync(original) && bytes.equals(readFileSync(original)),
      sha256: sha(bytes),
    });
  }
}
const exactCopies = candidates.filter(item => item.identicalToOriginal);
const changed = candidates.filter(item => item.originalExists && !item.identicalToOriginal);
const missing = candidates.filter(item => !item.originalExists);

const registeredWorktrees = [];
const blocks = git('worktree', 'list', '--porcelain').trim().split(/\n\n+/);
for (const block of blocks) {
  const path = block.split('\n').find(line => line.startsWith('worktree '))?.slice(9);
  if (!path) continue;
  const isPrunable = block.split('\n').some(line => line.startsWith('prunable '));
  registeredWorktrees.push({
    path,
    pathExists: existsSync(path),
    gitPointerExists: existsSync(join(path, '.git')),
    hasUserFiles: existsSync(path) && readdirSync(path).some(x => x !== '.git'),
    prunableMetadata: isPrunable,
    recommendation: isPrunable ? 'HOLD: inspect and preserve existing directory before any git worktree prune' : 'No automatic action',
  });
}

const report = {
  schemaVersion: 1,
  mode: 'read_only',
  branch: git('branch', '--show-current').trim(),
  head: git('rev-parse', 'HEAD').trim(),
  worktree: { pathCount: status.length, statusCodes, byTopDirectory },
  adminGenerated: generated,
  imageCandidates: {
    total: candidates.length,
    identicalToPublished: exactCopies.length,
    identicalBytes: exactCopies.reduce((sum, item) => sum + item.bytes, 0),
    differentFromPublished: changed.length,
    missingOriginal: missing.length,
    changedPaths: changed.map(item => item.candidate),
    missingOriginalPaths: missing.map(item => item.candidate),
    note: 'Exact copies are not new visual repairs. Retain in place while image QA/Antigravity manifests reference their paths.',
  },
  registeredWorktrees,
  safeToDelete: [],
  acceptance: {
    generatorsReproduceWorkingFiles: Object.values(generated).every(item => item.matchesCurrentSource),
    noOpGeneratorsPreserveMtime,
    candidatePathsAccountedFor: exactCopies.length + changed.length + missing.length === candidates.length,
    generatorsRunOutsideRepository: true,
  },
};
console.log(JSON.stringify(report, null, 2));
if (process.argv.includes('--verify') && (!report.acceptance.generatorsReproduceWorkingFiles || !report.acceptance.noOpGeneratorsPreserveMtime)) {
  process.exitCode = 1;
}