/** Join direct publisher mentions to existing Aqua reviewed species fields.
 * Emits independent semantic reviewer packets, NOT new PairRules. No source
 * HTML rehosting, new API, AI guess, DB writes, or admission permissions.
 */
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getBaseSpeciesScientificName } from '../src/modules/species/speciesTaxonomy';
import { getLifeType } from '../src/modules/species/species.service';
import { getReviewedCompatibilityProfileForFish,
  getCompatibilityEvidenceAudit,getReviewedPairRule } from '../src/data/compatibilityEvidence';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

type SourceRow={sourceId:string,publisher:string,url:string,originalHtmlSha256:string,
 originalBytesCount:number,rawOriginalPersisted:boolean,
 reuse:string,license:string,reviewedPublisherMetadata:boolean};
type Candidate={pair:string[],priority:number,cohort:string,
 sourceId:string,sourceUrl?:string,subjectScientificName?:string,targetScientificName?:string,
 relationLocator?:string,originalParagraphSha256?:string,originalHtmlSha256?:string,
 claimedScopeFromSource?:string,status:string,promotionAllowed:boolean};
type RawQueue={sources:SourceRow[],directRelationLocations:Candidate[],watchlist:any[],
 promotionAllowed:boolean,sourceRecheckedFromLivePublisher:boolean};

const sha = (text:string)=>createHash('sha256').update(text).digest('hex');
const file='evaluation/product/aqua-direct-pair-publisher-candidates-20261121.json';
const out='evaluation/product/aqua-direct-pair-independent-review-queue-20261121.json';
const raw=JSON.parse(readFileSync(file,'utf8')) as RawQueue;
assert.equal(raw.promotionAllowed,false);
assert.equal(raw.sourceRecheckedFromLivePublisher,true);
const knownSources=new Map(raw.sources.map(source=>[source.sourceId,source]));
assert.equal(knownSources.size,raw.sources.length);
const pairKey=(pair:readonly string[])=>[...pair].sort().join('__');
const originals=getCompatibilityEvidenceAudit();
const originalPositives=originals.reviewedPairRules.filter(rule=>rule.verdict==='compatible').length;
assert.equal(originalPositives,0,'baseline cannot silently change without separate release');
const byPair=new Map<string,Candidate[]>();
for(const row of raw.directRelationLocations){
  assert.ok(Array.isArray(row.pair)&&row.pair.length===2&&row.pair[0]!==row.pair[1]);
  assert.equal(row.promotionAllowed,false);
  const source=knownSources.get(row.sourceId);
  assert.ok(source,'source missing '+row.sourceId);
  assert.match(source.url,/^https:\/\//);
  assert.match(source.originalHtmlSha256,/^[a-f0-9]{64}$/);
  assert.equal(source.rawOriginalPersisted,false);
  assert.equal(source.reviewedPublisherMetadata,false);
  if(row.status==='SOURCE_LOCATED_REVIEW_REQUIRED'){
    assert.equal(row.sourceUrl,source.url,'citation source must match fetched publisher URL');
    assert.equal(row.originalHtmlSha256,source.originalHtmlSha256);
    assert.match(row.originalParagraphSha256||'',/^[a-f0-9]{64}$/);
    assert.ok(row.relationLocator&&row.relationLocator.trim().split(/\s+/u).length<=22);
    assert.ok(row.subjectScientificName&&row.targetScientificName);
    const targets=row.pair.map(id=>fishData.find(fish=>fish.id===id));
    assert.ok(targets.every(Boolean));
    const normalized=targets.map(fish=>getBaseSpeciesScientificName(fish!.scientificName));
    assert.ok(normalized.includes(row.subjectScientificName!)
      &&normalized.includes(row.targetScientificName!),
      'publisher relation cannot be attached to unmatched taxonomy');
  }
  const key=pairKey(row.pair);
  byPair.set(key,[...(byPair.get(key)||[]),row]);
}
const groups=Array.from(byPair.values()).map(group=>{
 const ids=[...group[0].pair].sort();
 const names=ids.map(id=>fishData.find(fish=>fish.id===id)!);
 const existing=getReviewedPairRule(ids[0],ids[1]);
 const types=names.map(getLifeType);
 const isFishPair=types.every(type=>type==='fish');
 const variantUnreviewed=names.some(fish=>
  fish.scientificName.trim()!==getBaseSpeciesScientificName(fish.scientificName));
 const identityHeld=names.filter(fish=>Boolean(getCatalogIdentityBoundary(fish.id)))
   .map(fish=>fish.id);
 const reusedReviewedProfiles=names.map(fish=>{
   const coverage=getCompatibilityCoreFieldCoverageRow(fish);
   const profile=getReviewedCompatibilityProfileForFish(fish);
   const species=getReviewedSpeciesKnowledgeForFish(fish);
   return {catalogId:fish.id,name:fish.name,scientificName:fish.scientificName,
     lifeType:getLifeType(fish),
     identityHold: Boolean(getCatalogIdentityBoundary(fish.id)),
     reviewedProfile: profile?.reviewStatus==='reviewed',
     genericOnboardingReady:coverage.genericOnboardingReady,
     coreFieldsReviewed:coverage.authoritativeFieldCount,
     reviewedSourceIds:profile?.citations?.map(source=>source.id)||[],
     environmentEvidenceId:species?.environment?.evidence?.sourceIds||[],
     temperatureRangeC:species?.environment?.temperatureRangeC||null,
     phRange:species?.environment?.phRange||null,
   };
 });
 const sourceRows=group.filter(r=>r.status==='SOURCE_LOCATED_REVIEW_REQUIRED');
 const refs=sourceRows.map(row=>{
   const source=knownSources.get(row.sourceId)!;
   return {publisher:source.publisher,sourceId:source.sourceId,url:source.url,
    publisherUrlAlreadyRegistered:Boolean(getKnowledgeSource(source.sourceId)),
    rawHtmlSHA256:source.originalHtmlSha256,
    paragraphSHA256:row.originalParagraphSha256,
    quoteLocatorMax22Words:row.relationLocator,
    sourceScopeHint:row.claimedScopeFromSource,
    rawTextRehosted:false,sourceLicense:source.license,
    publisherMetadataReviewed:source.reviewedPublisherMetadata};
 });
 const blocks=[
   ...(isFishPair?[]:['FISH_INVERTEBRATE_OUT_OF_CURRENT_ENGINE_SCOPE']),
   ...(identityHeld.length?['SPECIES_IDENTITY_HOLD']:[]),
   ...(variantUnreviewed?['VARIANT_SCOPE_REVIEW_REQUIRED']:[]),
   ...(existing?.verdict==='not_recommended'?['EXISTING_HARD_NEGATIVE_NEVER_OVERRIDE']:[]),
   ...(!sourceRows.length?['NO_CURRENT_ORIGINAL_RELATION_ANCHOR']:[]),
   ...(!refs.every(source=>source.rawHtmlSHA256&&source.paragraphSHA256)
     ?['ORIGINAL_SOURCE_HASH_OR_EXCERPT_MISSING']:[]),
   ...(!refs.every(source=>source.publisherMetadataReviewed)
     ?['THIRD_PARTY_SOURCE_METADATA_AND_REUSE_SCOPE_REVIEW_REQUIRED']:[]),
   'INDEPENDENT_SCIENTIFIC_RELATION_REVIEW_NOT_RUN',
   'REAL_TANK_STAGE_AND_BEHAVIOR_CONTEXT_NOT_REVIEWED',
 ];
 return {
   pairKey:pairKey(ids),catalogIds:ids,scientificNames:names.map(f=>f.scientificName),
   productPriorityProxy:Math.min(...group.map(row=>row.priority)),
   frequencyKind:'DESIGN_SCENARIO_NOT_ACTUAL_USAGE_ANALYTICS',
   currentDomain:isFishPair?'fish_fish':'out_of_domain_future_lane',
   existingReviewedPair:existing?{verdict:existing.verdict,basis:existing.basis,
     sourceIds:existing.citations.map(source=>source.id)}:null,
   sources:refs,sourceCount:refs.length,reusedReviewedProfiles,
   independentReviewer:{
     status:'NOT_RUN',reviewerModel:null,receiptId:null,
     originalParagraphSha256Seen:[],
     checks:{
       bothTaxaExact:null,positiveRelationExplicit:null,independentOfSourceSnippet:null,
       adultOrJuvenileScope:null,breedingAndTerritorialScope:null,
       currentWaterAndHardnessCompatibility:null,tankSpaceAndPopulation:null,
       predationOrFinNipCounterevidence:null,originalUrlAndLicense:null,
     },
     requestedOutcome:'supported_with_exact_conditions | caution | contradicted | insufficient',
   },
   reviewQuestions:[
     'Does each original publisher paragraph explicitly discuss the two exact catalog taxa, rather than a broader family/genus?',
     'Are both species names and morphs supported without raw species-name inheritance?',
     'What ages, reproductive states, minimum group, temperatures, pH/GH, footprint and tankmate conditions apply?',
     'What known predation, fin-nipping, territorial or outcompeting fact would limit that recommendation?',
     'Is the source an actual pair suggestion/observation, or just overlapping individual needs?',
     'Can this be stated as conditional context ONLY, without a full-tank stocking green?',
   ],
   blockers:[...new Set(blocks)],status:'HOLD_PENDING_INDEPENDENT_REVIEW',
   candidateSciencePermission:false,positiveVerdictAllowed:false,
   directPairRulePublished:false,promotionAllowed:false,writesAuthority:false,
 };
}).sort((a,b)=>a.productPriorityProxy-b.productPriorityProxy||a.pairKey.localeCompare(b.pairKey));

const bundle={
 schemaVersion:1,kind:'aqua_independent_pair_relation_review_queue',
 inputSourceArtifact:file,inputSha256:sha(readFileSync(file,'utf8')),
 sourceOriginalsVerifiedAtDiscovery:raw.sourceRecheckedFromLivePublisher,
 sourceRecheckedByReviewer:false,
 reviewStage:'REVIEW_NOT_RUN',reviewerDifferentFromExtractorRequired:true,
 sourceReuseLicenseReviewRequired:true,
 noRawPublisherArticleSaved:true,
 fishBaseProfileDataReusedNotPairProof:true,
 reviewedStaticPairRules:originals.reviewedPairRules.length,
 reviewedPositiveStaticPairRules:originalPositives,
 candidatePairs:groups,groupCount:groups.length,
 fishFishCount:groups.filter(g=>g.currentDomain==='fish_fish').length,
 futureOutOfDomainCount:groups.filter(g=>g.currentDomain!=='fish_fish').length,
 watchlist:raw.watchlist,positivePromotions:0,
 runtimeAuthorityChanged:false,productionWrites:0,
 independentScientificReviewPassCount:0,
 permissionInvariant:'No independent Reviewer receipt + exact original source scope + separate risk and real-tank gate => no green/stocking',
 promotionAllowed:false,writesAuthority:false
};
writeFileSync(out,JSON.stringify(bundle,null,2)+'\n');
console.log('AQUA_SOURCE_JOIN_REVIEW_QUEUE',JSON.stringify({
 groups:bundle.groupCount,fishFish:bundle.fishFishCount,
 futureOutOfDomain:bundle.futureOutOfDomainCount,
 each:groups.map(g=>({pair:g.catalogIds,sources:g.sourceCount,blockers:g.blockers,
 reviewedSpeciesProfiles:g.reusedReviewedProfiles.map(r=>r.reviewedProfile)})),
 reviewedPairBaseline:bundle.reviewedStaticPairRules,
 positiveBefore:bundle.reviewedPositiveStaticPairRules,
 positiveAfter:bundle.positivePromotions,
 independentReviewer:bundle.reviewStage,output:out,
}));
