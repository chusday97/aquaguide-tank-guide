/** Aqua full-catalog field vs exact-source vs pair permission contracts.
 * Pure static regression: PASS does NOT mean 308 reviewed biological dossiers. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
const ledger=JSON.parse(readFileSync(
 'evaluation/product/aqua-compatibility-all-species-professional-evidence-audit-20261118.json','utf8'));
const queue=JSON.parse(readFileSync(
 'evaluation/product/aqua-compatibility-active-professional-evidence-queue-20261118.json','utf8'));
const packets=JSON.parse(readFileSync(
 'evaluation/product/aqua-compatibility-publisher-source-candidates-20261118.json','utf8'));
assert.equal(ledger.promotionAllowed,false);
assert.equal(ledger.writesAuthority,false);
assert.equal(queue.promotionAllowed,false);
assert.equal(queue.writesAuthority,false);
assert.equal(packets.promotionAllowed,false);
assert.equal(packets.writesAuthority,false);
const required=['water','temperature','ph','adult_size','tank_size',
 'social_behavior','territoriality','predation'].sort();
assert.equal(ledger.rows.length,308);
assert.equal(ledger.summary.catalogObjects,486);
assert.equal(ledger.outsideCurrentFishDomain.length,178);
assert.deepEqual(ledger.summary.excludedByLifeType,{
 invertebrate:48,reptile:10,plant:66,coral:43,hardscape:11});
assert.equal(queue.outsideFishScopeWorkQueue.length,178);
assert.ok(queue.outsideFishScopeWorkQueue.every((x:any)=>
 x.currentFishCompatibilityRuleStatus==='OUT_OF_DOMAIN'
 &&x.releasePermission==='NOT_INFERRED'
 &&x.requiresIndependentSourceReview===true));
assert.ok(ledger.outsideCurrentFishDomain.some((x:any)=>
 x.lifeType==='invertebrate'
 &&x.futureResearchLane==='fish_invertebrate_predation_and_stage_specific_mixing'));
assert.equal(ledger.summary.fieldSlots,2464);
assert.equal(new Set(ledger.rows.map((r:any)=>r.speciesId)).size,308);
const selected=['sp_0017','sp_0436'];
for(const row of ledger.rows){
 assert.deepEqual(Object.keys(row.fields).sort(),required);
 assert.equal(row.autoPublishAllowed,false);
 assert.equal(row.directMixedPairAuthorization,'NOT_INFERRED_FROM_PROFILE');
 assert.equal(row.lifeStageSpecificEvidence.allLifeStagesVerified,false);
 assert.equal(row.lifeStageSpecificEvidence.absenceDoesNotProveNoStageRisk,true);
 assert.equal(row.predationTargetsEmptyMeans,'NO_SPECIFIC_TARGET_RECORDED_NOT_PROVEN_SAFE');
 assert.equal(Boolean(row.identityBoundary),Boolean(getCatalogIdentityBoundary(row.speciesId)));
 for(const field of required){
  const v=row.fields[field];
  assert.equal(v.independentlyOriginalShaReviewed,false);
  assert.equal(v.shaVerification,'NOT_RECHECKED_IN_THIS_AUDIT');
 }
}
for(const id of selected){
 const row=ledger.rows.find((r:any)=>r.speciesId===id);
 assert.ok(row&&row.effectiveProfile==='exists');
 assert.equal(row.identityBoundary,null);
 assert.ok(row.profileReferences.length);
}
const eligible=new Set(ledger.rows.map((r:any)=>r.speciesId));
const direct=new Set(ledger.reviewedDirectPairs.map((p:any)=>
 [...p.speciesIds].sort().join('|')));
assert.equal(direct.size,ledger.summary.reviewedDirectPairs);
assert.deepEqual(ledger.summary.allCatalogPairRuleBasisCounts,
 {rule_inference:18,pair_rule:3});
assert.deepEqual(ledger.summary.reviewedDirectPairRuleBasisCounts,
 {rule_inference:16,pair_rule:3});
assert.ok(ledger.reviewedDirectPairs.every((p:any)=>
 p.empiricalPairStudyIndependentlyVerifiedInThisAudit===false));
assert.equal(ledger.summary.possibleUnorderedPairs,47278);
assert.equal(direct.has(['sp_0017','sp_0436'].sort().join('|')),false);
assert.equal(ledger.summary.withoutDirectPairReview,
 ledger.summary.possibleUnorderedPairs-ledger.summary.reviewedDirectPairs);
assert.equal(queue.summary.activeTargetedFieldSlots,
 queue.activeFieldQueue.length);
assert.equal(queue.summary.predation,
 queue.activeFieldQueue.filter((x:any)=>x.field==='predation').length);
assert.equal(new Set(queue.activeFieldQueue.map((x:any)=>
 x.speciesId+':'+x.field)).size,queue.activeFieldQueue.length);
for(const task of queue.activeFieldQueue){
 assert.ok(eligible.has(task.speciesId));
 assert.equal(task.disposition,'TARGETED_SOURCE_EXPANSION_NOT_AUTO_APPROVAL');
 assert.equal(task.originalRawTextSHA256,null);
 assert.equal(task.independentReviewerDecision,null);
 assert.equal(task.reviewStatus,'HOLD');
 assert.equal(task.promotionAllowed,false);
 assert.equal(getCatalogIdentityBoundary(task.speciesId),undefined,
  'identity held objects cannot be forced into active field research queue');
 const r=ledger.rows.find((x:any)=>x.speciesId===task.speciesId);
 assert.equal(r.fields[task.field].disposition,'targeted_source_expansion');
}
assert.equal(queue.highRiskPairReviewTasks.find((p:any)=>
 p.speciesIds.includes('sp_0017')&&p.speciesIds.includes('sp_0436'))
 ?.presentReviewedPairRule,false);
const sh=(s:string)=>createHash('sha256').update(s).digest('hex');
for(const source of packets.sources){
 assert.match(source.url,/^https:\/\//);
 assert.equal(source.excerptSha256,sh(source.excerpt));
 if(source.additionalExactExcerpt)assert.equal(source.additionalExcerptSha256,
  sh(source.additionalExactExcerpt));
 if(source.thirdExactExcerpt)assert.equal(source.thirdExcerptSha256,
  sh(source.thirdExactExcerpt));
 assert.equal(source.fullOriginalRawBytesSha256,null);
 assert.equal(source.fullOriginalRawTextSha256,null);
 assert.equal(source.independentReviewer.status,'NOT_RUN');
 assert.equal(source.reviewStatus,'draft');
 assert.equal(source.eligibleToWriteRuntime,false);
}
assert.equal(packets.sources.length,4);
assert.ok(packets.riskResolution.find((p:any)=>
 p.id==='agassizii-space-source-conflict'&&p.status==='CONFLICT_HOLD'));
assert.ok(packets.riskResolution.find((p:any)=>
 p.id==='agassizii-guppy-direct-pair-absence'
 &&p.status==='MISSING_DIRECT_PAIR_REVIEW'));
assert.ok(packets.riskResolution.every((p:any)=>!p.autoPromotionAllowed));
console.log('AQUA_FULL_CATALOG_SOURCE_MATRIX_AND_DRAFT_SHA_NO_PROMOTION_PASS',
 JSON.stringify({catalog:ledger.rows.length,fields:ledger.summary.fieldSlots,
 held:ledger.summary.unresolvedFieldSlots,
 activeFieldSlots:queue.activeFieldQueue.length,
 sourceDrafts:packets.sources.length,promoted:0,
 directlyReviewedPairRulesWithinDomain:direct.size,
 pairForUserScreenshot:'NOT_DIRECTLY_REVIEWED'}));
