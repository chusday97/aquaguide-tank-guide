import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { projectCompatibilityFieldReviewInbox, readCompatibilityFieldReviewInbox } from '../apps/api/src/compatibility-field-review-inbox';

const source = resolve('apps/api/src/compatibility-field-review-inbox.ts');
const queue = resolve('evaluation/product/compatibility-research-review-queue.v1.json');
const sha = (bytes: Buffer) => createHash('sha256').update(bytes).digest('hex');
const sourceSha = '368128a23478d1037071a281cebc5b08a0e06fd7a5059362b2408d629a802756';
const queueSha = '4d7378294dbf67069347a81879f72e113ab00cc1167abb7a2fa0b673795b35be';
assert.equal(sha(readFileSync(source)), sourceSha);
assert.equal(sha(readFileSync(queue)), queueSha);

const root = JSON.parse(readFileSync(queue, 'utf8'));
assert.equal(root.promotionAllowed, false);
assert.equal(root.writesAuthority, false);
assert.equal(root.rawSourceTextCommitted, false);
assert.equal(root.items.length, 1);
const projected = projectCompatibilityFieldReviewInbox(root);
assert.deepEqual(readCompatibilityFieldReviewInbox(), projected);
assert.deepEqual(Object.keys(projected).sort(), [
  'taskId','speciesId','scientificName','field','queue','proposedValue','sources',
  'scientificSignoff','rightsSignoff','evidenceScope','sourceState',
  'approvalEnabled','writesAuthority','writesPairRules',
].sort());
assert.deepEqual(projected.sources.map(x => Object.keys(x).sort()), [
  ['id','title','publisher','url','contentSha256'].sort(),
  ['id','title','publisher','url','contentSha256'].sort(),
]);
assert.equal(projected.taskId, 'research-review-6a61099631b78e794b23');
assert.equal(projected.speciesId, 'sp_0458');
assert.equal(projected.scientificName, 'Kryptopterus vitreolus');
assert.deepEqual(projected.proposedValue, {mode:'group',minimumGroupSize:null});
assert.equal(projected.scientificSignoff, 'pending');
assert.equal(projected.rightsSignoff, 'pending');
assert.equal(projected.sourceState, 'local_review_manifest_not_live_db_approval');
assert.equal(projected.evidenceScope, 'conspecific_schooling_only');
assert.equal(projected.approvalEnabled, false);
assert.equal(projected.writesAuthority, false);
assert.equal(projected.writesPairRules, false);
assert.equal(projected.sources.length, 2);
assert.deepEqual(projected.sources.map(x => x.contentSha256).sort(),
  root.items[0].verifiedSources.map((x: {contentSha256:string}) => x.contentSha256).sort());

const negativeCases: Array<[string, (x:any)=>void]> = [
 ['invalid kind',x=>{x.kind='published_research';}],
 ['root promotion',x=>{x.promotionAllowed=true;}],
 ['root authority write',x=>{x.writesAuthority=true;}],
 ['raw source committed',x=>{x.rawSourceTextCommitted=true;}],
 ['zero tasks',x=>{x.items=[];}],
 ['duplicate tasks',x=>{x.items.push(structuredClone(x.items[0]));}],
 ['wrong task',x=>{x.items[0].id='wrong';}],
 ['wrong scientific name',x=>{x.items[0].scientificName='wrong';}],
 ['wrong species',x=>{x.items[0].catalogObjects[0].speciesId='sp_0001';}],
 ['multiple catalog objects',x=>{x.items[0].catalogObjects.push({speciesId:'sp_0002'});}],
 ['wrong queue',x=>{x.items[0].queue='published';}],
 ['human approval bypass',x=>{x.items[0].requiresHumanReview=false;}],
 ['item promotion',x=>{x.items[0].promotionAllowed=true;}],
 ['item authority write',x=>{x.items[0].writesAuthority=true;}],
 ['zero fields',x=>{x.items[0].fieldCandidates=[];}],
 ['wrong field',x=>{x.items[0].fieldCandidates[0].field='tank_size';}],
 ['wrong social mode',x=>{x.items[0].fieldCandidates[0].proposedValue.mode='solitary';}],
 ['experimental group misread as minimum',x=>{x.items[0].fieldCandidates[0].proposedValue.minimumGroupSize=16;}],
 ['extra source',x=>{x.items[0].verifiedSources.push(structuredClone(x.items[0].verifiedSources[0]));}],
 ['missing source',x=>{x.items[0].verifiedSources.pop();}],
 ['duplicate source id',x=>{x.items[0].verifiedSources[1].id=x.items[0].verifiedSources[0].id;}],
 ['source sha altered',x=>{x.items[0].verifiedSources[0].contentSha256='0'.repeat(64);}],
 ['source URL altered',x=>{x.items[0].verifiedSources[0].url='https://example.invalid/different';}],
 ['unknown source id',x=>{x.items[0].verifiedSources[0].id='unknown-source';}],
 ['empty title',x=>{x.items[0].verifiedSources[0].title=' ';}],
 ['empty publisher',x=>{x.items[0].verifiedSources[0].publisher=' ';}],
 ['rights reason absent',x=>{x.items[0].reasonCodes=x.items[0].reasonCodes.filter((z:string)=>z!=='source_record_rights_unverified');}],
 ['scientific reason absent',x=>{x.items[0].reasonCodes=x.items[0].reasonCodes.filter((z:string)=>z!=='scientific_scope_independent_review_pending');}],
];
for (const [name, mutate] of negativeCases) {
 const changed=structuredClone(root);
 mutate(changed);
 assert.throws(()=>projectCompatibilityFieldReviewInbox(changed),/RESEARCH_REVIEW_/, 'must reject '+name);
}
const injected=structuredClone(root);
injected.secretFilePath='/private/unpublished/never-export';
injected.items[0].internalImportId='private-never-export';
injected.items[0].verifiedSources[0].internalResearchNote='hidden-never-export';
const safe=projectCompatibilityFieldReviewInbox(injected);
assert.deepEqual(safe, projected);
assert.ok(!JSON.stringify(safe).includes('never-export'));

const cwd=process.cwd();
try {
 process.chdir('/private/tmp');
 assert.throws(()=>readCompatibilityFieldReviewInbox(),/RESEARCH_REVIEW_MANIFEST_UNAVAILABLE/);
} finally { process.chdir(cwd); }

const admin=readFileSync(resolve('apps/api/src/routes/admin.ts'),'utf8');
const routes=readFileSync(resolve('apps/api/src/routes/admin-compatibility.ts'),'utf8');
assert.match(admin,/adminRouter\.use\(requireAuth,\s*requireAdmin\)/);
assert.match(admin,/adminRouter\.use\('\/compatibility',\s*adminCompatibilityRouter\)/);
assert.match(routes,/adminCompatibilityRouter\.get\('\/research-field-review'/);
assert.match(routes,/readCompatibilityFieldReviewInbox\(/);
assert.equal(sha(readFileSync(source)),sourceSha);
assert.equal(sha(readFileSync(queue)),queueSha);
console.log(JSON.stringify({
 task:'T2-ADMIN_INBOX_READONLY_SOURCE_QA-01',result:'PASS',
 sourceSha256:sourceSha,queueSha256:queueSha,positive:1,
 negative:negativeCases.length,privateFieldStrip:1,missingManifestFailClosed:1,
 adminMiddlewareStaticGuard:'PASS',real403:'NOT_TESTED',real200:'NOT_TESTED',
 scienceApproval:false,rightsApproval:false,publishApproval:false,
}));
