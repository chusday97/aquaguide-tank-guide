/** Stage 1: enumerate reviewed fish-fish pairs by real overlapping ranges
 * and conservative source-reviewed behavior, *without* asserting compatibility.
 * Single existing authority, no species/PairRule edits and no AI guesses.
 */
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getReviewedSpeciesKnowledgeForFish} from '../src/modules/knowledge/speciesKnowledge';
import {getReviewedCompatibilityProfileForFish,getReviewedPairRule,getCompatibilityEvidenceAudit} from '../src/data/compatibilityEvidence';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {getCompatibilityCoreFieldCoverageRow} from '../src/services/compatibility/compatibility-field-coverage.service';
import {getBaseSpeciesScientificName} from '../src/modules/species/speciesTaxonomy';

type Range={min:number,max:number};
const valid=(r:any):r is Range=>Number.isFinite(r?.min)&&Number.isFinite(r?.max)&&r.max>r.min;
const intersect=(a:Range,b:Range)=>({min:Math.max(a.min,b.min),max:Math.min(a.max,b.max),
 width:Math.min(a.max,b.max)-Math.max(a.min,b.min)});
type Row={id:string,name:string,scientific:string,
 waterType:string,temp:Range,ph:Range,gh:Range,
 minLengthCm:number,minLiters:number,minGroup:number,adultLengthCm:number,
 behavior:string,territoriality:string,predationRisk:string,
 behaviorSourceIds:string[],environmentSourceIds:string[],breedingAggression:string,
 existingReviewedPairCount:number};
const all:Row[]=[];
const blocked:{catalogId:string;code:string}[]=[];
for(const fish of fishData){
 const scientific=(getBaseSpeciesScientificName(fish.scientificName||'')||'').trim();
 const env=getReviewedSpeciesKnowledgeForFish(fish)?.environment;
 const k=getReviewedSpeciesKnowledgeForFish(fish);
 const p=getReviewedCompatibilityProfileForFish(fish);
 const c=getCompatibilityCoreFieldCoverageRow(fish);
 const reason=(()=>{
  if(getCatalogIdentityBoundary(fish.id))return 'IDENTITY_HOLD';
  if(!/^[A-Z][a-z]+\s[a-z-]+$/u.test(scientific))return 'SCIENTIFIC_NAME_NOT_BINOMIAL';
  if(fish.scientificName.trim()!==scientific)return 'VARIANT_CANNOT_INHERIT_PAIR_PERMISSION';
  if(p?.reviewStatus!=='reviewed'||env?.evidence?.reviewStatus!=='reviewed'||k?.socialBehavior?.evidence?.reviewStatus!=='reviewed')return 'SPECIES_PROFILE_NOT_REVIEWED';
  if(!c.genericOnboardingReady||!c.decisionReady)return 'PROFESSIONAL_FIELDS_INCOMPLETE';
  if(p.waterType!=='freshwater'||env.waterType!=='freshwater')return 'NON_FRESHWATER_OR_MULTIPLE_WATER_TYPES';
  if(!valid(env.temperatureRangeC)||!valid(env.phRange)||!valid(env.hardnessDgh))return 'REVIEWED_WATER_PARAMETERS_MISSING';
  if(!['none','low'].includes(k.socialBehavior.territoriality||''))return 'TERRITORIALITY_UNVERIFIED_OR_RISK';
  if(!['none','low'].includes(k.socialBehavior.predationRisk||''))return 'PREDATION_UNVERIFIED_OR_RISK';
  if(!['none','low'].includes(k.socialBehavior.finNipping||''))return 'FIN_NIPPING_UNVERIFIED_OR_RISK';
  if(k.reproduction?.breedingAggression==='high'||k.reproduction?.breedingAggression==='medium')return 'BREEDING_AGGRESSION_PRESENT';
  if(!Number.isFinite(k.socialBehavior.minimumGroupSize??p.minimumGroupSize)||!(k.socialBehavior.minimumGroupSize??p.minimumGroupSize))return 'GROUP_MINIMUM_UNREVIEWED';
  if(!Number.isFinite(k.spaceAndGrowth?.minTankLengthCm)||!Number.isFinite(k.spaceAndGrowth?.minVolumeLiters)||!Number.isFinite(k.spaceAndGrowth?.adultLengthCm?.max))return 'TANK_FOOTPRINT_OR_ADULT_LENGTH_UNREVIEWED';
  if(k.spaceAndGrowth!.adultLengthCm!.max>7)return 'LARGE_ADULT_PREY_SIZE_SCOPE';
  return null;
 })();
 if(reason){blocked.push({catalogId:fish.id,code:reason});continue}
 all.push({id:fish.id,name:fish.name,scientific,waterType:'freshwater',
  temp:env!.temperatureRangeC!,ph:env!.phRange!,gh:env!.hardnessDgh!,
  minLengthCm:k!.spaceAndGrowth!.minTankLengthCm!,minLiters:k!.spaceAndGrowth!.minVolumeLiters!,
  minGroup:k!.socialBehavior!.minimumGroupSize??p!.minimumGroupSize!,
  adultLengthCm:k!.spaceAndGrowth!.adultLengthCm!.max!,
  behavior:k!.socialBehavior!.mode||'unknown',territoriality:k!.socialBehavior!.territoriality||'unknown',
  predationRisk:k!.socialBehavior!.predationRisk||'unknown',
  behaviorSourceIds:k!.socialBehavior!.evidence!.sourceIds,
  environmentSourceIds:env!.evidence!.sourceIds,
  breedingAggression:k!.reproduction?.breedingAggression||'unreviewed',
  existingReviewedPairCount:0});
}
const pairs=[];
for(let i=0;i<all.length;i++)for(let j=i+1;j<all.length;j++){
 const a=all[i],b=all[j];
 if(a.scientific===b.scientific)continue;
 const reviewed=getReviewedPairRule(a.id,b.id);
 if(reviewed?.verdict==='not_recommended'||reviewed?.verdict==='caution')continue;
 // Only pairs with meaningful interior overlaps, not mere boundary contact.
 const temp=intersect(a.temp,b.temp),ph=intersect(a.ph,b.ph),gh=intersect(a.gh,b.gh);
 if(temp.width<3||ph.width<0.5||gh.width<2)continue;
 const pairIds=[a.id,b.id].sort();
 const groupTotal=a.minGroup+b.minGroup;
 const listed=[a,b].sort((x,y)=>x.id.localeCompare(y.id));
 const score=Math.round((temp.width*5+ph.width*7+gh.width+Math.min(a.minLengthCm,b.minLengthCm)/30)*10)/10;
 pairs.push({pairKey:pairIds.join('__'),catalogIds:pairIds,
  exactScientificNames:listed.map(x=>x.scientific),
  names:listed.map(x=>x.name),
  reviewedParameterOverlap:{temperatureC:temp,ph,hardnessDgh:gh},
  groupMinimum:listed.map(x=>({id:x.id,min:x.minGroup})),
  speciesMinTankLengthCm:listed.map(x=>({id:x.id,value:x.minLengthCm})),
  combinedSchoolSizeMinimum:groupTotal,
  combinedSpaceEvaluated:false,
  adultLifeStageAndFryDirectPairReviewed:false,
  actualTankWaterAndAgeVerified:false,sourceDirectPairProof:null,
  independentReviewerStatus:'NOT_RUN',sourceRightsReviewStatus:'NOT_RUN',
  onlyDiscovery:true,
  rankScoreForResearchOrderOnly:score,
  compatibleVerdictAllowed:false,addToAquariumAllowed:false});
}
pairs.sort((a,b)=>b.rankScoreForResearchOrderOnly-a.rankScoreForResearchOrderOnly||a.pairKey.localeCompare(b.pairKey));
const target=[
 {ids:['sp_0469','sp_0053'],source:'https://aquainfo.nl/en/article/hyphessobrycon-amandae-ember-tetra/',name:'喷火灯 × 精灵鼠'},
 {ids:['sp_0469','sp_0468'],source:'https://aquainfo.nl/en/article/hyphessobrycon-amandae-ember-tetra/',name:'喷火灯 × 金三角灯'},
 {ids:['sp_0434','sp_0435'],source:'https://fishkeepershandbook.com/temperate-fish/white-cloud-mountain-minnow-care/',name:'白云金丝 × 斑马鱼'},
];
const selected=target.map(t=>{
 const ids=t.ids.slice().sort(),pair=pairs.find(x=>x.pairKey===ids.join('__'));
 assert.ok(pair,'requested exact species pair is NOT science-screened: '+t.name);
 const aliasIds=fishData.filter(f=>t.ids.some(id=>fishData.find(x=>x.id===id)?.scientificName===f.scientificName)).map(x=>x.id);
 return {...pair,publisherSourceCandidate:t.source,reviewPriority:'EXACT_ORIGINAL_RELATION_TO_VERIFY',
  catalogAliasesAtSameScientificName:aliasIds.filter(id=>!t.ids.includes(id)),
  cannotInheritPairAcrossAliases:true};
});
const result={
 schemaVersion:1,kind:'aqua_reviewed_professional_biological_pair_screening',
 generatedAt:new Date().toISOString(),screenedFrom:'existing_reviewer_approved_species_profiles_only',
 algorithmVersion:'exact-reviewed-ranges-and-behavior-v1',allFishCatalogCount:fishData.length,
 passedSingleSpeciesCoreCount:all.length,failedSingleSpeciesChecks:blocked.length,
 passingTwoSpeciesRangeCount:pairs.length,
 noTrafficFrequencyInferred:true,
 explicitPublisherSourceCandidates:target.map(x=>({pairName:x.name,source:x.source})),
 chosenPairs:selected,
 firstCandidates:pairs.slice(0,15),
 excludedByIdentityOrRiskSample:blocked.slice(0,15),
 allSourcePairReviewsNotYetRun:true,
 commercialRepublishingPermissionNotGranted:true,
 matchingRangeIsNotPairSafetyProof:true,
 positivePairRulesBefore:getCompatibilityEvidenceAudit().reviewedPairRules.filter(x=>x.verdict==='compatible').length,
 positivePairRulesAfter:getCompatibilityEvidenceAudit().reviewedPairRules.filter(x=>x.verdict==='compatible').length,
 promotionAllowed:false,domainRuleWrites:false,productionWrites:0
};
const out='evaluation/product/aqua-reviewed-harmonious-pair-screening-20261121.json';
writeFileSync(out,JSON.stringify(result,null,2)+'\n');
console.log('AQUA_REVIEWED_POSITIVE_DISCOVERY_SCREEN_PASS',JSON.stringify({
 reviewedSpecies:all.length,excluded:blocked.length,screenedPairs:pairs.length,
 selected:selected.map(x=>({ids:x.catalogIds,name:x.names,overlap:x.reviewedParameterOverlap,aliases:x.catalogAliasesAtSameScientificName})),
 approvedPositivePairRules:result.positivePairRulesAfter,
 out
}));
