import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const root = process.cwd();
const git = (...args) => execFileSync('git', args, { cwd: root, encoding: 'utf8' });
const raw = execFileSync(process.execPath, ['scripts/audit-workspace-entrypoints.mjs', '--allowlist'], {
  cwd: root, encoding: 'utf8', maxBuffer: 16 * 1024 * 1024,
});
const snapshot = JSON.parse(raw);
const status = git('status', '--porcelain=v1', '--untracked-files=all')
  .split('\n').filter(Boolean);
const dirty = snapshot.dirtyFiles;
const paths = status.map(line => line.slice(3)).sort();
assert.equal(snapshot.schemaVersion, 1);
assert.equal(snapshot.gitStatusExpandedCount, status.length);
assert.equal(snapshot.summary.protectedFileCount, dirty.length);
assert.deepEqual(dirty.map(row=>row.path).sort(), paths,
  'Every current Git dirty path must be in the W1 hold manifest');
assert.equal(new Set(dirty.map(row=>row.path)).size, dirty.length);
assert.equal(snapshot.head, git('rev-parse', 'HEAD').trim());
assert.equal(snapshot.branch, git('branch','--show-current').trim());
assert.equal(snapshot.summary.approvedDeletionCount, 0);
assert.equal(snapshot.summary.approvedArchiveCount, 0);
assert.deepEqual(snapshot.approvedDeletionPaths, []);
assert.deepEqual(snapshot.approvedArchivePaths, []);
assert(dirty.every(row => row.safeToDelete === false && row.safeToArchiveNow === false));
assert(snapshot.summary.dirtyG3StaticDependencyCount >= 200,
  'Current G3 mainline dependency closure must not disappear from the whitelist');
assert(snapshot.summary.activeStaticDependencyCount >= snapshot.summary.g3ActiveStaticDependencyCount);
assert.equal(snapshot.summary.engineImportTestCount, 19,
  'W2 should leave 19 reviewed direct-engine tests; a changed cohort requires new audit');
assert.equal(snapshot.summary.reviewedEngineTestCohortCount, 21);
assert.equal(snapshot.summary.migratedCanonicalUserTestCount, 2);
assert.equal(snapshot.legacyEngineTestReview.length, 21);
assert(snapshot.legacyEngineTestReview.every(row => row.deletionApproved === false
  && row.action.startsWith('KEEP_') && existsSync(row.path)));
assert(snapshot.legacyEngineTestReview.some(row=>row.path.endsWith('test-compatibility-user-conclusion.ts')
  && row.group==='migrated_user_paths_canonical' && !row.directEngineImport));
assert(snapshot.legacyEngineTestReview.some(row=>row.path.endsWith('test-core-flow-state-eval-v1.ts')
  && row.group==='migrated_user_paths_canonical' && !row.directEngineImport));
assert(snapshot.legacyEngineTestReview.some(row=>row.path.endsWith('test-tank-compatibility-engine.ts')
  && row.group==='explicit_legacy_engine_unit'));
for(const authority of ['AGENTS.md','PRODUCT.md','RULES.md','CURRENT_STATE.md',
  'ACCEPTANCE.md','BACKLOG.md','.ai/ACTIVE_STAGE_CONTRACT.md']){
  const record=dirty.find(row=>row.path===authority);
  if (record) assert.equal(record.disposition, 'KEEP_AUTHORITY',authority);
}
for(const row of dirty.filter(row=>row.disposition==='ARCHIVE_REVIEW_ONLY')){
  assert(row.path.startsWith('scratch/'),'Archive-review queue must be scratch-scoped');
  assert.equal(row.safeToArchiveNow,false);
}
for(const row of dirty.filter(row=>row.path.includes('fishbase-noncommercial-'))){
  assert.equal(row.disposition,'KEEP_LICENSE_PROVENANCE',row.path);
}
assert.equal(Object.values(snapshot.summary.byDisposition).reduce((a,b)=>a+b,0), dirty.length);
console.log('AQUA_W1_ALLOWLIST_READ_ONLY_PASS',JSON.stringify({
  expandedDirtyPaths:dirty.length,
  activeDependencies:snapshot.summary.byDisposition.KEEP_ACTIVE_DEPENDENCY,
  g3DirtyDependencies:snapshot.summary.dirtyG3StaticDependencyCount,
  legacyEngineTestReview:snapshot.legacyEngineTestReview.length,
  archiveReviewOnly:snapshot.summary.candidateForIndividualArchiveReviewCount,
  approvedArchives:snapshot.summary.approvedArchiveCount,
  approvedDeletions:snapshot.summary.approvedDeletionCount,
}));
