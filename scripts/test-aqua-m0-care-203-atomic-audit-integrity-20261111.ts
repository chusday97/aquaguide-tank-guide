import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
const p='evals/aquarium-qa/';
const led=JSON.parse(readFileSync(p+'AQUA_CARE_203_ACTION_ATOMIC_REVIEW_LEDGER_20261111.json','utf8'));
const proof=JSON.parse(readFileSync(p+'AQUA_CARE03_ATOMIC_ORIGINAL_EXCERPT_PROOFS_20261111.json','utf8'));
const triage=JSON.parse(readFileSync(p+'AQUA_CARE03_ATOMIC_MACHINE_CLAIM_TRIAGE_20261111.json','utf8'));
const queue=buildCareClaimReviewQueue();
assert.equal(led.summary.topics,34);
assert.equal(led.summary.actions,203);
assert.equal(queue.length,203);
assert.equal(led.summary.draftClauses,520);
assert.equal(led.summary.preExistingEditorialAtomicClauses,22);
assert.equal(led.summary.mechanicallySplitRequireEditor,498);
assert.equal(led.summary.unreviewedActions,203);
assert.equal(led.summary.reviewedAndPermittedActions,0);
assert.equal(led.rows.filter((r:any)=>r.priorityBatch).length,23);
assert.equal(led.rows.filter((r:any)=>r.finalActionDecision==='HOLD').length,203);
const byId=new Map(queue.map(r=>[r.actionId,r]));
for(const row of led.rows){
 const original=byId.get(row.actionId);
 assert.ok(original);
 assert.equal(row.actionTextSha256,original.actionTextSha256);
 assert.equal(row.guideSha256,original.guideSha256);
 assert.ok(row.draftAtomicClauses.length);
 assert.ok(row.sourceAvailability.some((r:any)=>r.reachable));
 for(const part of row.draftAtomicClauses){
  assert.equal(part.finalDecision,'HOLD');
  assert.equal(part.scienceReviewer,null);
  assert.equal(part.scienceReviewedAt,null);
 }
}
const claims=proof.rows;
assert.equal(claims.length,22);
assert.equal(claims.filter((x:any)=>x.quotePresentInCurrentOriginal).length,21);
assert.equal(claims.filter((x:any)=>!x.quotePresentInCurrentOriginal).length,1);
assert.equal(triage.rows.length,22);
assert.deepEqual(triage.summary,{atomicClaims:22,direct:8,partial:12,
 insufficient:2,contradicted:0,expertApproved:0,publishable:0});
assert.ok(triage.rows.every((x:any)=>!x.professionalSignoff&&!x.commercialLicenseApproved
 &&!x.operationApproved&&!x.answerDirectlyCitableAsReviewed));
const expected=new Map(proof.rows.map((x:any)=>[x.claimId,x]));
for(const row of triage.rows){
 const source=expected.get(row.claimId) as any;
 assert.ok(source);
 if(row.machineVerdict==='direct')assert.equal(source.quotePresentInCurrentOriginal,true);
 if(source.scopeWarning)assert.notEqual(row.machineVerdict,'direct');
}
const originalHash=createHash('sha256').update(readFileSync(p+'m0-care03-atomic-claim-review.v1.json')).digest('hex');
assert.equal(proof.atomicPacketSha256,originalHash);
console.log('AQUA_34_203_SOURCE_TO_ATOMIC_CLAIM_AUDIT_INTEGRITY_PASS',JSON.stringify({
 topics:34,actions:203,atomicDraft:520,care03Original22:22,quoteMatched21:21,
 machineOnly:triage.summary,expertApproved:0,allActionsHold:true}));
