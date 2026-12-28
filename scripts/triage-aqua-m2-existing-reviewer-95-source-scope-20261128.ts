/** One-pass diagnostic of all 95 original M2 direct-field cases; special
 * source relevance holds for existing 8 drafts are EXCEPTIONS, not default
 * one-species-at-a-time research. Does not make new independent Reviewer tasks.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
const read=(f:string)=>JSON.parse(readFileSync(f,'utf8'));
const parent=read('evaluation/product/aqua-m2-full-308-batch-20261128.json');
const routed=read('evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json');
const original=parent.originalReviewerFieldCandidates;
assert.equal(parent.summary.fish,308);
assert.equal(original.length,95);
assert.equal(routed.entries.length,95);
const routeByKey=new Map(routed.entries.map((r:any)=>[r.fieldKey,r]));
const taxonomicNeeds=parent.summary.unreadyBreakdown;
const scientificScopeExceptions:Record<string,{code:string;fact:string;officialUrl:string}>={
 'm2-springer-2024-sphaerichthys-captive-breeding':{
   code:'PRIMARY_RESEARCH_IS_PATERNAL_MOUTHBROODING_NOT_GROUP_MINIMUM',
   fact:'Original article tests male mouthbrooding and sexual dimorphism, not minimum schooling/group count',
   officialUrl:'https://link.springer.com/article/10.1007/s10641-024-01530-5',
 },
 'm2-peerj-15503-semaprochilodus-wild-shoal':{
   code:'PRIMARY_RESEARCH_IS_POPULATION_GENETICS_NOT_SHOALING',
   fact:'DOI 10.7717/peerj.15503 analyzes mtDNA/microsatellites, not observed shoaling minimum',
   officialUrl:'https://pubmed.ncbi.nlm.nih.gov/37361032/',
 },
};
const classify=(field:any,source:any,route:any)=>{
 const matched=route.sources.find((r:any)=>r.sourceId===source.id);
 assert.ok(matched,'original field citation must appear in canonical reviewer route');
 if(matched.status==='READY_FOR_EXISTING_REVIEWER')
  return {stage:'SOURCE_QUALIFIED_ORIGINAL_REVIEWER_NOT_APPROVED',
    reasonCode:'FINAL_INDEPENDENT_SCIENCE_AND_RECORD_RIGHTS_REQUIRED'};
 if(scientificScopeExceptions[source.id])
  return {stage:'SOURCE_CLAIM_NOT_RELEVANT_TO_REQUIRED_FIELD',
    reasonCode:scientificScopeExceptions[source.id].code};
 if(source.id==='m2-zenodo-17141691-h-herbertaxelrodi-shoaling')
  return {stage:'EXPERIMENT_OBSERVATION_ORIGINAL_PROOF_HOLD',
    reasonCode:'EXPERIMENT_GROUP_N16_NOT_A_HUSBANDRY_MINIMUM'};
 if(source.id.includes('tankmatechecker'))
  return {stage:'UPSTREAM_LICENSE_LINEAGE_HOLD',
    reasonCode:'SOURCE_CLAIM_CC_BY_WITH_UNVERIFIED_NONCOMMERCIAL_UPSTREAM'};
 if(source.id.includes('aquariumhq'))
  return {stage:'CC0_EDITORIAL_ORIGINAL_AND_UPSTREAM_RIGHTS_HOLD',
    reasonCode:'OWN_EDITORIAL_CC0_CLAIM_NOT_SOURCE_SPECIFIC_AUTHORIZED_HUSBANDRY_EVIDENCE'};
 return {stage:'EXACT_SOURCE_RECORD_RIGHTS_ORIGINAL_PROOF_HOLD',
    reasonCode:source.licenseClaim?'OPEN_CLAIM_WITHOUT_ORIGINAL_VERBATIM':'PUBLISHER_LICENSE_OR_FIELD_SCOPE_NOT_VERIFIED'};
};
const work=original.map((r:any)=>{
 const key=r.speciesId+'/'+r.field;
 const routedRow=routeByKey.get(key) as any;
 assert.ok(routedRow&&routedRow.fieldReviewLane===r.lane);
 const sources=r.sourceLinks.map((source:any)=>{
  const c=classify(r,source,routedRow);
  return {
   sourceId:source.id,sourceUrl:source.url,licenseClaim:source.licenseClaim,
   ...c,
   publisherRelevanceException:scientificScopeExceptions[source.id]??null,
   independentScienceFinallyApproved:false,recordRightsFinallyApproved:false,
   mayApprove:false,mayAddFish:false,mayInferMinimumGroupCount:false,
  };
 });
 const statuses=sources.map((x:any)=>x.stage);
 return {
  speciesId:r.speciesId,scientificName:r.scientificName,field:r.field,
  fieldKey:key,existingReviewLane:r.lane,
  sourceCount:sources.length,sources,
  hasQualifiedReviewerInput:statuses.includes('SOURCE_QUALIFIED_ORIGINAL_REVIEWER_NOT_APPROVED'),
  hasKnownSourceClaimMismatch:statuses.includes('SOURCE_CLAIM_NOT_RELEVANT_TO_REQUIRED_FIELD'),
  holdType:r.lane==='no_review'?'BATCH_EXACT_OPEN_SOURCE_DISCOVERY':
   r.lane==='reviewed_unknown'?'BATCH_ONLY_IF_NEW_SOURCE_EVIDENCE':
   'ORIGINAL_REVIEWER_SOURCE_SCIENCE_RIGHTS',
  nextStep:r.nextStep,
  mayApprove:false,mayProducePositiveCompatibility:false,
 };
});
const drafts=work.filter(x=>x.existingReviewLane==='draft');
const knownMismatch=drafts.filter(x=>x.hasKnownSourceClaimMismatch);
assert.equal(work.length,95);
assert.equal(drafts.length,9);
assert.equal(knownMismatch.length,2);
assert.equal(drafts.filter(x=>x.hasQualifiedReviewerInput).length,1);
assert.equal(drafts.reduce((a,x)=>a+x.sourceCount,0),10);
assert.equal(work.filter(x=>x.existingReviewLane==='no_review').length,61);
assert.equal(work.filter(x=>x.existingReviewLane==='reviewed_unknown').length,25);
assert.equal(work.filter(x=>x.mayApprove).length,0);
const summary={
 fish:308,coreFields:8,coreFieldSlots:2464,identityOrDomainHold:taxonomicNeeds.identityOrDomain,
 variantScopeHold:taxonomicNeeds.variantScope,directScientificGapFields:95,
 directScientificNoReview:61,directScientificUnknown:25,directScienceDrafts:9,
 firstQualifiedDraftFieldCount:1,firstQualifiedExactSourceTasks:2,
 remainingDraftFieldsHeld:8,reviewedExistingDraftSourceCitationCount:10,
 mismatchExistingSourceToFieldClaims:2,rightsOrOriginalSourceHolds:6,
 fullDirectFieldApprovalNetNew:0,newReviewerQueues:0,paidModelCalls:0,
};
const out={
 schemaVersion:1,kind:'AQUA_M2_95_CANONICAL_REVIEWER_EVIDENCE_BATCH_STATUS',
 asOf:'2026-11-28',sourceBaseline:'evaluation/product/aqua-m2-full-308-batch-20261128.json',
 reviewerBatch:'evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json',
 summary,work,scopeExceptions:knownMismatch.map(x=>({
  fieldKey:x.fieldKey, sources:x.sources.filter(s=>s.publisherRelevanceException!==null),
  nextAction:'Do not review as group-size field. Reuse original reviewer for provenance-scoped appropriate research only; require new directly relevant original evidence for social_behavior.',
 })),
 noAutomaticApproval:true,doesNotWriteReviewerLedger:true,doesNotCopyProviderContent:true,
};
writeFileSync('evaluation/product/aqua-m2-existing-reviewer-95-source-scope-triage-20261128.json',JSON.stringify(out,null,2)+'\n');
console.log('AQUA_M2_FULL_308_REVIEWER_EVIDENCE_SOURCE_TRIAGE_PASS',JSON.stringify(summary));
