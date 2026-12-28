import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  projectCompatibilityFieldReviewInbox, readCompatibilityFieldReviewInbox,
} from '../apps/api/src/compatibility-field-review-inbox';

const original = JSON.parse(readFileSync('evaluation/product/compatibility-research-review-queue.v1.json','utf8'));
const view = readCompatibilityFieldReviewInbox();
assert.equal(view.taskId,'research-review-6a61099631b78e794b23');
assert.equal(view.speciesId,'sp_0458');
assert.equal(view.queue,'field_review');
assert.equal(view.scientificSignoff,'pending');
assert.equal(view.rightsSignoff,'pending');
assert.equal(view.approvalEnabled,false);
assert.equal(view.writesAuthority,false);
assert.equal(view.writesPairRules,false);
assert.equal(view.proposedValue.minimumGroupSize,null);
assert.equal(view.sources.length,2);
assert.equal(view.sourceState,'local_review_manifest_not_live_db_approval');
assert.equal(JSON.stringify(view).includes('candidateId'),false);
assert.equal(JSON.stringify(view).includes('/Users/chuchu/'),false);
assert.equal(JSON.stringify(view).includes('sourceRowId'),false);

for (const mutate of [
 (j: any) => {j.items[0].queue='source_snapshot_retry';},
 (j: any) => {j.items[0].requiresHumanReview=false;},
 (j: any) => {j.items[0].promotionAllowed=true;},
 (j: any) => {j.items[0].fieldCandidates[0].proposedValue.minimumGroupSize=5;},
 (j: any) => {j.items[0].reasonCodes = j.items[0].reasonCodes.filter((x: string)=>x!=='source_record_rights_unverified');},
 (j: any) => {j.items[0].verifiedSources[0].contentSha256='forged';},
 (j: any) => {j.items[0].verifiedSources[0].url='javascript:alert(1)';},
 (j: any) => {j.items[0].catalogObjects[0].speciesId='sp_0470';},
 (j: any) => {j.items.push(j.items[0]);},
]) {
 const copy = structuredClone(original);
 mutate(copy);
 assert.throws(() => projectCompatibilityFieldReviewInbox(copy),/RESEARCH_REVIEW_/);
}
const routeSource = readFileSync('apps/api/src/routes/admin-compatibility.ts','utf8');
const authSource = readFileSync('apps/api/src/routes/admin.ts','utf8');
assert.match(routeSource,/adminCompatibilityRouter\.get\('\/research-field-review'/);
assert.match(routeSource,/readCompatibilityFieldReviewInbox\(/);
assert.match(authSource,/adminRouter\.use\(requireAuth, requireAdmin\)/);
const pageSource = readFileSync('src/pages/CompatibilityAdmin.tsx','utf8');
assert.match(pageSource,/data-testid="compatibility-field-review-inbox"/);
assert.match(pageSource,/scientificSignoff.*'pending'/);
assert.match(pageSource,/rightsSignoff.*'pending'/);
assert.doesNotMatch(pageSource,/approveFieldReviewInbox|publishFieldReviewInbox/);
console.log('AQUA_SP0458_EXISTING_ADMIN_READONLY_FIELD_REVIEW_PASS 1 task, 2 sources, 9 mutations denied');
