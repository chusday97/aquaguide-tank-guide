import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { projectCompatibilityFieldReviewInbox, readCompatibilityFieldReviewInbox } from '../apps/api/src/compatibility-field-review-inbox';

const queuePath='evaluation/product/compatibility-research-review-queue.v1.json';
const sourcePath='apps/api/src/compatibility-field-review-inbox.ts';
const digest=(bytes:Buffer)=>createHash('sha256').update(bytes).digest('hex');
const currentSHA='4d7378294dbf67069347a81879f72e113ab00cc1167abb7a2fa0b673795b35be';
const headSHA='2c626aaed0c753deb5871ee24f0a3785c6aa20e6f51c680b452871ef79187150';
const moduleSHA='368128a23478d1037071a281cebc5b08a0e06fd7a5059362b2408d629a802756';
assert.equal(digest(readFileSync(queuePath)),currentSHA);
assert.equal(digest(readFileSync(sourcePath)),moduleSHA);
const oldBytes=execFileSync('git',['show','HEAD:'+queuePath]);
assert.equal(digest(oldBytes),headSHA);
const older=JSON.parse(oldBytes.toString('utf8'));
const current=JSON.parse(readFileSync(queuePath,'utf8'));
assert.equal(older.items.length,0);
assert.equal(current.items.length,1);
assert.equal(current.promotionAllowed,false);
assert.equal(current.writesAuthority,false);
assert.equal(current.rawSourceTextCommitted,false);
assert.throws(()=>projectCompatibilityFieldReviewInbox(older),/RESEARCH_REVIEW_MANIFEST_UNSAFE/);
const projection=projectCompatibilityFieldReviewInbox(current);
assert.deepEqual(readCompatibilityFieldReviewInbox(),projection);
assert.equal(projection.taskId,'research-review-6a61099631b78e794b23');
assert.equal(projection.scientificSignoff,'pending');
assert.equal(projection.rightsSignoff,'pending');
assert.equal(projection.approvalEnabled,false);
assert.equal(projection.writesAuthority,false);
assert.equal(projection.writesPairRules,false);
assert.equal(projection.proposedValue.minimumGroupSize,null);
const encoded=JSON.stringify(projection);
const privateKeys=['researchHistory','researchKey','sourceReport','sourceQueue','nextResearch',
 'reasonCodes','rawSourceTextCommitted','catalogObjects','fieldCandidates',
 'privateImportRowId','sourceReportGeneratedAt','requestedGapFields'];
for(const key of privateKeys)
 assert.ok(!encoded.includes('"'+key+'"'),'must suppress private key '+key);
const originalCwd=process.cwd();
try {
 process.chdir(resolve('apps/api'));
 assert.deepEqual(readCompatibilityFieldReviewInbox(),projection);
 process.chdir('/private/tmp');
 assert.throws(()=>readCompatibilityFieldReviewInbox(),/RESEARCH_REVIEW_MANIFEST_UNAVAILABLE/);
} finally {process.chdir(originalCwd);}
const admin=readFileSync(resolve('apps/api/src/routes/admin.ts'),'utf8');
const route=readFileSync(resolve('apps/api/src/routes/admin-compatibility.ts'),'utf8');
assert.match(admin,/adminRouter\.use\(requireAuth,\s*requireAdmin\)/);
assert.match(admin,/adminRouter\.use\('\/compatibility',\s*adminCompatibilityRouter\)/);
assert.match(route,/adminCompatibilityRouter\.get\('\/research-field-review'/);
assert.match(route,/readCompatibilityFieldReviewInbox\(/);
assert.equal(digest(readFileSync(queuePath)),currentSHA);
assert.equal(digest(readFileSync(sourcePath)),moduleSHA);
console.log(JSON.stringify({
 task:'T2-PRIVATE_REVIEW_QUEUE_SERVER_READ_QA-01',
 result:'PASS_LOCAL_READ_ONLY_CONTRACT',
 currentQueue:{items:1,sha256:currentSHA,projected:'PENDING_ONLY'},
 headQueue:{items:0,sha256:headSHA,projected:'REJECTED_FAIL_CLOSED'},
 cwd:{root:'PASS',appsApiFallback:'PASS',unpackagedTmp:'FAIL_CLOSED'},
 suppressedPrivateKeys:privateKeys.length,authorityWrites:false,pairRuleWrites:false,
 scientificApproval:false,rightsApproval:false,adminMiddlewareStatic:'PASS',
 actual403:'NOT_TESTED',actual200:'NOT_TESTED',vercelRuntimePackaging:'NOT_VERIFIED'
}));
