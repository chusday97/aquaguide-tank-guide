/**
 * NEXT BATCH SCIENTIFIC QA invariants: exact current action anchors,
 * SHA match, source-page quote integrity, zero expert/license/action approval.
 */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const root='evals/aquarium-qa/';
const original=buildCareClaimReviewQueue();
const byAction=new Map(original.map(r=>[r.actionId,r]));
const normalized=JSON.parse(readFileSync(root+'AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW_20261111.json','utf8'));
const quotes=JSON.parse(readFileSync(root+'AQUA_CARE_07_19_24_ORIGINAL_PUBLISHER_SHORTQUOTE_PROOF_20261111.json','utf8'));
const q=quotes.results;
assert.equal(normalized.rows.length,79);
assert.equal(normalized.summary.anchorsExact,79);
assert.equal(normalized.summary.targetActions,17);
assert.equal(normalized.summary.reviewApproved,0);
assert.equal(quotes.summary.quoteCandidates,11);
assert.equal(quotes.summary.exactQuoteFound,11);
assert.equal(quotes.summary.sourcesVisited,9);
assert.equal(quotes.summary.bindingNewCandidates,4);
for(const v of q){
 assert.ok(v.matchedInCurrentPublisherPage,v.id);
 assert.ok(/^https:\/\//u.test(v.sourceUrl));
 assert.ok(/^[a-f0-9]{64}$/u.test(v.sourceSha256));
 assert.equal(v.professionalSignoff,false);
 assert.equal(v.licenseApproval,false);
 assert.equal(v.actionPermission,false);
}
const byId=new Map(q.map((v:any)=>[v.id,v]));
const actions=new Set<string>();
for(const c of normalized.rows){
 const origin=byAction.get(c.actionId)!;
 assert.ok(origin);
 assert.equal(origin.guideSha256,c.currentGuideSha256);
 assert.equal(origin.actionTextSha256,c.currentActionSha256);
 assert.ok(origin.actionText.includes(c.anchor));
 assert.ok(c.anchorVerified&&c.riskVerified);
 assert.equal(c.scientificApproval,false);
 assert.equal(c.licenseApproved,false);
 assert.equal(c.executionApproved,false);
 assert.equal(c.finalDecision,'HOLD');
 actions.add(c.actionId);
}
assert.equal(actions.size,17);
const triage=JSON.parse(readFileSync(root+'AQUA_CARE_07_19_24_SHORTQUOTE_MACHINE_TRIAGE_20261111.json','utf8'));
assert.equal(triage.results.length,79);
assert.equal(triage.summary.originalClaims,79);
assert.equal(triage.summary.independentScienceApproved,0);
assert.equal(triage.summary.productionApproved,0);
const seen=new Set<string>();
for(const claim of triage.results){
 assert.ok(!seen.has(claim.claimId),'duplicate triaged claim');
 seen.add(claim.claimId);
 assert.equal(claim.finalStatus,'HOLD');
 assert.equal(claim.independentlyExpertReviewed,false);
 assert.equal(claim.deterministicOperationAuthorized,false);
 assert.equal(claim.releaseApproved,false);
 assert.equal(claim.copyrightAndLicenseApproved,false);
 for(const id of claim.sourceQuoteIds){
  const s=byId.get(id) as any;
  assert.ok(s&&s.topicId===claim.topicId);
  assert.ok(claim.pages.some((p:any)=>p.id===id&&p.sha256===s.sourceSha256));
 }
 if(claim.machineOnlyVerdict==='direct')assert.ok(claim.pages.length>0,
  'no direct candidate without exact source-quote ID');
 if(claim.highRiskRequiresIndependentAuthority)
  assert.equal(claim.deterministicOperationAuthorized,false);
}
assert.equal(seen.size,79);
const care=canonicalAquariumRetrievalIndex.filter(unit=>
 ['care_action','care_guide_summary'].includes(unit.metadata.corpus));
assert.equal(care.filter(x=>x.metadata.corpus==='care_action').length,203);
assert.equal(care.filter(x=>x.metadata.corpus==='care_guide_summary').length,34);
assert.ok(care.every(x=>x.metadata.reviewStatus==='pending'),
 'source excerpt and AI triage cannot upgrade Care review authority');
console.log('AQUA_CARE_NEXT_BATCH_17_ACTIONS_79_CLAIMS_SCIENCE_HOLD_PASS',
 JSON.stringify({actions:actions.size,claims:seen.size,
  liveQuotes:q.length,verifiedSources:quotes.summary.sourcesVisited,
  machineVerdicts:triage.summary,approved:0}));
