import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {careGuideVersionManifest} from '../src/data/careGuideVersionManifest.generated';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,careActionReviewRegistry} from '../src/data/careEvidence';

const packet=JSON.parse(readFileSync('evals/aquarium-qa/m0-care03-atomic-claim-review.v1.json','utf8'));
const prior=JSON.parse(readFileSync('evals/aquarium-qa/m0-care03-source-passages-candidate.v1.json','utf8'));
const guide=careGuideVersionManifest.care_03;
const topic=careTopicsData.find(x=>x.id==='care_03');
assert.ok(topic);
const actions=getCareActionEvidence(topic);
assert.equal(actions.length,6);
assert.equal(packet.caseId,'M0-01');
assert.equal(packet.guideId,'care_03');
assert.equal(packet.schemaVersion,1);
assert.equal(packet.manifest.textSha256,guide.textSha256);
assert.equal(packet.manifest.actionEvidenceSha256,guide.actionEvidenceSha256);
assert.deepEqual(packet.manifest,prior.manifest,'candidate and atomic packets must refer to the same exact source text');
assert.equal(guide.reviewStatus,'unverified');
assert.equal(guide.sourceReviewedAt,null);
assert.equal(packet.professionalSignoffComplete,false);
assert.equal(packet.productionReleaseEligible,false);
assert.equal(packet.actionReviewStatus,'pending');
assert.equal(Object.keys(packet.sources).length,4);
for(const item of Object.values(packet.sources) as any[]){
 assert.ok(item.url.startsWith('https://'));
 assert.ok(item.publisher && item.locators?.length>0);
}
assert.equal(packet.clauses.length,22);
assert.equal(new Set(packet.clauses.map((x:any)=>x.claimId)).size,22);
assert.deepEqual([...new Set(packet.clauses.map((x:any)=>x.actionId))].sort(),actions.map(x=>x.id).sort());
const candidateByAction=new Map(prior.candidates.map((x:any)=>[x.actionId,x]));
const allowedKeys=new Set(Object.keys(packet.sources));
const labels={direct_candidate:0,conditional_candidate:0,editorial_inference:0};
for(const item of packet.clauses){
 assert.ok(actions.some(x=>x.id===item.actionId),'new evidence packet must not invent an action '+item.actionId);
 assert.ok(/^C03-(I[123]|A[12]|N1)-\d{2}$/.test(item.claimId));
 assert.ok(item.claimZh && item.limits && item.sourceLocator);
 assert.ok(item.editorialEvidenceMapping in labels,'no invented authority tier');
 labels[item.editorialEvidenceMapping as keyof typeof labels]++;
 assert.equal(item.reviewDecision,'pending','the assistant cannot independently grant expert signoff');
 assert.equal(item.reviewer,null);
 assert.equal(item.reviewedAt,null);
 assert.equal(item.mayPromoteReviewStatus,false);
 for(const locator of item.sourceLocator.split(';')){
  const key=locator.trim().split(':',1)[0];
  assert.ok(allowedKeys.has(key),'unknown original source key '+key);
 }
}
assert.deepEqual(labels,{direct_candidate:16,conditional_candidate:5,editorial_inference:1});
for(const action of actions){
 assert.equal(action.reviewStatus,'draft');
 assert.equal(action.bindingStatus,'explicit_candidate');
 assert.equal(careActionReviewRegistry[action.id],undefined);
 assert.equal((candidateByAction.get(action.id) as any)?.admission,'pending');
}
// A clause may cite an original that is NOT yet even present in the
// older action-level candidate packet. Keep those distinct from accepted
// runtime source bindings; fail closed if the set changes without review.
const missingActionSourcePairs:string[]=[];
for(const action of actions){
 const originalPacketAction=candidateByAction.get(action.id) as any;
 const previouslyListed=new Set(originalPacketAction.publicSourceCandidates.map((s:any)=>s.url));
 const keys=[...new Set(packet.clauses.filter((x:any)=>x.actionId===action.id)
  .flatMap((x:any)=>x.sourceLocator.split(';').map((s:string)=>s.trim().split(':',1)[0])))];
 for(const key of keys){
  const original=packet.sources[String(key)];
  if(!previouslyListed.has(original.url))missingActionSourcePairs.push(action.id+'|'+key);
 }
}
assert.deepEqual(missingActionSourcePairs.sort(),[
 'care_03:immediate:2|AU','care_03:immediate:2|MERCK_MGMT',
 'care_03:immediate:3|AU','care_03:immediate:3|MERCK_ENV',
 'care_03:avoid:2|MERCK_MGMT','care_03:next:1|AU',
].sort(),'new claim-to-publisher mappings require separate candidate-record reconciliation');
console.log(JSON.stringify({gate:'M0_CARE03_ATOMIC_CLAIM_REVIEW',result:'PASS',actions:actions.length,
 claims:packet.clauses.length,sourceCandidates:Object.keys(packet.sources).length,
 categories:labels,reviewedActions:0,sourceReviewStatusesUnchanged:true,
 next:'Independent qualified human action-by-action signoff required; release BLOCKED'}));
