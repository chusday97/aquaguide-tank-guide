/** Direct verified publisher mention joined to EXISTING reviewed species profiles.
 * This is evidence review, NOT compatibility authorization. Every row carries
 * source paragraph SHA and field-level source IDs. No new species or PairRules.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getReviewedSpeciesKnowledgeForFish} from '../src/modules/knowledge/speciesKnowledge';
import {getReviewedCompatibilityProfileForFish,getReviewedPairRule,getCompatibilityEvidenceAudit} from '../src/data/compatibilityEvidence';
import {getPositiveCompatibilityProofGaps} from '../src/services/compatibility/compatibility-positive-proof-gate';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
const screen=JSON.parse(readFileSync('evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json','utf8'));
const verified=JSON.parse(readFileSync('evaluation/product/aqua-new-three-pair-direct-source-mentions-20261121.json','utf8'));
assert.equal(screen.positivePairRulesAfter,0);
assert.equal(verified.exactPairMentionCount,3);
assert.equal(verified.fullArticlesCopied,false);
const dataSourceIds=new Set(verified.sourceDocs.map((x:any)=>x.sourceId));
const result=verified.mentions.map((candidate:any)=>{
 assert.ok(dataSourceIds.has(candidate.sourceId));
 assert.equal(candidate.positiveRulePermitted,false);
 assert.equal(candidate.sourceReusePermissionRecorded,false);
 assert.match(candidate.sourceAtomSha256,/^[a-f0-9]{64}$/);
 const related=screen.chosenPairs.find((row:any)=>row.pairKey===candidate.pairKey);
 assert.ok(related);
 assert.equal(related.compatibleVerdictAllowed,false);
 assert.equal(related.addToAquariumAllowed,false);
 const fish=candidate.catalogIds.map((id:string)=>fishData.find(item=>item.id===id));
 assert.ok(fish.every(Boolean));
 assert.deepEqual(candidate.scientificNames,fish.map(f=>f!.scientificName));
 assert.ok(fish.some(f=>f!.scientificName===candidate.sourceSubjectScientificName));
 assert.ok(fish.every(f=>!getCatalogIdentityBoundary(f!.id)));
 assert.equal(getReviewedPairRule(candidate.catalogIds[0],candidate.catalogIds[1]),undefined);
 const matrix=fish.map(f=>{
  const knowledge=getReviewedSpeciesKnowledgeForFish(f!);
  const profile=getReviewedCompatibilityProfileForFish(f!);
  assert.equal(profile?.reviewStatus,'reviewed');
  assert.equal(knowledge?.environment?.evidence?.reviewStatus,'reviewed');
  assert.equal(knowledge?.socialBehavior?.evidence?.reviewStatus,'reviewed');
  return {
   catalogId:f!.id,name:f!.name,scientificName:f!.scientificName,
   environment:{
    temperatureC:knowledge!.environment!.temperatureRangeC,
    ph:knowledge!.environment!.phRange,
    dGH:knowledge!.environment!.hardnessDgh,
    sourceIds:knowledge!.environment!.evidence!.sourceIds,
   },
   behavior:{
    mode:knowledge!.socialBehavior!.mode,
    minGroup:knowledge!.socialBehavior!.minimumGroupSize??profile!.minimumGroupSize,
    predation:knowledge!.socialBehavior!.predationRisk,
    predationVulnerability:knowledge!.socialBehavior!.predationVulnerability||'not_assessed',
    finNipping:knowledge!.socialBehavior!.finNipping,
    territoriality:knowledge!.socialBehavior!.territoriality,
    sourceIds:knowledge!.socialBehavior!.evidence!.sourceIds,
   },
   breeding:{
    aggression:knowledge?.reproduction?.breedingAggression||'unknown',
    fryCare:knowledge?.reproduction?.fryCare||[],
    riskToEggsOrYoung:knowledge?.reproduction?.parentFryRisk||[],
    sourceIds:knowledge?.reproduction?.evidence?.sourceIds||[],
    guaranteedFrySafe:false,
   },
   space:{
    minLengthCm:knowledge?.spaceAndGrowth?.minTankLengthCm??null,
    minLiters:knowledge?.spaceAndGrowth?.minVolumeLiters??null,
    adultLengthCm:knowledge?.spaceAndGrowth?.adultLengthCm?.max??null,
    reviewedSourceIds:knowledge?.spaceAndGrowth?.evidence?.sourceIds||[],
    combinedStockingVolumeVerified:false,
   }
  };
 });
 const gaps=getPositiveCompatibilityProofGaps(fish);
 assert.ok(gaps.some(x=>x.code==='positive_pair_direct_evidence_missing'),
 'source candidate not already positive-approved');
 return {
  pairKey:candidate.pairKey,catalogIds:candidate.catalogIds,
  speciesScientificNames:candidate.scientificNames,
  source:{
   publisher:verified.sourceDocs.find((x:any)=>x.sourceId===candidate.sourceId).publisher,
   url:candidate.originalPublisherUrl,
   originalHtmlSHA256:candidate.sourceHtmlSha256,
   relationAtomSHA256:candidate.sourceAtomSha256,
   articleSubject:candidate.sourceSubjectScientificName,
   namedTarget:candidate.sourceNamedSecondFish,
   shortLocator:candidate.shortLocatorMax18Words,
   sectionContext:candidate.atomSourceContext,
   exactTargetLatinNotPresentInAtom:true,
   targetIdentityRequiresCatalogPlusIndependentReview:true,
   sourceRightsStatus:'COMMERCIAL_REUSE_NOT_GRANTED',
   noBulkCopiedContent:true,
  },
  existingReviewedProfiles:matrix,
  waterOverlap:related.reviewedParameterOverlap,
  minGroups:matrix.map(m=>m.behavior.minGroup),
  combinedGroupCountMinimum:matrix.reduce((s,m)=>s+(m.behavior.minGroup??0),0),
  twoFishAdultOnlyConditionalSourceCandidate:true,
  allFryAndEggSafetyProven:false,
  realTankAndGroupCountsVerified:false,
  sourceListsPairNotTestedInAllTankContexts:true,
  aliasCatalogIds:related.catalogAliasesAtSameScientificName,
  aliasPositiveInheritanceForbidden:true,
  independentReviewerStatus:'NOT_RUN',
  scientificReviewedPairApproval:false,
  runtimePositiveRule:false,
  stockingAllowed:false,
  unapprovedConditionCodes:[
   'SOURCE_TARGET_SCIENTIFIC_NAME_FROM_CATALOG_NEEDS_INDEPENDENT_REVIEW',
   'ADULT_VS_FRY_AND_BREEDING_PAIR_SAFETY_UNVERIFIED',
   'WATER_FLOW_AND_FEEDING_COMPETITION_DIRECT_PAIR_UNVERIFIED',
   'COMBINED_GROUP_SPACE_UNVERIFIED',
   'ACTUAL_TANK_WATER_GROUP_AND_STAGE_NOT_MEASURED',
   'SOURCE_COMMERCIAL_REUSE_RIGHTS_NOT_GRANTED',
   ...(related.catalogAliasesAtSameScientificName.length?['DUPLICATE_TAXON_IDENTITY_ALIAS_NOT_APPROVED_FOR_PAIR_INHERITANCE']:[])
  ],
  permissionInvariant:'Never award compatible/stocking from source mention or water overlap alone.',
  promotionAllowed:false
 };
});
const audit=getCompatibilityEvidenceAudit();
assert.equal(audit.reviewedPairRules.length,21);
assert.equal(audit.reviewedPairRules.filter(x=>x.verdict==='compatible').length,0);
const bundle={schemaVersion:1,kind:'aqua_new_three_qualified_source_pair_review_queue',
 generatedAt:new Date().toISOString(),
 screenedPairCount:screen.passingTwoSpeciesRangeCount,
 reviewedSingleSpeciesCount:screen.passedSingleSpeciesCoreCount,
 sourceDocumentCount:verified.publisherPageCount,
 locatedDirectRelations:result.length,
 directPublisherOriginalVerified:true,
 extractedWithoutModel:true,
 prospectivePairs:result,
 status:'PENDING_INDEPENDENT_REVIEW',
 positiveReviewedPairRulesBefore:0,positiveReviewedPairRulesAfter:0,
 applicableLicenseCleared:false,
 independentScienceApprovalCount:0,
 sourceFactsNeverAutoBecomeStockingPermission:true,
 runtimePairRuleChanged:false,productionWrites:0
};
const out='evaluation/product/aqua-new-three-pair-independent-review-queue-20261121.json';
writeFileSync(out,JSON.stringify(bundle,null,2)+'\n');
console.log('AQUA_NEW_THREE_POSITIVE_REVIEW_QUEUE_PASS',JSON.stringify({
 scanned:bundle.screenedPairCount,verifiedOriginalRelations:bundle.locatedDirectRelations,
 pairs:result.map(x=>({key:x.pairKey,waterOverlap:x.waterOverlap,groups:x.minGroups,
 source:x.source.publisher,duplicateAliases:x.aliasCatalogIds})),positive:0,out
}));
