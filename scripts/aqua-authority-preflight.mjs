#!/usr/bin/env node
// Executable guard for the EXISTING root Aqua Authority; this file is not an Authority document.
// Never cleans, stages, restores, changes branches, invokes models, or accesses Production.
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, lstatSync, readlinkSync, openSync, readSync, closeSync, mkdirSync, mkdtempSync, realpathSync, renameSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

export const BASELINE = '.ai/consolidation/AQUA_AUTHORITY_DIRTY_BASELINE.json';
export const RECEIPT = '.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json';
const OMIT = new Set([BASELINE, RECEIPT]);
const FILES = ['AGENTS.md', '.ai/BOOTSTRAP.md', '.ai/WORK_PROTOCOL.md', '.ai/CROSS_SESSION_START.md', 'docs/PROJECT_FILE_AUTHORITY_INDEX.md', 'PRODUCT.md', 'RULES.md', 'CURRENT_STATE.md', 'BACKLOG.md', 'DECISIONS.md', 'ACCEPTANCE.md', 'CONSTRAINTS.yaml', 'FROZEN.yaml', '.ai/ACTIVE_STAGE_CONTRACT.md'];
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const git = (root, ...args) => {
  const output = execFileSync('git', args, { cwd: root, maxBuffer: 32 * 1024 * 1024 }).toString('utf8');
  // Git porcelain -z begins with a literal space for an unstaged tracked modification.
  // .trim() destroys its XY status column, shifts the first path by one byte and
  // creates a false dirty file (e.g. ai/BOOTSTRAP.md instead of .ai/BOOTSTRAP.md).
  return args[0] === 'status' && args.includes('-z') ? output : output.trim();
};
const inside = (root, rel) => rel && !rel.startsWith('/') && !rel.split('/').includes('..') && resolve(root, rel).startsWith(root + sep);

export function validateStatic(docs, workspace) {
  const issues = [];
  for (const name of FILES) if (typeof docs[name] !== 'string') issues.push('AUTHORITY_FILE_MISSING:' + name);
  if (issues.length) return issues;
  const index = docs['docs/PROJECT_FILE_AUTHORITY_INDEX.md'];
  const pin = index.match(/Canonical local workspace:\s*`([^`]+)`/);
  if (!pin) issues.push('WORKSPACE_PIN_MISSING');
  else if (pin[1] !== workspace) issues.push('WRONG_WORKSPACE:' + workspace);
  const product = docs['PRODUCT.md'].slice(0, 1300);
  const state = docs['CURRENT_STATE.md'].slice(0, 1400);
  const backlog = docs['BACKLOG.md'].slice(0, 1400);
  const decisions = docs['DECISIONS.md'].slice(0, 1500);
  const acceptance = docs['ACCEPTANCE.md'].slice(0, 1600);
  if (!product.includes('混养 M1→M2') || !state.includes('COMPATIBILITY_M1_PASS') ||
      !backlog.includes('CURRENT PRODUCT P0') || !backlog.includes('M1→M2') ||
      !decisions.includes('Decision-ID: AQUA-P0-M1M2-20261121') ||
      !decisions.includes('Supersedes (priority only):') ||
      !acceptance.includes('ACTIVE CURRENT P0')) issues.push('P0_OR_SUPERSESSION_CONFLICT');
  if (!docs['.ai/WORK_PROTOCOL.md'].includes('AQUA-P0-M1M2-20261121') ||
      !docs['.ai/WORK_PROTOCOL.md'].includes('RAG M0只保留独立未通过门禁')) issues.push('STALE_EXECUTION_POLICY');
  if (!docs['.ai/ACTIVE_STAGE_CONTRACT.md'].slice(0, 700).includes('本轮不操作RAG Runner')) issues.push('RAG_GATE_ROLE_CONFLICT');
  for (const path of ['AGENTS.md', '.ai/BOOTSTRAP.md', '.ai/CROSS_SESSION_START.md'])
    if (!docs[path].includes('test-documentation-authority.mjs --preflight')) issues.push('START_GATE_NOT_LINKED:' + path);
  if (!docs['FROZEN.yaml'].includes('Dirty worktree must be preserved') ||
      !docs['CONSTRAINTS.yaml'].includes('user_explicit_production_authorization_required: true')) issues.push('SAFETY_CONSTRAINT_MISSING');
  return issues;
}

function fileHash(path) {
  const meta = lstatSync(path);
  if (meta.isSymbolicLink()) return { kind: 'link', sha256: sha(readlinkSync(path)), bytes: 0 };
  if (!meta.isFile()) return { kind: 'special', sha256: null, bytes: 0 };
  const hash = createHash('sha256'), fd = openSync(path, 'r'), chunk = Buffer.allocUnsafe(1024 * 1024);
  try { let n; while ((n = readSync(fd, chunk, 0, chunk.length, null)) > 0) hash.update(chunk.subarray(0, n)); }
  finally { closeSync(fd); }
  return { kind: 'file', sha256: hash.digest('hex'), bytes: meta.size };
}

export function collectSnapshot(root) {
  const data = git(root, 'status', '--porcelain=v1', '-z', '--untracked-files=all');
  const fields = data.split('\0');
  const files = [];
  for (let i = 0; i < fields.length; i++) {
    const field = fields[i];
    if (!field) continue;
    const status = field.slice(0, 2), path = field.slice(3);
    if (/[RC]/.test(status)) i++; // NUL porcelain rename/copy carries a second source path.
    if (OMIT.has(path)) continue;
    if (!inside(root, path)) throw Error('UNSAFE_DIRTY_PATH:' + path);
    const absolute = join(root, path);
    files.push({ path, status, ...(existsSync(absolute) ? fileHash(absolute) : {kind:'deleted',sha256:null,bytes:0}) });
  }
  files.sort((a,b) => a.path.localeCompare(b.path, 'en'));
  return { version: 1, root, branch: git(root, 'branch', '--show-current'), head: git(root, 'rev-parse', 'HEAD'), files };
}

export function compareSnapshots(a, b) {
  if (!a || !b) return ['BASELINE_MISSING'];
  const problems = [];
  if (a.root !== b.root) problems.push('WORKSPACE_CHANGED');
  if (a.branch !== b.branch) problems.push('BRANCH_CHANGED');
  if (a.head !== b.head) problems.push('HEAD_CHANGED');
  const lhs = new Map((a.files ?? []).map(f => [f.path, f]));
  const rhs = new Map((b.files ?? []).map(f => [f.path, f]));
  for (const name of new Set([...lhs.keys(), ...rhs.keys()])) {
    if (JSON.stringify(lhs.get(name)) !== JSON.stringify(rhs.get(name))) problems.push('UNREGISTERED_DIRTY_CHANGE:' + name);
  }
  return problems;
}


// This controlled, explicit HEAD transition is separate from the normal Dirty reseal.
// It never commits, stages, resets, force-pushes or approves arbitrary existing Dirty.
const exactPaths = (raw, label) => {
  const values = (raw ?? '').split(';').filter(Boolean);
  if (!values.length || values.some(p => !inside('/__aqua_path_validation__', p) ||
      ['*', '?', '[', ']', '\\'].some(mark => p.includes(mark))) ||
      new Set(values).size !== values.length)
    throw Error('INVALID_EXPLICIT_' + label);
  return new Set(values);
};
const sameSet = (a, b) => a.size === b.size && [...a].every(p => b.has(p));

export function verifyControlledHeadTransition(root, previous, current, meta = {}) {
  const from = meta.from, to = meta.to;
  if (!/^[0-9a-f]{40}$/.test(from ?? '') || !/^[0-9a-f]{40}$/.test(to ?? '') ||
      from === to || previous.head !== from || current.head !== to)
    throw Error('HEAD_TRANSITION_SHA_OR_BASELINE_MISMATCH');
  if (previous.root !== current.root || current.root !== root ||
      previous.branch !== 'main' || current.branch !== 'main')
    throw Error('HEAD_TRANSITION_WORKSPACE_OR_BRANCH_CHANGED');
  if (git(root, 'rev-parse', 'HEAD') !== to)
    throw Error('HEAD_TRANSITION_NOT_CURRENT_HEAD');
  const lineage = git(root, 'rev-list', '--parents', '-n', '1', to).split(/\s+/);
  if (lineage.length !== 2 || lineage[0] !== to || lineage[1] !== from)
    throw Error('HEAD_TRANSITION_NOT_ONE_DIRECT_PARENT');
  const committed = new Set(git(root, 'diff-tree', '--no-commit-id', '--name-only',
    '--no-renames', '-r', '-z', to).split('\0').filter(Boolean));
  const requestedCommits = exactPaths(meta.committed, 'COMMITTED_PATHS');
  if (committed.has(BASELINE) || committed.has(RECEIPT))
    throw Error('HEAD_TRANSITION_CANNOT_COMMIT_DERIVED_RECEIPTS');
  if (!sameSet(committed, requestedCommits))
    throw Error('HEAD_TRANSITION_UNAPPROVED_COMMIT_PATH');
  const allowedDirty = exactPaths(meta.dirty, 'DIRTY_PATHS');
  const delta = compareSnapshots(previous, current);
  if (!delta.includes('HEAD_CHANGED')) throw Error('HEAD_TRANSITION_MISSING_HEAD_CHANGE');
  const changes = delta.filter(x => x.startsWith('UNREGISTERED_DIRTY_CHANGE:'))
    .map(x => x.slice('UNREGISTERED_DIRTY_CHANGE:'.length));
  const other = delta.filter(x => x !== 'HEAD_CHANGED' &&
    !x.startsWith('UNREGISTERED_DIRTY_CHANGE:'));
  if (other.length || !sameSet(new Set(changes), allowedDirty))
    throw Error('HEAD_TRANSITION_UNAPPROVED_DIRTY_OR_OTHER_CHANGE:' + other.join(','));
  if (!meta.evidence || !inside(root, meta.evidence) ||
      !existsSync(join(root, meta.evidence)))
    throw Error('HEAD_TRANSITION_MISSING_INSIDE_EVIDENCE');
  const evidenceHash = fileHash(join(root, meta.evidence)).sha256;
  if (!/^[0-9a-f]{64}$/.test(meta.evidenceSha ?? '') ||
      evidenceHash !== meta.evidenceSha)
    throw Error('HEAD_TRANSITION_EVIDENCE_SHA_CHANGED');
  return {
    fromHead: from, toHead: to, committedPaths: [...committed].sort(),
    approvedDirtyChanges: [...allowedDirty].sort(), evidence: meta.evidence,
    evidenceSha256: evidenceHash, verifiedDirectParent: true,
  };
}

function atomicJson(path, body, writer = writeFileSync) {
  mkdirSync(dirname(path), { recursive: true });
  const temp = path + '.new-' + process.pid;
  // If a write fails, no claim of successful receipt is permitted.
  writer(temp, JSON.stringify(body, null, 2) + '\n', { flag: 'wx', mode: 0o600 });
  renameSync(temp, path);
}

export function recordHandoff(root, snapshot, meta, writer = writeFileSync) {
  const valid = ['未执行', '执行中', '待验收', '已验收', '已发布'];
  if (!valid.includes(meta.status)) throw Error('INVALID_LIFECYCLE');
  if (meta.status === '已发布') throw Error('RELEASE_REQUIRES_SEPARATE_AUTHORIZATION');
  if (!meta.evidence || !inside(root, meta.evidence) || !existsSync(join(root, meta.evidence))) throw Error('EVIDENCE_REQUIRED');
  if (!meta.next || !meta.scope) throw Error('HANDOFF_SCOPE_AND_NEXT_REQUIRED');
  const digest = sha(JSON.stringify(snapshot));
  const receipt = {
    schemaVersion: 1, kind: 'derived_non_authoritative_receipt',
    root, branch: snapshot.branch, head: snapshot.head,
    dirtyPaths: snapshot.files.length, dirtyBaselineSha256: digest,
    activeAuthority: 'docs/PROJECT_FILE_AUTHORITY_INDEX.md -> root Authority',
    activeProductP0: '混养 M1→M2（M2新字段增量OPEN）',
    independentBlocks: ['RAG G3/M0 BLOCKED', 'Production BLOCKED'],
    status: meta.status, blocker: meta.blocker ?? '跨独立ChatGPT会话的真实恢复验证OPEN',
    changeScope: meta.scope, validationEvidence: meta.evidence, nextExecution: meta.next,
    published: false,
    ...(meta.headTransition ? { headTransition: meta.headTransition } : {}),
  };
  atomicJson(join(root, BASELINE), snapshot, writer);
  atomicJson(join(root, RECEIPT), receipt, writer);
  return receipt;
}

export function verifyReceipt(root, snapshot) {
  const path = join(root, RECEIPT);
  if (!existsSync(path)) return ['HANDOFF_RECEIPT_MISSING'];
  try {
    const receipt = JSON.parse(readFileSync(path, 'utf8'));
    if (receipt.root !== root || receipt.branch !== snapshot.branch ||
        receipt.head !== snapshot.head || receipt.dirtyPaths !== snapshot.files.length)
      return ['HANDOFF_RECEIPT_SCOPE_OR_HEAD_MISMATCH'];
    if (receipt.dirtyBaselineSha256 !== sha(JSON.stringify(snapshot))) return ['HANDOFF_BASELINE_MISMATCH'];
    if (receipt.published !== false || receipt.status === '已发布') return ['UNAUTHORIZED_RELEASE_CLAIM'];
    if (!receipt.nextExecution || !receipt.validationEvidence || !existsSync(join(root, receipt.validationEvidence))) return ['HANDOFF_EVIDENCE_INCOMPLETE'];
    return [];
  } catch { return ['HANDOFF_RECEIPT_INVALID']; }
}

export function inspect(root, { requireBaseline = true } = {}) {
  const cwd = resolve(root);
  const docs = Object.fromEntries(FILES.map(f => [f, existsSync(join(cwd,f)) ? readFileSync(join(cwd,f),'utf8') : undefined]));
  const issues = validateStatic(docs, cwd);
  let snapshot;
  if (issues.some(s => s.startsWith('WRONG_WORKSPACE') || s === 'WORKSPACE_PIN_MISSING')) return { ok:false, issues, snapshot:null };
  try {
    if (git(cwd,'rev-parse','--show-toplevel') !== cwd) issues.push('NOT_GIT_ROOT');
    snapshot = collectSnapshot(cwd);
    if (snapshot.branch !== 'main') issues.push('NOT_MAIN_BRANCH');
    if (requireBaseline) {
      let baseline; try { baseline = JSON.parse(readFileSync(join(cwd, BASELINE),'utf8')); } catch {}
      issues.push(...compareSnapshots(baseline, snapshot));
      if (baseline) issues.push(...verifyReceipt(cwd, baseline));
    }
  } catch (error) { issues.push('GIT_OR_STATUS_UNAVAILABLE:' + error.message); }
  return { ok: issues.length === 0, issues: [...new Set(issues)], snapshot };
}

export async function runPreflightCli(args = process.argv.slice(2)) {
  const root = process.cwd();
  const seal = args.includes('--seal'), transition = args.includes('--seal-head-transition');
  const option = k => args.find(s => s.startsWith('--' + k + '='))?.slice(k.length + 3);
  if (seal && transition) { console.error('HEAD_TRANSITION_CANNOT_COMBINE_SEAL'); return 2; }
  const check = inspect(root, { requireBaseline: !(seal || transition) });
  if (!check.ok || !check.snapshot) {
    console.error(JSON.stringify({ gate: 'BLOCK', issues: check.issues },null,2));
    return 2;
  }
  if (transition) {
    try {
      const previous = JSON.parse(readFileSync(join(root, BASELINE), 'utf8'));
      if (verifyReceipt(root, previous).length) throw Error('PREVIOUS_BASELINE_RECEIPT_INVALID');
      const previousReceipt = JSON.parse(readFileSync(join(root, RECEIPT), 'utf8'));
      if (previousReceipt.root !== root || previousReceipt.head !== previous.head ||
          previousReceipt.branch !== previous.branch)
        throw Error('PREVIOUS_RECEIPT_HEAD_NOT_AUTHENTICATED');
      const proof = verifyControlledHeadTransition(root, previous, check.snapshot, {
        from: option('from-head'), to: option('to-head'),
        dirty: option('allow-changed'), committed: option('allow-committed'),
        evidence: option('evidence'), evidenceSha: option('evidence-sha256'),
      });
      const fresh = collectSnapshot(root);
      if (compareSnapshots(check.snapshot, fresh).length)
        throw Error('CONCURRENT_CHANGE_DURING_HEAD_TRANSITION');
      // Retain both original derived records outside the Git root before any mutation.
      // A crash between baseline/receipt renames must remain fail-closed and recoverable.
      const backupRoot = option('recovery-dir');
      if (!backupRoot || !isAbsolute(backupRoot) || !existsSync(backupRoot))
        throw Error('HEAD_TRANSITION_EXTERNAL_RECOVERY_DIRECTORY_REQUIRED');
      const backupBase = realpathSync(backupRoot);
      if (backupBase === root || backupBase.startsWith(root + sep))
        throw Error('HEAD_TRANSITION_RECOVERY_MUST_BE_OUTSIDE_REPO');
      const backup = mkdtempSync(join(backupBase,
        'aqua-head-' + proof.fromHead.slice(0, 9) + '-' + proof.toHead.slice(0, 9) + '-'));
      const originals = [
        [BASELINE, 'previous-dirty-baseline.json'],
        [RECEIPT, 'previous-task-receipt.json'],
      ];
      const preserved = [];
      for (const [relativePath, archivedName] of originals) {
        const bytes = readFileSync(join(root, relativePath));
        writeFileSync(join(backup, archivedName), bytes, { flag:'wx', mode:0o600 });
        preserved.push({ path: relativePath, file: archivedName, sha256: sha(bytes) });
      }
      writeFileSync(join(backup, 'recovery-manifest.json'),
        JSON.stringify({ kind:'aqua_head_transition_recovery_v1',
          oldHead:proof.fromHead, newHead:proof.toHead, preserved },null,2),
        { flag:'wx', mode:0o600 });
      if (compareSnapshots(check.snapshot, collectSnapshot(root)).length)
        throw Error('CONCURRENT_CHANGE_AFTER_HEAD_TRANSITION_BACKUP');
      const receipt = recordHandoff(root, fresh, {
        status: option('status') ?? '待验收', evidence: option('evidence'),
        scope: option('scope'), next: option('next'),
        blocker: option('blocker'),
        headTransition: { ...proof, externalRecoveryArchive: backup },
      });
      console.log(JSON.stringify({ gate: 'SEALED_HEAD_TRANSITION_LOCAL', root,
        head: receipt.head, parent: proof.fromHead, recoveryArchive: backup,
        committedPaths: proof.committedPaths.length, dirtyChanges: proof.approvedDirtyChanges.length }));
      return 0;
    } catch (error) { console.error('HEAD_TRANSITION_REJECTED:' + error.message); return 2; }
  }
  if (seal) {
    try {
      const baselinePath = join(root, BASELINE);
      const hasBaseline = existsSync(baselinePath);
      if (!hasBaseline && !args.includes('--initialize')) throw Error('BASELINE_MISSING_INITIALIZATION_REQUIRES_EXPLICIT_FLAG');
      if (hasBaseline && args.includes('--initialize')) throw Error('BASELINE_ALREADY_EXISTS_NO_REINITIALIZATION');
      if (hasBaseline) {
        const previous = JSON.parse(readFileSync(baselinePath,'utf8'));
        const differences = compareSnapshots(previous, check.snapshot);
        if (differences.some(s => !s.startsWith('UNREGISTERED_DIRTY_CHANGE:'))) throw Error('VERSION_CONFLICT:' + differences.slice(0,5).join(','));
        const approved = new Set((option('allow-changed') ?? '').split(';').filter(Boolean));
        const unapproved = differences.map(s=>s.slice('UNREGISTERED_DIRTY_CHANGE:'.length)).filter(s=>!approved.has(s));
        if (unapproved.length) throw Error('CHANGES_NOT_APPROVED_FOR_RESEAL:' + unapproved.slice(0,8).join(','));
      }
      // Re-observe immediately before sealing, so another writer cannot silently slip into this receipt.
      const fresh = collectSnapshot(root);
      const drift = compareSnapshots(check.snapshot, fresh);
      if (drift.length) throw Error('CONCURRENT_CHANGE_DURING_SEAL:' + drift.slice(0,5).join(','));
      const receipt = recordHandoff(root, fresh, {
        status: option('status') ?? '待验收', evidence: option('evidence'),
        scope: option('scope'), next: option('next'), blocker: option('blocker'),
      });
      console.log(JSON.stringify({ gate:'SEALED_LOCAL', root, head:receipt.head, dirtyPaths:receipt.dirtyPaths, status:receipt.status, receipt: RECEIPT }));
      return 0;
    } catch (error) { console.error('HANDOFF_WRITE_FAILED:' + error.message); return 2; }
  }  console.log(JSON.stringify({ gate:'PASS', root, branch:check.snapshot.branch, head:check.snapshot.head, registeredDirtyPaths:check.snapshot.files.length, activeProductP0:'混养 M1→M2', next:'M2新增已审字段真实产品读取；科学审核HOLD不跳过' }));
  return 0;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url))
  process.exitCode = await runPreflightCli();
