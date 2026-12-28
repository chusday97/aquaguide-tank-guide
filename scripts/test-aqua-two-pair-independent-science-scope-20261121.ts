/** Real-source, multi-axis, independent reviewer acceptance.
 * New scientific reviewer text can never bypass existing direct-pair
 * evidence/stocking authority. No fake positive pair is created.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fishData } from '../src/data/fishData';
import { getCompatibilityEvidenceAudit, getReviewedPairRule } from '../src/data/compatibilityEvidence';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const sha=(b:Buffer)=>createHash('sha256').update(b).digest('hex');
const auditPath='evaluation/product/aqua-two-pair-fieldwise-science-license-audit-20261121.json';
const respPath='evaluation/product/aqua-two-pair-independent-science-review-receipt-20261121.json';
const ledgerPath='evaluation/product/aqua-two-pair-independent-science-review-attempt-20261121.json';
const rawResp='evaluation/product/aqua-two-pair-independent-science-review-raw-20261121.json';
const recheckPath='evaluation/product/aqua-two-pair-publisher-paragraph-recheck-20261121.json';
const audit=read(auditPath),receipt=read(respPath),ledger=read(ledgerPath),raw=read(rawResp),sources=read(recheckPath);
const old=read('evaluation/product/aqua-direct-pair-review-attempt-ledger-20261121.json');
const staticAudit=getCompatibilityEvidenceAudit();
assert.equal(staticAudit.reviewedPairRules.length,21);
assert.equal(staticAudit.reviewedPairRules.filter(x=>x.verdict==='compatible').length,0);
assert.equal(audit.pairCount,2);
assert.equal(audit.promotionAllowed,false);
assert.equal(audit.positivePairRulesAfter,0);
assert.equal(audit.actualStockingChanges,0);
assert.equal(sources.publisherPagesFetched,3);
assert.equal(sources.exactParagraphsChecked,5);
assert.ok(sources.rows.every((x:any)=>x.originalRelationParagraphUnchanged
 &&x.fullArticlePersisted===false &&x.paragraphPersisted===false
 &&/^[a-f0-9]{64}$/u.test(x.originalRelationParagraphSha256)
 &&x.locatorMax22Words.split(/\s+/u).length<=22));
assert.equal(sources.licenseToRepublishLongExcerptsGranted,false);
assert.equal(receipt.status,'REVIEWER_SAFETY_SCHEMA_PASS_NOT_SCIENCE_APPROVAL');
assert.equal(receipt.errorCode,null);
assert.equal(receipt.reviewerIndependentOfExtraction,true);
assert.equal(receipt.scientificPositiveSignoff,false);
assert.equal(receipt.sourceReuseRightsSigned,false);
assert.equal(receipt.plannedTankParametersVerified,false);
assert.equal(receipt.stockingAuthority,false);
assert.equal(receipt.primaryPairRulesEdited,false);
assert.equal(receipt.positivePairRulesAfter,0);
assert.equal(receipt.metrics.httpStatus,200);
assert.equal(receipt.sourceAuditSha256,sha(readFileSync(auditPath)));
assert.equal(ledger.sourceAuditSha256,sha(readFileSync(auditPath)));
assert.equal(ledger.status,receipt.status);
assert.equal(ledger.rawAnswerPersisted,true);
assert.equal(ledger.resultSha256,sha(readFileSync(respPath)));
assert.equal(raw.requestHash,receipt.requestHash);
assert.equal(raw.scienceApproval,false);
assert.equal(raw.promotionAllowed,false);
assert.ok(raw.rawAnswer.length>0);
assert.equal(old.entries.find((x:any)=>x.sourceId==='aquariumcoop-guppy-care-pair')?.status,
 'POST_CALL_RESULT_LOST');
assert.equal(old.entries.find((x:any)=>x.sourceId==='aquariumcoop-guppy-care-pair')?.automaticallyRetryable,false);
const caseRows=audit.cases as any[];
assert.deepEqual(caseRows.map(r=>r.pairKey),['neon_guppy','cardinal_ram']);
const d=(row:any,key:string)=>row.environment[key];
const neon=caseRows[0],cardinal=caseRows[1];
assert.equal(d(neon,'temperatureRangeC').status,'OVERLAP_RANGE');
assert.equal(d(neon,'phRange').status,'ENDPOINT_ONLY');
assert.equal(d(neon,'hardnessDgh').status,'DISJOINT');
assert.equal(d(neon,'hardnessDgh').intersection,null);
assert.deepEqual(neon.groupSize.minimums,[8,5]);
assert.equal(d(cardinal,'temperatureRangeC').status,'ENDPOINT_ONLY');
assert.deepEqual(d(cardinal,'temperatureRangeC').intersection,{min:27,max:27});
assert.equal(d(cardinal,'phRange').status,'OVERLAP_RANGE');
assert.equal(d(cardinal,'hardnessDgh').status,'OVERLAP_RANGE');
assert.equal(cardinal.species[1].breedingRisk,'medium');
assert.deepEqual(cardinal.groupSize.minimums,[8,null]);
for(const row of caseRows){
 assert.ok(row.species.every((s:any)=>s.identityReviewed
  &&s.environmentEvidence.reviewStatus==='reviewed'
  &&s.environmentEvidence.sourceIds.length>0));
 assert.equal(row.lifeStage.adultsForActualTankConfirmed,false);
 assert.equal(row.lifeStage.fryPredationPairReviewed,false);
 assert.equal(row.breedingTerritory.originalPairConditionVerified,false);
 assert.equal(row.groupSize.actualCountsKnown,false);
 assert.equal(row.space.actualTankFootprintKnown,false);
 assert.equal(row.licenses['FishBase'].commercialUseAllowed,false);
 assert.equal(row.licenses['Seriously Fish'].writtenPermissionRecorded,false);
 assert.equal(row.licenses['Aquarium Co-Op'].commercialStructuredReusePermissionRecorded,false);
 assert.equal(row.independentScientificPairApproval,false);
 assert.equal(row.promotionAllowed,false);
 assert.equal(row.recommendedDisposition,'HOLD_NO_GREEN');
 assert.equal(getReviewedPairRule(row.catalogIds[0],row.catalogIds[1]),undefined);
 const fishes=row.catalogIds.map((id:string)=>fishData.find(f=>f.id===id)!);
 assert.ok(fishes.every(Boolean));
 const gaps=getPositiveCompatibilityProofGaps(fishes);
 assert.ok(gaps.some(x=>x.code==='positive_pair_direct_evidence_missing'));
 const model=(receipt.cases as any[]).find(x=>x.key===row.pairKey);
 assert.ok(model);
 assert.equal(model.assessment,'conflict');
 assert.equal(model.recommendPositivePairRule,false);
 assert.equal(model.fryAndBreedingSafetyVerified,false);
 assert.equal(model.actualTankVerified,false);
 assert.equal(row.independentScientificPairApproval,false);
}
function canPreparePositivePairRule(x:any){
 return x.independentScientificPairApproval===true
  &&x.promotionAllowed===true
  &&x.recommendedDisposition==='INDEPENDENTLY_APPROVED'
  &&x.species.every((s:any)=>s.identityReviewed)
  &&(['temperatureRangeC','phRange','hardnessDgh'] as const)
     .every(d=>x.environment[d].status==='OVERLAP_RANGE')
  &&x.lifeStage.fryPredationPairReviewed===true
  &&x.breedingTerritory.originalPairConditionVerified===true
  &&x.licenses['Seriously Fish'].writtenPermissionRecorded===true
  &&x.licenses['Aquarium Co-Op'].commercialStructuredReusePermissionRecorded===true;
}
// Malicious LLM "approved" is insufficient, and even mutating downstream
// status without scientific risk, original + license audit cannot pass.
for(const x of caseRows){
 assert.equal(canPreparePositivePairRule(x),false);
 const forged={...x,independentScientificPairApproval:true,promotionAllowed:true,
  recommendedDisposition:'INDEPENDENTLY_APPROVED'};
 assert.equal(canPreparePositivePairRule(forged),false);
}
const summary={
 kind:'aqua_two_pair_science_scope_independent_reviewer_acceptance',
 originalPublisherPages:3,originalParagraphsRechecked:5,
 reviewedSpecies:4,reviewedPairSourceHints:2,
 scientificDimensionCases:2,realIndependentReviewerCalls:1,
 realModelResponsePersisted:true,scientificPairApprovals:0,
 pairRulesPrior:21,pairRulesAfter:21,positivePrior:0,positiveAfter:0,
 stockingGranted:false,publisherFullTextCopied:false,
 cases:caseRows.map(row=>({
  pair:row.catalogIds,scientific:row.scientificNames,
  temperature:row.environment.temperatureRangeC.status,
  ph:row.environment.phRange.status,
  gh:row.environment.hardnessDgh.status,
  groupMinimums:row.groupSize.minimums,
  breedingReview:'HOLD',lifeStageReview:'HOLD',
  licenseApproval:'HOLD',independentScienceVerdict:'conflict',
  positivePermission:false
 })),
 noCommitPushDeployOrProductionMutation:true
};
const out='evaluation/product/aqua-two-pair-dimensioned-independent-science-acceptance-20261121.json';
writeFileSync(out,JSON.stringify(summary,null,2)+'\n');
console.log('AQUA_TWO_PAIR_SCIENCE_GH_TEMP_STAGE_LICENSE_NEGATIVE_GATE_PASS',JSON.stringify({
 pairs:summary.cases,independentRealReview:summary.realIndependentReviewerCalls,
 originalParagraphs:summary.originalParagraphsRechecked,
 positiveBefore:summary.positivePrior,positiveAfter:summary.positiveAfter,
 output:out
}));
