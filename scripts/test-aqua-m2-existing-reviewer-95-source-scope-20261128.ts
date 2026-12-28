import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const report=read('evaluation/product/aqua-m2-existing-reviewer-95-source-scope-triage-20261128.json');
const original=read('evaluation/product/aqua-m2-full-308-batch-20261128.json');
const pipeline=read('evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json');
assert.equal(report.kind,'AQUA_M2_95_CANONICAL_REVIEWER_EVIDENCE_BATCH_STATUS');
assert.equal(report.summary.fish,308);
assert.equal(report.summary.coreFieldSlots,2464);
assert.equal(report.summary.identityOrDomainHold,728);
assert.equal(report.summary.variantScopeHold,370);
assert.equal(report.summary.directScientificGapFields,95);
assert.equal(report.summary.directScientificNoReview,61);
assert.equal(report.summary.directScientificUnknown,25);
assert.equal(report.summary.directScienceDrafts,9);
assert.equal(report.summary.firstQualifiedDraftFieldCount,1);
assert.equal(report.summary.firstQualifiedExactSourceTasks,2);
assert.equal(report.summary.remainingDraftFieldsHeld,8);
assert.equal(report.summary.reviewedExistingDraftSourceCitationCount,10);
assert.equal(report.summary.mismatchExistingSourceToFieldClaims,2);
assert.equal(report.summary.rightsOrOriginalSourceHolds,6);
assert.equal(report.summary.fullDirectFieldApprovalNetNew,0);
assert.equal(report.summary.newReviewerQueues,0);
assert.equal(report.summary.paidModelCalls,0);
assert.equal(report.work.length,95);
assert.equal(new Set(report.work.map((x:any)=>x.fieldKey)).size,95);
assert.equal(report.work.filter((x:any)=>x.existingReviewLane==='no_review').length,61);
assert.equal(report.work.filter((x:any)=>x.existingReviewLane==='reviewed_unknown').length,25);
assert.equal(report.work.filter((x:any)=>x.existingReviewLane==='draft').length,9);
assert.equal(report.work.filter((x:any)=>x.hasQualifiedReviewerInput).length,1);
assert.equal(report.work.filter((x:any)=>x.hasKnownSourceClaimMismatch).length,2);
const originalFields=new Set(original.originalReviewerFieldCandidates.map((x:any)=>x.speciesId+'/'+x.field));
const pipelineFields=new Set(pipeline.entries.map((x:any)=>x.fieldKey));
for(const x of report.work){
 assert.ok(originalFields.has(x.fieldKey),'must use original canonical field');
 assert.ok(pipelineFields.has(x.fieldKey),'must be part of original Reviewer batch');
 assert.equal(x.mayApprove,false);
 assert.equal(x.mayProducePositiveCompatibility,false);
 for(const src of x.sources){
  assert.equal(src.independentScienceFinallyApproved,false);
  assert.equal(src.recordRightsFinallyApproved,false);
  assert.equal(src.mayApprove,false);
  assert.equal(src.mayAddFish,false);
  assert.equal(src.mayInferMinimumGroupCount,false);
 }
}
const wrong=report.scopeExceptions;
assert.equal(wrong.length,2);
const byKey=new Map<string,{sources:Array<{
 reasonCode:string;publisherRelevanceException:{officialUrl:string}
}>}>(wrong.map((x:any)=>[x.fieldKey,x]));
assert.ok(byKey.has('sp_0060/social_behavior'));
assert.ok(byKey.has('sp_0061/social_behavior'));
assert.equal(byKey.get('sp_0060/social_behavior')?.sources[0]?.reasonCode,'PRIMARY_RESEARCH_IS_PATERNAL_MOUTHBROODING_NOT_GROUP_MINIMUM');
assert.equal(byKey.get('sp_0061/social_behavior')?.sources[0]?.reasonCode,'PRIMARY_RESEARCH_IS_POPULATION_GENETICS_NOT_SHOALING');
assert.equal(byKey.get('sp_0060/social_behavior')?.sources[0]?.publisherRelevanceException.officialUrl,'https://link.springer.com/article/10.1007/s10641-024-01530-5');
assert.equal(byKey.get('sp_0061/social_behavior')?.sources[0]?.publisherRelevanceException.officialUrl,'https://pubmed.ncbi.nlm.nih.gov/37361032/');
assert.ok(wrong.every((x:any)=>x.sources.every((s:any)=>s.mayApprove===false)));
const sp0458=report.work.find((x:any)=>x.fieldKey==='sp_0458/social_behavior');
assert.ok(sp0458.hasQualifiedReviewerInput);
assert.equal(sp0458.sources.length,2);
assert.ok(sp0458.sources.every((s:any)=>s.stage==='SOURCE_QUALIFIED_ORIGINAL_REVIEWER_NOT_APPROVED'));
assert.equal(pipeline.independentReviewerWork.length,1,
 'the original Smith task is already attempted; only corrected Gong passage remains queued');
const pending=report.work.filter((x:any)=>x.existingReviewLane==='draft'&&!x.hasQualifiedReviewerInput);
assert.equal(pending.length,8);
assert.equal(report.noAutomaticApproval,true);
assert.equal(report.doesNotWriteReviewerLedger,true);
assert.equal(report.doesNotCopyProviderContent,true);
console.log('AQUA_M2_95_FIELD_BATCH_REVIEW_SCOPE_GATE_PASS',JSON.stringify({
 fish:308,directFieldGaps:95,draftFields:9,
 candidateSourceLinks:10,qualifiedFieldCount:1,
 qualifiedOriginalSourceTasks:2,
 otherDraftsHeld:8,confirmedUnrelatedSourceFieldClaims:2,
 existingReviewerQueueReused:true,
 independentScienceSignoffs:0,recordRightsApprovals:0,
 paidModelCalls:0,cloudWrites:0
}));
