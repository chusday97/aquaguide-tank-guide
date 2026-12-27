import { execFileSync, spawnSync } from 'node:child_process';
import { evaluateProductionPromotionPreflight } from './production-promotion-preflight-lib.mjs';

import { readFileSync, realpathSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

// One-time, exact-tree continuation of the original registrar's accepted decision.
// The historical receipt predates the main push; reissuing it against the old
// main ref would be incorrect. Verify its exact bytes and live successor refs.
function fixedTreePreflight() {
  const root = realpathSync(process.cwd());
  const canonical = realpathSync(resolve(dirname(fileURLToPath(import.meta.url)), '..'));
  const head = 'd08ecd9e99bff0687fe03b309cc4c50d9b09e21e';
  const tree = '710cd4affe197f0a6b6633185a75fba9e75cb45c';
  const tested = 'de84a9b52fd0be46ce48915e444a752c0727f7e7';
  const prior = '5f573a7d1ce7540fbef56b6c3d53e51916171b85';
  const oldDeployment = 'dpl_BHGXReAQyaKdBjWo7gdEnt6v9Y8n';
  const evidenceDir = '/Users/chuchu/Documents/New project/aqua-release-entry-20261222';
  const receiptHash = 'a7ffbeac4844c532c75acc9e5fbceeaeb5ebb2e3bf1412fe6b43851ad64e5e7d';
  const ledgerHash = 'fc9f8bf59b6c2a430efcfe8eb9715af0f3598b24a2adb900b9b8055393319614';
  const require = (ok, reason) => { if (!ok) throw new Error(reason); };
  const hash = bytes => createHash('sha256').update(bytes).digest('hex');
  const run = (cwd, file, args) => {
    const r = spawnSync(file, args, { cwd, encoding:'utf8', timeout:60000, maxBuffer:8*1024*1024, stdio:['ignore','pipe','pipe'] });
    require(r.status === 0, 'FIXED_TREE_COMMAND_FAILED:' + file + ':' + args[0]);
    return r.stdout.trim();
  };
  const git = (cwd, ...args) => run(cwd, 'git', args);
  const json = (cwd, file, args) => JSON.parse(run(cwd, file, args));
  const common = cwd => realpathSync(resolve(cwd, git(cwd,'rev-parse','--git-common-dir')));
  require(root !== canonical && common(root) === common(canonical) &&
    git(root,'rev-parse','--show-toplevel') === root &&
    git(canonical,'worktree','list','--porcelain','-z').split('\0').includes('worktree '+root),
    'FIXED_TREE_WRONG_WORKSPACE');
  const verifySource = () => {
    require(git(root,'rev-parse','HEAD') === head &&
      git(root,'rev-parse','HEAD^{tree}') === tree &&
      git(root,'rev-parse',tested+'^{tree}') === tree &&
      git(root,'rev-list','--parents','-n','1',head) === [head,tested,prior].join(' ') &&
      !git(root,'status','--porcelain=v1','--untracked-files=no'), 'FIXED_TREE_SOURCE_CHANGED');
    git(root,'merge-base','--is-ancestor',prior,head);
  };
  const verifyEvidence = () => {
    const receiptBytes = readFileSync(resolve(evidenceDir,'installed-admission.json'));
    const ledgerBytes = readFileSync(resolve(evidenceDir,'validation-ledger.json'));
    require(hash(receiptBytes) === receiptHash && hash(ledgerBytes) === ledgerHash, 'FIXED_TREE_EVIDENCE_CHANGED');
    const receipt = JSON.parse(receiptBytes);
    require(receipt.gate === 'PASS_FIXED_TREE_ADMISSION' && receipt.mode === 'exact-fixed-tree-release' &&
      receipt.head === head && receipt.tree === tree && receipt.testedHead === tested &&
      receipt.canonical === canonical && receipt.evidenceSha256 === ledgerHash &&
      receipt.sourceAccepted === true && receipt.historicalEvidenceReused === true &&
      receipt.releaseAuthorized === false && receipt.productionChanged === false, 'FIXED_TREE_ADMISSION_INVALID');
    const ledger = JSON.parse(ledgerBytes);
    require(ledger.session_id === 'wc_sess_xgPwPqrYrnCbf5zG' &&
      ledger.validation.status === 'mixed' &&
      ['5186efbdc7a0b1ff05c1a37c','c0d3a695d9609b5f6afe5563','6ff2d51f06e96828f0b527fa','e596d24f05f28d6496c38969','6d99e019d7c9920fe746a3b8'].every(id =>
        ledger.validation.events.some(e => e.identity === 'assertion:'+id && e.exit_code === 0 && e.validation_passed === true)),
      'FIXED_TREE_ORIGINAL_VALIDATION_MISSING');
    return receipt;
  };
  const verifyCanonical = () => {
    const authority = json(canonical,process.execPath,['scripts/test-documentation-authority.mjs','--preflight']);
    require(authority.ok === true && authority.gate === 'PASS', 'FIXED_TREE_CANONICAL_AUTHORITY_BLOCK');
    const decision = readFileSync(resolve(canonical,'DECISIONS.md'),'utf8')
      .split('## 2026-12-22 · 固定发布 SHA 的一次性用户裁决\n')[1]?.split('\n\n')[0];
    require(typeof decision === 'string' && hash(decision) === '68d6f0358e32f8abeda3748608bf92a3274845405d63898987e019afc7eccb09',
      'FIXED_TREE_DECISION_CHANGED');
    const state = JSON.parse(readFileSync(resolve(canonical,'.ai/PROJECT_STATE.json'),'utf8'));
    require(state.canonicalBranch === 'main' && state.productionBranch === 'release/production' &&
      state.productionDeploymentFrozen === true &&
      state.productionProviders?.vercel?.status === 'ACTIVE_FROZEN' &&
      state.productionProviders?.vercel?.productionBranch === 'release/production' &&
      Object.values(state.productionProviders).filter(x=>x.status!=='INACTIVE_LEGACY').every(x=>x.status==='ACTIVE_FROZEN'),
      'FIXED_TREE_PRODUCTION_POLICY_CHANGED');
  };
  const verifyRefs = () => {
    const refs = Object.fromEntries(git(root,'ls-remote','--heads','origin','refs/heads/main','refs/heads/release/production')
      .split('\n').map(line => { const [sha,ref] = line.split(/\s+/);return [ref,sha]; }));
    require(refs['refs/heads/main'] === head && refs['refs/heads/release/production'] === prior,
      'FIXED_TREE_LIVE_REFS_CHANGED');
    return refs;
  };
  const verifyAlias = () => {
    const vercel = '/Users/chuchu/.npm/_npx/f110fbbad15ed43e/node_modules/.bin/vercel';
    const live = json(canonical,vercel,['inspect','aqua-tank-guide.vercel.app','--scope','chusday97s-projects','--json']);
    require(live.id === oldDeployment && live.name === 'aquaguide' && live.target === 'production' &&
      live.readyState === 'READY' && live.aliases?.includes('aqua-tank-guide.vercel.app'), 'FIXED_TREE_PRODUCTION_ALIAS_CHANGED');
    return { id:live.id, target:live.target, state:live.readyState, alias:'aqua-tank-guide.vercel.app' };
  };
  verifySource();
  const admission = verifyEvidence();
  verifyCanonical();
  verifyRefs();
  verifyAlias();
  // All 159 checks (including Vision Provider) are accepted by the registrar.
  // Golden Path is a separate original gate; execute it on the fixed tree.
  require(git(root,'show',tested+':scripts/test-backend-release-gate.mjs').includes('scripts/test-vision-provider-fallback.ts'),
    'FIXED_TREE_VISION_EVIDENCE_NOT_INCLUDED');
  const golden = run(root,process.execPath,['scripts/test-golden-path-acceptance.mjs']);
  // Reuse the unchanged real database metadata checks, never environment overrides.
  git(canonical,'diff','--exit-code',head,'--','scripts/core-user-state-production-parity.mjs',
    'scripts/core-user-state-production-parity-lib.mjs','scripts/compatibility-production-migration-guard.mjs',
    'scripts/production-promotion-preflight-lib.mjs');
  const coreUserStateParity = json(canonical,process.execPath,['--import','tsx','scripts/core-user-state-production-parity.mjs']);
  require(coreUserStateParity.projectRef === 'ydiygvhuqpogmqlcvgob' &&
    coreUserStateParity.source === 'production_schema_metadata' && coreUserStateParity.readsUserRows === false &&
    coreUserStateParity.verified === true && coreUserStateParity.phase === 'READY_CORE_USER_STATE_PARITY' &&
    coreUserStateParity.expected?.tables === 17 && coreUserStateParity.expected?.rpcs === 6 &&
    coreUserStateParity.observed?.tables === 17 && coreUserStateParity.observed?.rpcs === 6,
    'FIXED_TREE_DATABASE_PARITY_FAILED');
  const projects = json(canonical,'supabase',['projects','list','--output','json']);
  const supabaseProjectStatus = projects.find(p=>p.ref === coreUserStateParity.projectRef && p.linked === true)?.status ?? 'UNKNOWN';
  verifySource(); verifyEvidence(); verifyCanonical();
  const liveRefs = verifyRefs();
  const productionAlias = verifyAlias();
  const userSite = { phase:'READY_FOR_PROMOTION_DECISION', mode:'accepted-fixed-tree', checks:{
    backendReleaseGate:'ACCEPTED_HISTORICAL_PASS', goldenPathContract:'PASS', visionFallbackSafety:'ACCEPTED_HISTORICAL_PASS'
  }, golden, limitations:admission.limitations };
  const result = evaluateProductionPromotionPreflight({
    userSitePhase:userSite.phase, supabaseProjectStatus, coreUserStateParityVerified:coreUserStateParity.verified === true,
    productionFrozen:true, mainSynchronized:liveRefs['refs/heads/main'] === head, deferredAdminMigrationCount:null
  });
  return { evaluatedSha:head, tree, admissionReceiptSHA256:receiptHash, mode:'accepted-fixed-tree',
    userSite, coreUserStateParity, supabaseProjectStatus, liveRefs, productionAlias, ...result };
}

if (process.argv.includes('--accepted-fixed-tree')) {
  try {
    if (process.argv.slice(2).length !== 1) throw new Error('FIXED_TREE_UNEXPECTED_ARGUMENTS');
    const result = fixedTreePreflight();
    console.log(JSON.stringify(result,null,2));
    if (result.phase !== 'READY_TO_PROMOTE') process.exitCode = 2;
  } catch (error) {
    console.log(JSON.stringify({phase:'BLOCKED_PRE_PROMOTION',mode:'accepted-fixed-tree',promotionAuthorized:false,blockers:[error.message]},null,2));
    process.exitCode = 2;
  }
} else {


const project = JSON.parse(execFileSync('node', ['scripts/project-status.mjs'], { encoding: 'utf8' }));
const readJsonCommand = (file, args) => {
  const result = spawnSync(file, args, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
  const output = result.stdout?.trim();
  if (!output) return null;
  try { return JSON.parse(output); } catch { return null; }
};

const userSite = readJsonCommand(process.execPath, ['scripts/user-site-release-readiness.mjs']) || { phase: 'UNKNOWN' };

let coreUserStateParity = { phase: 'UNKNOWN', verified: false, blockers: ['parity_check_unavailable'] };
try {
  const parity = spawnSync(
    process.execPath,
    ['--import', 'tsx', 'scripts/core-user-state-production-parity.mjs'],
    { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] },
  );
  if (parity.stdout?.trim()) coreUserStateParity = JSON.parse(parity.stdout);
} catch {}

let supabaseProjectStatus = process.env.AQUAGUIDE_SUPABASE_STATUS || 'UNKNOWN';
if (!process.env.AQUAGUIDE_SUPABASE_STATUS) {
  const projects = readJsonCommand('supabase', ['projects', 'list', '--output', 'json']);
  if (Array.isArray(projects)) {
    const linked = projects.find(item => item?.linked === true && item?.ref === coreUserStateParity.projectRef)
      || projects.find(item => item?.linked === true);
    if (linked?.status) supabaseProjectStatus = linked.status;
  }
}

const result = evaluateProductionPromotionPreflight({
  userSitePhase: userSite.phase,
  supabaseProjectStatus,
  coreUserStateParityVerified: coreUserStateParity.verified === true,
  productionFrozen: project.productionDeploymentFrozen,
  mainSynchronized: project.localBranch === project.canonicalBranch && project.remoteSynchronized === true,
  deferredAdminMigrationCount: process.env.AQUAGUIDE_DEFERRED_ADMIN_MIGRATIONS
    ? Number(process.env.AQUAGUIDE_DEFERRED_ADMIN_MIGRATIONS)
    : null,
});
console.log(JSON.stringify({
  evaluatedSha: project.sha,
  userSite,
  coreUserStateParity,
  supabaseProjectStatus,
  ...result,
}, null, 2));
if (result.phase !== 'READY_TO_PROMOTE') process.exitCode = 2;
}
