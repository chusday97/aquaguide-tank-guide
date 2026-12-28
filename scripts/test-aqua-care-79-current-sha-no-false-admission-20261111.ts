import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const d='evals/aquarium-qa/';
const packet=JSON.parse(readFileSync(d+'AQUA_CARE_07_19_24_CURRENT_SHA_79_SCIENCE_REVIEW_PACKET_20261111.json','utf8'));
const original=JSON.parse(readFileSync(d+'AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW_20261111.json','utf8'));
const pre=JSON.parse(readFileSync(d+'AQUA_CARE_THREE_SAFETY_WORDING_POSTCHANGE_REAUDIT_20261111.json','utf8'));
const current=new Map(buildCareClaimReviewQueue().map(x=>[x.actionId,x]));
const oldIds=new Set(original.rows.map((x:any)=>x.id));
const stale=new Set(pre.historicScoresNowInvalid.map((x:any)=>x.claimId));
const seen=new Set<string>();
assert.equal(packet.summary.claims,79);
assert.equal(packet.summary.actions,17);
assert.equal(packet.summary.missingOriginalExcerpt,40);
assert.equal(packet.summary.highPriorityQualifiedReviewQueue,23);
let replaced=0;
for(const x of packet.rows){
 assert.ok(!seen.has(x.claimId));seen.add(x.claimId);
 assert.ok(x.status==='HOLD'&&x.scientificDecision==='NOT_REVIEWED');
 assert.equal(x.qualifiedReviewer,null);assert.equal(x.copyrightLicenseApproved,false);
 assert.equal(x.deterministicActionPermission,false);assert.equal(x.eligibleForRagReviewed,false);
 const now=current.get(x.actionId);
 assert.ok(now);assert.equal(now.guideSha256,x.currentGuideSha256);
 assert.equal(now.actionTextSha256,x.currentActionSha256);
 for(const v of x.evidence){assert.match(v.url,/^https:\/\//u);assert.match(v.originalBodySha256,/^[a-f0-9]{64}$/u);}
 if(x.sourceSet==='modified_six_current_action')replaced++;
 else{
  assert.ok(oldIds.has(x.claimId));assert.ok(!stale.has(x.claimId),
   'stale pre-revision score copied into current science packet '+x.claimId);
 }
}
assert.equal(replaced,24);
assert.equal(seen.size,79);
const units=canonicalAquariumRetrievalIndex.filter(x=>['care_action','care_guide_summary'].includes(x.metadata.corpus));
assert.equal(units.length,237);assert.ok(units.every(x=>x.metadata.reviewStatus==='pending'));
console.log('AQUA_CARE_79_CURRENT_SHA_QUALITY_AND_ADMISSION_FAILCLOSED_PASS',
 JSON.stringify({claims:79,currentModified24:replaced,carePending:237,expertApprovals:0,missingSources:40}));
