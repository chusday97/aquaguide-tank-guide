import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { execFileSync } from 'node:child_process';
import {
  verifyScopedReleaseManifest, loadCurrentCanonicalReadOnlyAuthority,
  verifyRecordedCandidateScope, assertRegisteredAuthorityContext, assertRegisteredAuthorityBytes,
} from './aqua-scoped-release-verifier.mjs';

const option = key => process.argv.find(x => x.startsWith('--' + key + '='))?.slice(key.length + 3);
if (option('candidate-root')) {
  const manifestFile=option('manifest'), candidateRoot=option('candidate-root');
  const raw=readFileSync(manifestFile), doc=JSON.parse(raw);
  const sha=bytes=>createHash('sha256').update(bytes).digest('hex');
  const helpers=await loadCurrentCanonicalReadOnlyAuthority();
  const {canonicalRoot, baseline, receipt}=helpers;
  const protectedPaths=[helpers.BASELINE,'.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json',
    'scripts/aqua-authority-preflight.mjs','scripts/local-development-authority.mjs'];
  const before=protectedPaths.map(p=>sha(readFileSync(join(canonicalRoot,p))));
  const assertContext=(b=baseline,r=receipt,h=baseline.head,branch='main') =>
    assertRegisteredAuthorityContext(canonicalRoot,b,r,h,branch);
  assert.doesNotThrow(()=>assertContext());
  for(const [b,r,h,branch] of [
    [baseline,{...receipt,dirtyBaselineSha256:'0'.repeat(64)},baseline.head,'main'],
    [baseline,{...receipt,published:true},baseline.head,'main'],
    [baseline,receipt,'0'.repeat(40),'main'],
    [baseline,receipt,baseline.head,'other'],
    [{...baseline,files:[]},receipt,baseline.head,'main'],
  ]) assert.throws(()=>assertContext(b,r,h,branch),/SCOPE_CANONICAL_RECEIPT_INVALID/);
  const bytes=Buffer.from('registered source'), entry={kind:'file',bytes:bytes.length,sha256:sha(bytes)};
  assert.doesNotThrow(()=>assertRegisteredAuthorityBytes('fixture',bytes,[entry]));
  assert.doesNotThrow(()=>assertRegisteredAuthorityBytes('fixture',bytes,[],bytes));
  assert.throws(()=>assertRegisteredAuthorityBytes('fixture',Buffer.from('different source'),[entry]),/SHA_CHANGED/);
  assert.throws(()=>assertRegisteredAuthorityBytes('fixture',bytes,[entry,entry]),/ENTRY_DUPLICATE/);
  assert.throws(()=>assertRegisteredAuthorityBytes('fixture',bytes,[{...entry,kind:'link'}]),/SHA_CHANGED/);
  assert.throws(()=>assertRegisteredAuthorityBytes('fixture',bytes,[],Buffer.from('other')),/SHA_CHANGED/);
  const result=verifyRecordedCandidateScope(manifestFile,sha(raw),candidateRoot,helpers);
  const latest=doc.mvpCalendarSingleFileFollowup||doc.supersedingCandidate;
  assert.equal(result.candidateHead,latest.commit);
  assert.equal(result.scopeGate,'PASS_EXACT_COMMIT_SCOPE_ONLY');
  assert.equal(result.gate,'BLOCK_TECHNICAL_ACCEPTANCE_PENDING');
  assert.equal(result.verifiedFileCount,latest.canonicalDelta.count);
  for(const key of ['strictGateWaived','sourceOrAuthorityWritten','formallyAcceptedOwners','imageRightsApproved',
    'protectedPreviewAuthorized','productionAuthorized','releaseAuthorized','remotePushAuthorized']) assert.equal(result[key],false);
  assert.throws(()=>verifyRecordedCandidateScope(manifestFile,'0'.repeat(64),candidateRoot,helpers),/SCOPE_MANIFEST_SHA_MISMATCH/);
  const tmp=mkdtempSync(join(tmpdir(),'aqua-current-scope-negative-'));
  let negatives=0;
  const reject=(edit,pattern)=>{
    const m=structuredClone(doc);edit(m);
    const file=join(tmp,'case-'+(++negatives)+'.json'), bytes=Buffer.from(JSON.stringify(m));
    writeFileSync(file,bytes,{flag:'wx',mode:0o600});
    assert.throws(()=>verifyRecordedCandidateScope(file,sha(bytes),candidateRoot,helpers),pattern);
  };
  try {
    reject(m=>{m.releaseRestrictions.releaseAuthorized=true},/FALSE_RELEASE_AUTHORIZATION/);
    reject(m=>{m.SSORequired=false},/RELEASE_LIMITS_MISMATCH/);
    reject(m=>{m.strictLimits.neverPublishUnsignedImages=false},/RELEASE_LIMITS_MISMATCH/);
    reject(m=>{m.strictLimits.buildEnv.VERCEL_ENV='production'},/RELEASE_LIMITS_MISMATCH/);
    reject(m=>{m.exactSourceScope.canonicalBase.commit='0'.repeat(40)},/BASE_MISMATCH/);
    reject(m=>{m.supersedingCandidate.exactIncrement.count++},/EXACT_DIFF_MISMATCH/);
    if(doc.mvpCalendarSingleFileFollowup){
      reject(m=>{m.mvpCalendarSingleFileFollowup.parent='0'.repeat(40)},/BASE_MISMATCH/);
      reject(m=>{m.mvpCalendarSingleFileFollowup.exactIncrement.sourceSha256='0'.repeat(64)},/FOLLOWUP_SOURCE_MISMATCH/);
      reject(m=>{m.mvpCalendarSingleFileFollowup.readyPreviewDelta.count++},/EXACT_DIFF_MISMATCH/);
    }
    assert.deepEqual(protectedPaths.map(p=>sha(readFileSync(join(canonicalRoot,p)))),before);
    console.log('AQUA_CURRENT_REGISTERED_AUTHORITY_AND_SCOPE_QA',JSON.stringify({
      positive:4,negative:10+negatives,candidate:result.candidateHead,verifiedFiles:result.verifiedFileCount,
      unassigned:result.unassignedOwners.length,differences:result.canonicalByteDifferences.length,
      absent:result.canonicalAbsent.length,gate:result.gate,protectedBytesUnchanged:true,releaseAuthorized:false
    }));
  } finally {rmSync(tmp,{recursive:true,force:true});}
} else {
const root = '/private/tmp/aqua-t0-exact-89728c05-owner-reconciled-unapproved-20261213.json';
const staleOwnerRoot = '/private/tmp/aqua-t0-exact-89728c05-owner-triage-20261213.json';
const manifest = JSON.parse(readFileSync(root, 'utf8'));
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const mainRoot = manifest.canonicalMain.root;
const helpers = await loadCurrentCanonicalReadOnlyAuthority();
const { BASELINE, AQUA_CHAT_TASK_IDS, verifyAquaChatTaskOwnership } = helpers;
const originalMainHead = execFileSync('git', ['rev-parse', 'HEAD'], {
  cwd: mainRoot, encoding: 'utf8',
}).trim();
const oldBaseline = readFileSync(join(mainRoot, BASELINE));
const oldAuthority = readFileSync(join(mainRoot, 'scripts/aqua-authority-preflight.mjs'));
const oldReceipt = readFileSync(join(mainRoot, '.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json'));
const tmp = mkdtempSync(join(tmpdir(), 'aqua-scoped-release-negative-'));
let checks = 0;
const run = doc => {
  const file = join(tmp, 'case-' + (++checks) + '.json');
  const raw = Buffer.from(JSON.stringify(doc, null, 2) + '\n', 'utf8');
  writeFileSync(file, raw, { flag: 'wx', mode: 0o600 });
  return verifyScopedReleaseManifest(file, sha(raw), helpers);
};
function expectReject(label, edit, pattern) {
  const doc = structuredClone(manifest);
  edit(doc);
  assert.throws(() => run(doc), pattern, label);
}
try {
  const original = readFileSync(root);
  const result = verifyScopedReleaseManifest(root, sha(original), helpers);
  assert.equal(result.gate, 'PASS_SCOPED_PROVENANCE_ONLY');
  assert.equal(result.sourcePaths, 145);
  assert.equal(result.evidenceOnlyPaths, 4);
  for (const key of [
    'strictGateWaived', 'sourceOrAuthorityWritten', 'formallyAcceptedOwners',
    'imageRightsApproved', 'protectedPreviewAuthorized',
    'productionAuthorized', 'releaseAuthorized', 'remotePushAuthorized',
  ]) assert.equal(result[key], false, key + ' must remain false');

  assert.throws(() => verifyScopedReleaseManifest(root, '0'.repeat(64), helpers),
    /SCOPE_MANIFEST_SHA_MISMATCH/);
  const oldOwnerManifest = readFileSync(staleOwnerRoot);
  assert.throws(() => verifyScopedReleaseManifest(
    staleOwnerRoot, sha(oldOwnerManifest), helpers),
    /SCOPE_OWNER_MANIFEST_MISMATCH/,
    'an old manifest with 15 UNASSIGNED paths must not pass');
  expectReject('forged owner declaration', d => {
    d.exactCandidatePaths.find(x => x.path === 'scripts/test-core-flow-state-eval-v1.ts').owner = 'T5';
  }, /SCOPE_OWNER_MANIFEST_MISMATCH/);
  expectReject('unset owner label rejected', d => {
    d.exactCandidatePaths.find(x => x.path === 'package.json').owner = 'UNASSIGNED';
  }, /SCOPE_OWNER_MANIFEST_MISMATCH/);
  expectReject('extra unlisted path', d => d.exactCandidatePaths.push({
    path: 'src/unknown-unauthorized-entry.ts', candidateSHA256: 'a'.repeat(64),
  }), /SCOPE_PATH_SET_MISMATCH/);
  expectReject('missing listed path', d => { d.exactCandidatePaths.pop(); },
    /SCOPE_PATH_SET_MISMATCH/);
  expectReject('tampered file digest', d => {
    d.exactCandidatePaths[0].candidateSHA256 = 'b'.repeat(64);
  }, /SCOPE_SOURCE_SHA_MISMATCH/);
  expectReject('pretend release authorized', d => {
    d.releaseRestrictions.releaseAuthorized = true;
  }, /SCOPE_FALSE_RELEASE_AUTHORIZATION/);
  expectReject('pretend Preview grant', d => {
    d.releaseRestrictions.protectedPreviewGrant = true;
  }, /SCOPE_FALSE_RELEASE_AUTHORIZATION/);
  expectReject('wrong main head', d => {
    d.canonicalMain.head = 'a'.repeat(40);
  }, /SCOPE_CANONICAL_HEAD_DRIFT/);
  expectReject('wrong candidate SHA', d => {
    d.releaseCandidate.head = 'a'.repeat(40);
  }, /SCOPE_CANDIDATE_ROOT_HEAD_OR_CLEANLINESS_INVALID/);
  expectReject('dirty source branch cannot pose as sealed candidate', d => {
    d.releaseCandidate.root = '/private/tmp/aqua-t6-scoped-release-registrar-20261213';
  }, /SCOPE_CANDIDATE_ROOT_HEAD_OR_CLEANLINESS_INVALID/);
  expectReject('unreviewed source cannot be candidate-only evidence', d => {
    const item = d.exactCandidatePaths.find(x => !x.sameAsMain);
    item.owner = 'UNASSIGNED';
  }, /SCOPE_OWNER_MANIFEST_MISMATCH/);
  expectReject('incorrect byte parity count', d => {
    d.releaseCandidate.byteEqualMain = 100;
  }, /SCOPE_SUMMARY_COUNTS_MISMATCH/);
  expectReject('schema confusion', d => {
    d.schema = 'UNKNOWN_RELEASE_SCHEMA';
  }, /SCOPE_MANIFEST_SCHEMA_UNSUPPORTED/);
  assert.notEqual(verifyAquaChatTaskOwnership('T6',
    ['scripts/arbitrary-owner-less-file.mjs']).length, 0);

  assert.equal(execFileSync('git', ['rev-parse', 'HEAD'], {
    cwd: mainRoot, encoding: 'utf8',
  }).trim(), originalMainHead);
  assert.equal(sha(readFileSync(join(mainRoot, BASELINE))), sha(oldBaseline));
  assert.equal(sha(readFileSync(join(mainRoot, 'scripts/aqua-authority-preflight.mjs'))), sha(oldAuthority));
  assert.equal(sha(readFileSync(join(mainRoot, '.ai/consolidation/AQUA_AUTHORITY_TASK_RECEIPT.json'))), sha(oldReceipt));
  console.log('AQUA_SCOPED_RELEASE_VERIFIER_QA', JSON.stringify({
    positive: 1, negative: 16, sourceOnlyPaths: 145, evidenceOnlyPaths: 4,
    mainSourceUnmodified: true, canonicalBaselineUnmodified: true,
    noReleasePermission: true, candidate: result.candidateHead,
  }));
} finally {
  rmSync(tmp, { recursive: true });
}
}
