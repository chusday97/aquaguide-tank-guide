// Local readiness only. Strict registration and release approval remain separate.
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, lstatSync, readFileSync, readlinkSync, realpathSync } from 'node:fs';
import { resolve } from 'node:path';

export function isProtectedDevelopmentPath(name) {
  return /^(?:AGENTS\.md|RULES\.md|CONSTRAINTS\.yaml|FROZEN\.yaml|vercel\.json|netlify\.toml|supabase\/config\.toml|\.env(?:\.|$)|\.github\/|\.codex\/|\.ai\/(?:LOCAL_DEVELOPMENT_POLICY\.md|BOOTSTRAP\.md|WORK_PROTOCOL\.md|CROSS_SESSION_START\.md|ACTIVE_STAGE_CONTRACT\.md|ACTIVE_MILESTONE\.json|OPERATING_RULES_V1\.json)|scripts\/(?:local-development-authority\.mjs|aqua-authority-preflight\.mjs|check_project_authority\.mjs|check_ai_project_protocol_v1\.mjs|check_iceglide_scope_policy\.mjs|fsnow_direct_write\.py))/.test(name);
}
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (root, ...args) => execFileSync('git', args, {
  cwd: root, env: { ...process.env, GIT_OPTIONAL_LOCKS: '0' }, maxBuffer: 32 * 1024 * 1024,
});
const value = (root, ...args) => git(root, ...args).toString('utf8').trim();
const common = root => realpathSync(resolve(root, value(root, 'rev-parse', '--git-common-dir')));

export function checkLocalDevelopment({ root, canonicalRoot, baselineHead, expectedFiles }) {
  root = realpathSync(root);
  canonicalRoot = realpathSync(canonicalRoot);
  const issues = [];
  if (realpathSync(value(root, 'rev-parse', '--show-toplevel')) !== root)
    issues.push('LOCAL_CHECK_REQUIRES_WORKTREE_ROOT');
  if (common(root) !== common(canonicalRoot)) issues.push('UNRELATED_GIT_REPOSITORY');
  const registered = git(canonicalRoot, 'worktree', 'list', '--porcelain', '-z')
    .toString('utf8').split('\0').filter(s => s.startsWith('worktree '))
    .map(s => resolve(s.slice(9))); 
  if (root !== canonicalRoot && !registered.includes(root)) issues.push('UNREGISTERED_WORKTREE');
  const branch = value(root, 'branch', '--show-current');
  if (!branch) issues.push('DETACHED_HEAD_REQUIRES_TASK_BRANCH');
  // Reject a forged/missing baseline commit before using it as a reference.
  value(canonicalRoot, 'rev-parse', '--verify', baselineHead + '^{commit}');
  const tracked = git(canonicalRoot, 'ls-tree', '-r', '--name-only', '-z', baselineHead)
    .toString('utf8').split('\0').filter(Boolean);
  const rows = git(root, 'status', '--porcelain=v1', '-z', '--untracked-files=all')
    .toString('utf8').split('\0');
  const dirty = [];
  for (let i = 0; i < rows.length; i++) {
    if (!rows[i]) continue;
    dirty.push(rows[i].slice(3));
    if (/[RC]/.test(rows[i].slice(0, 2))) dirty.push(rows[++i]);
  }
  const expected = new Map(Object.entries(expectedFiles));
  const currentTracked = git(root, 'ls-tree', '-r', '--name-only', '-z', 'HEAD')
    .toString('utf8').split('\0').filter(Boolean);
  const paths = new Set([...tracked, ...currentTracked, ...expected.keys(), ...dirty]);
  let protectedCount = 0;
  for (const name of paths) {
    if (!isProtectedDevelopmentPath(name)) continue;
    // ACTIVE_MILESTONE embeds its own FSNow baseline; structural companion
    // validation handles it, while explicit strict registration checks its receipt.
    if (name === '.ai/ACTIVE_MILESTONE.json') continue;
    protectedCount++;
    let wanted = expected.get(name);
    if (wanted === undefined && tracked.includes(name)) {
      const mode = value(canonicalRoot, 'ls-tree', baselineHead, '--', name).split(' ')[0];
      wanted = { kind: mode === '120000' ? 'link' : 'file',
        sha256: sha(git(canonicalRoot, 'show', baselineHead + ':' + name)) };
    }
    const target = resolve(root, name);
    let actual = null;
    if (existsSync(target) || (() => { try { return lstatSync(target).isSymbolicLink(); } catch (e) { if (e.code === 'ENOENT') return false; throw e; } })()) {
      const info = lstatSync(target);
      actual = info.isSymbolicLink() ? { kind: 'link', sha256: sha(readlinkSync(target)) }
        : info.isFile() ? { kind: 'file', sha256: sha(readFileSync(target)) }
        : { kind: 'special', sha256: null };
    }
    const expectedMissing = !wanted || wanted.kind === 'deleted' || wanted.sha256 === 'MISSING';
    if (expectedMissing ? actual !== null : !actual || actual.kind !== wanted.kind || actual.sha256 !== wanted.sha256)
      issues.push('PROTECTED_LOCAL_CHANGE:' + name);
  }
  return { ok: issues.length === 0, issues, root, branch,
    head: value(root, 'rev-parse', 'HEAD'), protectedCount,
    ordinaryDirtyPaths: dirty.filter(p => !isProtectedDevelopmentPath(p)).length,
    mode: 'local-development', releaseAuthorized: false };
}
