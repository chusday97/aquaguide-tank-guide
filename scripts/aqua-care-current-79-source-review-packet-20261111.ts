/**
 * Current-SHA audit consolidation for care07/19/24.
 * 24 revised claim candidates + 42 previously insufficient + 13 previously partial.
 * Does not turn machine/source-scope evidence into professional clearance.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {buildCareClaimReviewQueue} from './aqua-rag-m0-care-claim-review-queue';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const dir='evals/aquarium-qa/';
const revised=JSON.parse(readFileSync(dir+'AQUA_CARE_REVISED_SIX_ATOMIC_ORIGINAL_CONTEXT_REVIEW_20261111.json','utf8'));
const group42=JSON.parse(readFileSync(dir+'AQUA_CARE_POSTEDIT_42_CONTEXT_SCOPE_SECOND_PASS_20261111.json','utf8'));
const group13=JSON.parse(readFileSync(dir+'AQUA_CARE_POSTEDIT_UNCHANGED_13_PARTIAL_CONTEXT_REVIEW_20261111.json','utf8'));
const atoms=JSON.parse(readFileSync(dir+'AQUA_CARE_07_19_24_ANCHORED_ATOMIC_REVIEW_20261111.json','utf8'));
const canonical=new Map(buildCareClaimReviewQueue().map(x=>[x.actionId,x]));
const oldAtoms=new Map(atoms.rows.map((x:any)=>[x.id,x]));
const out:any[]=[];
function add(raw:any,group:string,id:string,actionId:string,claim:string,guideSha:string,actionSha:string,
 state:string,refs:any[],risk:string,reason:string){
 const live=canonical.get(actionId);
 assert.ok(live,'missing actual action '+actionId);
 assert.equal(live.actionTextSha256,actionSha,'stale action SHA '+id);
 assert.equal(live.guideSha256,guideSha,'stale guide SHA '+id);
 assert.ok(['care_07','care_19','care_24'].includes(live.topicId));
 assert.ok(claim.length>=4);
 assert.ok(Array.isArray(refs));
 const evidence=refs.map((x:any)=>{
  const url=x.url??x.sourceUrl;
  const sha=x.sha256??x.originalBodySha256??x.sourcePageSha256;
  assert.ok(url?.startsWith('https://'),id+' untrusted source URL');
  assert.ok(/^[a-f0-9]{64}$/u.test(sha),id+' invalid source SHA');
  return{id:x.id,url,originalBodySha256:sha,
   boundedContext:x.context??x.boundedPublisherContext??x.excerpt??null};
 });
 out.push({
  claimId:id,sourceSet:group,topicId:live.topicId,actionId,
  currentGuideSha256:guideSha,currentActionSha256:actionSha,
  revisedAtomicStatement:claim,sourceContextCoverage:state,
  evidence,sourceGapOrRestriction:reason,
  reviewerPriority:['medication','electrical','diagnosis','livestock'].includes(risk)?'high':'normal',
  qualifiedReviewer:null,scientificDecision:'NOT_REVIEWED',
  copyrightLicenseApproved:false,deterministicActionPermission:false,
  eligibleForRagReviewed:false,publishable:false,status:'HOLD'
 });
}
assert.equal(revised.rows.length,24);
for(const x of revised.rows)add(x,'modified_six_current_action',x.id,x.actionId,x.claim,
 x.currentGuideSha256,x.currentActionSha256,x.evidenceClass,x.evidence,x.risk,x.evidenceGaps);
assert.equal(group42.rows.length,42);
for(const x of group42.rows){
 const atom=oldAtoms.get(x.id) as any;
 assert.ok(atom);
 add(x,'unchanged_actions_previous_insufficient',x.id,atom.actionId,x.originalText,
  x.currentGuideSha256,x.currentActionSha256,x.editorialScopeVerdict,
  [...x.originalEvidence,...x.addedRiskEvidence],atom.risk,x.correction??x.sourceGap);
}
assert.equal(group13.results.length,13);
for(const x of group13.results){
 const atom=oldAtoms.get(x.id) as any;
 assert.ok(atom);
 add(x,'unchanged_actions_previous_partial',x.id,x.actionId,x.statement,
  x.currentGuideSha256,x.currentActionSha256,x.machineSourceScopeScore,
  x.matchedSources,atom.risk,x.missingConditions);
}
assert.equal(out.length,79);
const ids=new Set(out.map(x=>x.claimId));
assert.equal(ids.size,79);
assert.equal(new Set(out.map(x=>x.actionId)).size,17);
const care=canonicalAquariumRetrievalIndex.filter(x=>['care_action','care_guide_summary'].includes(x.metadata.corpus));
assert.equal(care.length,237);
assert.ok(care.every(x=>x.metadata.reviewStatus==='pending'));
assert.ok(out.every(x=>x.status==='HOLD'&&!x.publishable&&!x.eligibleForRagReviewed
  &&!x.deterministicActionPermission&&x.qualifiedReviewer===null));
const reviewNeeded=out.filter(x=>x.reviewerPriority==='high');
const summary={
 topics:3,actions:17,claims:79,
 modifiedActionClaims:24,unchangedEarlierInsufficient:42,unchangedEarlierPartial:13,
 withAtLeastOneOriginalExcerpt:out.filter(x=>x.evidence.length>0).length,
 missingOriginalExcerpt:out.filter(x=>x.evidence.length===0).length,
 highPriorityQualifiedReviewQueue:reviewNeeded.length,
 allActionsStatus:'HOLD',scientificApprovals:0,licensesApproved:0,
 authorizedActions:0,careGuideUnitsStillPending:237
};
const file=dir+'AQUA_CARE_07_19_24_CURRENT_SHA_79_SCIENCE_REVIEW_PACKET_20261111.json';
writeFileSync(file,JSON.stringify({schema:1,
 stage:'CURRENT_VERSION_REVIEW_READY_NOT_APPROVED',
 sourceScope:'bounded original publisher excerpts; independent professional verification mandatory',
 summary,rows:out},null,2));
const lines=[
 '# Aqua Care 07/19/24 — Current-version professional science review packet',
 '',
 '**This packet is NOT a completed scientific review.** All 79 claims and all 17 Care actions remain HOLD.',
 '',
 '| Audit property | Number |','|---|---:|',
 ...Object.entries(summary).filter(([,v])=>typeof v==='number').map(([k,v])=>'| '+k+' | '+v+' |'),
 '',
 'Every record includes current guide/action SHA, applicable source excerpts and missing conditions.',
 'Previous 24 machine verdicts tied to changed action text were INVALIDATED and replaced by a new evidence packet.',
 'The UV-C false contradiction is corrected in the 42-claim source-scope record; source material about an enclosed immersion-rated clarifier does not contradict prohibition on exposed UV lamps.',
 'The 13 prior partially-supported claims were rescored against publisher excerpt context with the current guide SHA.',
 '',
 'Professional reviewer must: verify full source paragraphs and scope, check species/system context, assess clinical and device safety, check commercial rights, sign identity/date; a separate deterministic operation-permission gate remains mandatory.',
 'No original website article is copied in full.',
 '',
 'Machine-readable review packet: '+file
];
writeFileSync(dir+'AQUA_CARE_07_19_24_CURRENT_SHA_79_SCIENCE_REVIEW_PACKET_20261111.md',
 lines.join('\n')+'\n');
console.log('AQUA_CARE_79_CURRENT_SHA_REVIEW_PACKET_PASS',JSON.stringify(summary));
