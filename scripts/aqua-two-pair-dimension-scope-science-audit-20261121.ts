/** Scientific scope audit for two existing direct-pair SOURCE_CANDIDATES.
 *
 * Generic comparison of four centrally REVIEWED species profiles; no new
 * species dataset, no new PairRule. Original publisher cohabitation mentions
 * are kept separate from positive stocking permission.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fishData } from '../src/data/fishData';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getReviewedCompatibilityProfileForFish,
  getCompatibilityEvidenceAudit, getReviewedPairRule } from '../src/data/compatibilityEvidence';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';

type Range={min:number;max:number};
type Dimension='temperatureRangeC'|'phRange'|'hardnessDgh';
const sha=(value:string)=>createHash('sha256').update(value).digest('hex');
const raw=JSON.parse(readFileSync('evaluation/product/aqua-direct-pair-independent-review-queue-20261121.json','utf8'));
const ledger=JSON.parse(readFileSync('evaluation/product/aqua-direct-pair-review-attempt-ledger-20261121.json','utf8'));
const reviewer=JSON.parse(readFileSync('evaluation/product/aqua-direct-pair-independent-model-review-cardinal-ram-20261121.json','utf8'));
const pairs=[
 {ids:['sp_0431','sp_0436'],key:'neon_guppy',labels:['红绿灯','孔雀鱼'],
  directPublisher:'https://www.aquariumcoop.com/blogs/aquarium/guppy-care-guide',
  followupSource:'https://www.seriouslyfish.com/species/poecilia-reticulata'},
 {ids:['sp_0432','sp_0448'],key:'cardinal_ram',labels:['宝莲灯','荷兰凤凰'],
  directPublisher:'https://www.aquariumcoop.com/blogs/aquarium/cardinal-tetra',
  followupSource:'https://www.aquariumcoop.com/blogs/aquarium/ram-cichlid-care-guide'}
] as const;
const old=getCompatibilityEvidenceAudit();
assert.equal(old.reviewedPairRules.length,21);
assert.equal(old.reviewedPairRules.filter(x=>x.verdict==='compatible').length,0);
const validRange=(r:unknown):r is Range=>Boolean(r&&typeof r==='object'
 &&Number.isFinite((r as Range).min) &&Number.isFinite((r as Range).max)
 &&(r as Range).max>(r as Range).min);
const dim=(dimension:Dimension,values:Range[],sourceRefs:string[][])=>{
 assert.equal(values.length,2);
 assert.ok(values.every(validRange),dimension+' must have two reviewed numeric ranges');
 const min=Math.max(...values.map(x=>x.min));
 const max=Math.min(...values.map(x=>x.max));
 const status=min>max?'DISJOINT':min===max?'ENDPOINT_ONLY':'OVERLAP_RANGE';
 return {dimension,unit:dimension==='temperatureRangeC'?'°C':dimension==='phRange'?'pH':'dGH',
  eachSpecies:values,originalSourceIds:sourceRefs,intersection:min>max?null:{min,max},
  intersectionWidth:min>max?null:max-min,status,
  safeLongTermInference:false,
  requiresIndependentScopeReview:status!=='OVERLAP_RANGE',
 };
};
const results=pairs.map(spec=>{
 const objects=spec.ids.map(id=>fishData.find(x=>x.id===id));
 assert.ok(objects.every(Boolean),'catalog ID missing');
 const fish=objects.map(x=>x!);
 const profiles=fish.map(f=>getReviewedCompatibilityProfileForFish(f));
 const knowledge=fish.map(f=>getReviewedSpeciesKnowledgeForFish(f));
 const env=knowledge.map(k=>k?.environment);
 assert.ok(profiles.every(x=>x?.reviewStatus==='reviewed'));
 assert.ok(env.every(x=>x?.evidence?.reviewStatus==='reviewed'));
 assert.ok(fish.every(f=>!getCatalogIdentityBoundary(f.id)));
 const environment=Object.fromEntries((['temperatureRangeC','phRange','hardnessDgh'] as Dimension[]).map(d=>[
  d,dim(d,env.map(row=>row![d]!),env.map(row=>row!.evidence!.sourceIds))
 ])) as Record<Dimension,ReturnType<typeof dim>>;
 const scienceSource=raw.candidatePairs.find((row:any)=>
  row.pairKey===spec.ids.slice().sort().join('__'));
 assert.ok(scienceSource);
 assert.ok(scienceSource.sources.some((ref:any)=>ref.url===spec.directPublisher));
 assert.equal(scienceSource.status,'HOLD_PENDING_INDEPENDENT_REVIEW');
 const priorPair=getReviewedPairRule(spec.ids[0],spec.ids[1]);
 assert.equal(priorPair,undefined,'do not edit existing reviewed pair authority');
 const priorAttempt=ledger.entries.find((x:any)=>
  scienceSource.sources.some((ref:any)=>ref.sourceId===x.sourceId));
 const extracted=spec.ids.map((id,i)=>({
  catalogId:id,displayName:fish[i].name,scientificName:fish[i].scientificName,
  identityReviewed:true,variantInferred:false,
  environmentEvidence:{reviewStatus:env[i]!.evidence!.reviewStatus,
   sourceIds:env[i]!.evidence!.sourceIds},
  behaviorEvidence:{
   reviewStatus:knowledge[i]?.socialBehavior?.evidence?.reviewStatus??'missing',
   sourceIds:knowledge[i]?.socialBehavior?.evidence?.sourceIds??[],
  },
  minimumGroupCount:knowledge[i]?.socialBehavior?.minimumGroupSize
   ??profiles[i]?.minimumGroupSize??null,
  adultLifeStageConfirmedForUserTank:false,
  breedingRisk:knowledge[i]?.reproduction?.breedingAggression??'unknown',
  reproductionEvidence:{
   reviewStatus:knowledge[i]?.reproduction?.evidence?.reviewStatus??'missing',
   sourceIds:knowledge[i]?.reproduction?.evidence?.sourceIds??[],
  },
  breedingBehavior:knowledge[i]?.reproduction?.breedingBehavior??[],
  minTankLengthCm:knowledge[i]?.spaceAndGrowth?.minTankLengthCm??null,
  minTankVolumeLiters:knowledge[i]?.spaceAndGrowth?.minVolumeLiters??null,
  sourceReviewedMinTankIsNotWholeMultiSpeciesCapacity:true,
 }));
 const waterTypes=env.map(r=>r?.waterTypes??(r?.waterType&&r.waterType!=='unknown'
  ?[r.waterType]:[]));
 const sharedWaterTypes=waterTypes[0].filter(t=>waterTypes[1].includes(t));
 const scientificConflictIssues=[
  ...(environment.temperatureRangeC.status==='DISJOINT'
    ?['NO_REVIEWED_SHARED_TEMPERATURE']:[]),
  ...(environment.temperatureRangeC.status==='ENDPOINT_ONLY'
    ?['TEMPERATURE_ONLY_SINGLE_BOUNDARY_VALUE']:[]),
  ...(environment.phRange.status==='DISJOINT'
    ?['NO_REVIEWED_SHARED_PH']:[]),
  ...(environment.phRange.status==='ENDPOINT_ONLY'
    ?['PH_ONLY_SINGLE_BOUNDARY_VALUE']:[]),
  ...(environment.hardnessDgh.status==='DISJOINT'
    ?['NO_REVIEWED_SHARED_GH']:[]),
  ...(environment.hardnessDgh.status==='ENDPOINT_ONLY'
    ?['GH_ONLY_SINGLE_BOUNDARY_VALUE']:[]),
  ...(sharedWaterTypes.length===0?['NO_SHARED_REVIEWED_WATER_TYPE']:[]),
  'USER_TANK_GROUP_COUNTS_UNKNOWN',
  'ADULT_JUVENILE_PAIR_RISK_NOT_DIRECTLY_VERIFIED',
  'BREEDING_TERRITORIALITY_PAIR_RISK_NOT_DIRECTLY_VERIFIED',
  'REAL_TANK_WATER_TEMP_GH_SPACE_NOT_CHECKED',
  'THIRD_PARTY_SOURCE_SCOPE_AND_LICENSE_NOT_SIGNED_OFF',
  'POSITIVE_PAIR_INDEPENDENT_REVIEW_NOT_FULLY_APPROVED'
 ];
 const knownSourceFacts=spec.key==='cardinal_ram'?[
  {id:'aquariumcoop_cardinal_wide_temperature_range',
   url:spec.directPublisher,publisher:'Aquarium Co-Op',
   sourceStatement:'23–29°C routine temperature and 8–10 cardinal tetras',
   sourceScope:'aquarium husbandry, not freshwater wild FishBase profile',
   relation:'SOURCE_RANGE_DIFFERS_FROM_LOCAL_REVIEWED_23_27',
   status:'CONFLICT_REQUIRES_SOURCE_HIERARCHY_REVIEW'},
  {id:'aquariumcoop_ram_ideal_temperature_and_territory',
   url:spec.followupSource,publisher:'Aquarium Co-Op',
   sourceStatement:'Ram ideal temperature 29–30°C, breeding pairs defend eggs, pair community guidance conditional',
   sourceScope:'selectively bred German blue rams',
   relation:'IDEAL_TEMP_29_30_NOT_SAME_AS_LOCAL_REVIEWED_CARDINAL_23_27',
   status:'ADDITIONAL_HUSBANDRY_CONDITION'}
 ]:[
  {id:'aquariumcoop_guppy_hard_water',
   url:spec.directPublisher,publisher:'Aquarium Co-Op',
   sourceStatement:'Guppies prefer hard water and pH >=7; neon tetras named as peaceful tankmates',
   sourceScope:'community adult guppies; does not verify neonatal/juvenile and long term mineral compromise',
   relation:'DIRECT_SOURCE_MENTION_DOES_NOT_RESOLVE_DGH_DISJOINT',
   status:'ADDITIONAL_HUSBANDRY_CONDITION'}
 ];
 const distinctPublisherEvidence=scienceSource.sources.map((ref:any)=>({
  publisher:ref.publisher,url:ref.url,sourceId:ref.sourceId,
  originalHtmlSha256:ref.rawHtmlSHA256,
  originalParagraphSha256:ref.paragraphSHA256,
  locatorMax22Words:ref.quoteLocatorMax22Words,
  paragraphHasBeenReviewerProvenForPair:false,
  thirdPartyOriginalNotRepublished:true,
 }));
 assert.ok(distinctPublisherEvidence.length>=1);
 const positiveGaps=getPositiveCompatibilityProofGaps(fish);
 assert.ok(positiveGaps.some(x=>x.code==='positive_pair_direct_evidence_missing'));
 return {
  pairKey:spec.key,catalogIds:spec.ids,scientificNames:fish.map(f=>f.scientificName),
  directSourceRelationLocated:true,publisherRelationReview:
   spec.key==='cardinal_ram'?{
    reviewer:'Qwen/Qwen3.5-35B-A3B',reviewStatus:reviewer.reviewStatus,
    support:reviewer.reviewerReceipt?.sourceSupport,
    pairExact:reviewer.reviewerReceipt?.pairExact,
    lifeStagesVerified:reviewer.reviewerReceipt?.lifeStagesVerified
   }:{reviewStatus:priorAttempt?.status??'NOT_RUN',requestReceiptLost:true,
    automaticallyRetryable:false},
  species:extracted,environment,sharedReviewedWaterTypes:sharedWaterTypes,
  groupSize:{
   minimums:extracted.map(f=>f.minimumGroupCount),
   actualCountsKnown:false,status:'REQUIRES_TARGET_TANK_AND_POPULATION_COUNTS',
  },
  lifeStage:{adultsForActualTankConfirmed:false,fryPredationPairReviewed:false,
   status:'HOLD_DIRECT_STAGE_SPECIFIC_PAIR_EVIDENCE_MISSING'},
  breedingTerritory:{originalPairConditionVerified:false,
   speciesRisks:extracted.map(x=>({speciesId:x.catalogId,
    breedingAggression:x.breedingRisk,behavior:x.breedingBehavior})),
   status:'HOLD_BREEDING_AND_TERRITORY_PAIR_CONDITION_UNVERIFIED'},
  space:{speciesMinimumNotWholeTankCapacity:true,
   individualSpeciesMinLengthCm:extracted.map(x=>x.minTankLengthCm),
   actualTankFootprintKnown:false,stockingAuthorized:false},
  licenses:{
   'FishBase':{license:'CC-BY-NC-4.0',scope:'noncommercial with attribution and back link',
     version:'2026-06',commercialUseAllowed:false,reviewStatus:'NONCOMMERCIAL_ONLY'},
   'Seriously Fish':{policyUrl:'https://www.seriouslyfish.com/reuse-policy',
     policyLastUpdated:'2026-09-24',commercialDatabaseUseRequiresWrittenPermission:true,
     writtenPermissionRecorded:false,rawArticlesNotCopied:true,reviewStatus:'COMMERCIAL_HOLD'},
   'Aquarium Co-Op':{termsUrl:'https://www.aquariumcoop.com/policies/terms-of-service',
     commercialStructuredReusePermissionRecorded:false,
     currentUse:'publisher-link-and-short-locator-only',reviewStatus:'REUSE_PERMISSION_UNVERIFIED'}
  },
  knownExternalPublisherScopeFacts:knownSourceFacts,
  citedOriginalSources:distinctPublisherEvidence,
  unresolvedScienceConditions:scientificConflictIssues,
  independentScientificPairApproval:false,
  sourceLocatedDoesNotImplyStockingPermission:true,
  promotionAllowed:false,actualFishAdded:false,
  recommendedDisposition:'HOLD_NO_GREEN',
 };
});
const output={
 schemaVersion:1,kind:'aqua_two_direct_pairs_fieldwise_science_and_license_audit',
 generatedAt:new Date().toISOString(),
 provenance:{source:'existing reviewed Aqua domain data, original publisher link+SHA+short-locator',
  sourceArtifact:'evaluation/product/aqua-direct-pair-independent-review-queue-20261121.json',
  sourceArtifactSha256:sha(JSON.stringify(raw)),noncommercialPilot:true,
  sourceRangesConflictingAcrossPublishersMayNotBeSilentlyWidened:true,
  manuallyAuthoredPublisherContextNotIndependentScientificApproval:true},
 cases:results,pairCount:results.length,
 exactSpeciesIdentityPass:results.every(x=>x.species.every(s=>s.identityReviewed)),
 positivePairRulesBefore:0,positivePairRulesAfter:0,
 independentlyReviewedPositivePairCount:0,
 anyCompatibleVerdictPublished:false,noDomainMutation:true,
 actualStockingChanges:0,productionWrites:0,promotionAllowed:false
};
const outputPath='evaluation/product/aqua-two-pair-fieldwise-science-license-audit-20261121.json';
writeFileSync(outputPath,JSON.stringify(output,null,2)+'\n');
console.log('AQUA_TWO_PAIR_DIMENSIONAL_SCIENCE_AUDIT',JSON.stringify({
 pairs:results.map(x=>({
  pair:x.catalogIds,scientific:x.scientificNames,
  temperature:x.environment.temperatureRangeC,
  ph:x.environment.phRange,hardness:x.environment.hardnessDgh,
  groupMinimums:x.groupSize.minimums,
  stage:x.lifeStage.status,territory:x.breedingTerritory.status,
  license:Object.entries(x.licenses).map(([name,l])=>[name,l.reviewStatus]),
  possibleToPromote:x.promotionAllowed,
 })),
 greenRulesAdded:0,output:outputPath
}));
