/** Reviewed-evidence substitute SCREENING, not "can coexist" or add approval.
 * Keep original residents; replace only the last planned species.
 * Human-readable candidates remain provisional until their direct pair and
 * real-tank conditions have been independently reviewed.
 */
import type { Aquarium, Fish } from '../../types';
import { fishData } from '../../data/fishData';
import { getCatalogIdentityBoundary } from '../../data/catalogIdentityBoundaries';
import { getReviewedCompatibilityProfileForFish, getReviewedPairRule } from '../../data/compatibilityEvidence';
import { getReviewedSpeciesKnowledgeForFish } from '../../modules/knowledge/speciesKnowledge';
import { getLifeType } from '../../modules/species/species.service';
import { getCompatibilityCoreFieldCoverageRow } from './compatibility-field-coverage.service';
import { evaluateTankCompatibility } from './compatibility.service';

export type CompatibilityScreenedAlternative = {
 species: Fish;
 label: '待核验替代候选';
 temperatureOverlap: [number, number];
 phOverlap: [number, number];
 hardnessOverlap: [number, number];
 /** Hypothetical minimum candidate shoal for discovery, never recorded stock. */
 assumedCandidateGroupSize: number;
 checkedRuleCount: number;
 unverifiedDirectPairs: number;
};

type Bounds={min:number,max:number};
type ReviewedConditions={waterType:string,temp:Bounds,ph:Bounds,gh:Bounds,minGroup:number,size:Fish['size']};
const sizeRank=(size:Fish['size'])=>size==='Small'?1:size==='Medium'?2:size==='Large'?3:0;
const validBounds=(value:unknown):value is Bounds=>Boolean(value&&typeof value==='object'
 &&Number.isFinite((value as Bounds).min)&&Number.isFinite((value as Bounds).max)
 &&(value as Bounds).max>(value as Bounds).min);
const reviewedConditions=(fish:Fish):ReviewedConditions|null=>{
 if(getCatalogIdentityBoundary(fish.id))return null;
 const coverage=getCompatibilityCoreFieldCoverageRow(fish);
 if(!coverage.genericOnboardingReady||!coverage.decisionReady)return null;
 const profile=getReviewedCompatibilityProfileForFish(fish);
 const knowledge=getReviewedSpeciesKnowledgeForFish(fish);
 const environment=knowledge?.environment;
 const social=knowledge?.socialBehavior;
 const groupSize=social?.minimumGroupSize??profile?.minimumGroupSize
  ?? (['harem','variable'].includes(social?.mode||'') ? 1 : undefined);
 if(profile?.reviewStatus!=='reviewed'||!profile.waterType
  ||environment?.evidence?.reviewStatus!=='reviewed'
  ||social?.evidence?.reviewStatus!=='reviewed'
  ||!Number.isSafeInteger(groupSize)||!(groupSize && groupSize>0)
  ||!validBounds(environment.temperatureRangeC)||!validBounds(environment.phRange)
  ||!validBounds(environment.hardnessDgh))return null;
 return {waterType:profile.waterType,temp:environment.temperatureRangeC,
  ph:environment.phRange,gh:environment.hardnessDgh,minGroup:groupSize,size:fish.size};
};

export const getCompatibilityScreenedAlternatives=(
 selectedSpecies:readonly Fish[],tank?:Aquarium|null,limit=3
):CompatibilityScreenedAlternative[]=>{
 if(selectedSpecies.length<2||limit<=0)return [];
 const retained=selectedSpecies.slice(0,-1);
 const retainedConditions=retained.map(reviewedConditions);
 if(retainedConditions.some(x=>!x))return [];
 const retainedSocial=retained.map(fish=>getReviewedSpeciesKnowledgeForFish(fish)?.socialBehavior);
 if(retainedSocial.some(s=>s?.evidence?.reviewStatus!=='reviewed'
  ||!['none','low'].includes(s.territoriality||'')
  ||!['none','low'].includes(s.finNipping||'')
  ||!['none','low'].includes(s.predationRisk||'')))return [];
 // Preserve actual recorded residents when available; otherwise use the
 // source-reviewed minimum group as a discovery assumption, not tank stock.
 const assumedResidentQuantity=(fish:Fish,min:number)=>{
  const recorded=tank?.fishes.filter(item=>item.fishId===fish.id)
   .reduce((sum,item)=>sum+Math.max(0,item.quantity||0),0)??0;
  return recorded>0?recorded:min;
 };
 const discoveryResidents=retained.map((species,index)=>({species,
  record:{quantity:assumedResidentQuantity(species,retainedConditions[index]!.minGroup)}
 }));
 if(retained.length>=2){
  for(let index=0;index<retained.length;index++){
   const existing=evaluateTankCompatibility({tank,scope:tank?'tank':'species_only',
    intent:tank?'planned_addition':'record_existing',
    existingSpecies:discoveryResidents.filter((_,other)=>other!==index),
    candidateSpecies:retained[index],candidateQuantity:discoveryResidents[index].record.quantity,
    candidateLifeStage:'unknown'});
   if(existing.blockingRules.length||existing.warningRules.length)return [];
  }
 }
 const used=new Set(selectedSpecies.map(f=>f.id));
 const baseTaxon=(f:Fish)=>(f.scientificName||'').trim().toLowerCase().split(/\s+/u).slice(0,2).join(' ');
 const existingTaxa=new Set(retained.map(baseTaxon));
 const alternatives:CompatibilityScreenedAlternative[]=[];
 for(const candidate of fishData){
  if(used.has(candidate.id)||existingTaxa.has(baseTaxon(candidate)))continue;
  if(getLifeType(candidate)!=='fish'||candidate.temperament!=='Peaceful')continue;  const candidateSizeRank=sizeRank(candidate.size);
  if(!candidateSizeRank||retained.some(anchor=>{
   const anchorRank=sizeRank(anchor.size);
   return !anchorRank||Math.abs(anchorRank-candidateSizeRank)>1;
  }))continue;
  const reviewedBehavior=getReviewedSpeciesKnowledgeForFish(candidate)?.socialBehavior;
  // Candidates must be genuinely gentle, size-compatible, and have reviewed
  // low-risk territorial, predation, and fin-nipping fields.
  if(reviewedBehavior?.evidence?.reviewStatus!=='reviewed'
   ||reviewedBehavior.territoriality!=='none'
   ||!['none','low'].includes(reviewedBehavior.predationRisk||'')
   ||!['none','low'].includes(reviewedBehavior.finNipping||''))continue;
  if(retainedSocial.some(s=>['medium','high'].includes(s?.finNipping||''))
   &&['medium','high'].includes(reviewedBehavior.finNipVulnerability||''))continue;
  const own=reviewedConditions(candidate);
  if(!own||!retainedConditions.every(c=>c!.waterType===own.waterType))continue;
  const behavior=getReviewedCompatibilityProfileForFish(candidate);
  if(behavior?.behaviorTraits.some(trait=>/predatory|solitary|single_housing|aggressive/u.test(trait))
    ||behavior?.predationTargets.some(target=>/fish|shrimp|snail/u.test(target)))continue;
  const conditions=[...retainedConditions as ReviewedConditions[],own];
  const temp:[number,number]=[
   Math.max(...conditions.map(c=>c.temp.min)),
   Math.min(...conditions.map(c=>c.temp.max)),
  ];
  const ph:[number,number]=[
   Math.max(...conditions.map(c=>c.ph.min)),
   Math.min(...conditions.map(c=>c.ph.max)),
  ];
  const gh:[number,number]=[
   Math.max(...conditions.map(c=>c.gh.min)),
   Math.min(...conditions.map(c=>c.gh.max)),
  ];
  // A narrow boundary-only intersection is not grounds for recommending.
  // These are conservative discovery cutoffs, never positive proof.
  if(temp[1]-temp[0]<2.5||ph[1]-ph[0]<0.5)continue;
  if(gh[1]-gh[0]<2)continue;
  const actualTemp=Number(tank?.targetTemperature),actualPh=Number(tank?.ph);
  if(tank && (tank.waterType==='Freshwater'?'freshwater':'saltwater')!==own.waterType)continue;
  if(tank?.targetTemperature&&Number.isFinite(actualTemp)
    &&(actualTemp<temp[0]||actualTemp>temp[1]))continue;
  if(tank?.ph&&Number.isFinite(actualPh)&&(actualPh<ph[0]||actualPh>ph[1]))continue;
  const measuredGh=tank?.hardnessDgh?.trim();
  if(measuredGh){
   const ghValue=Number(measuredGh);
   if(!Number.isFinite(ghValue)||ghValue<gh[0]||ghValue>gh[1])continue;
  }
  // The species-only screen cannot prove actual tank dimensions or life-stage
  // safety. Keep those as explicit gaps; never turn a candidate into permission.
  const outcome=evaluateTankCompatibility({
   tank,scope:tank?'tank':'species_only',
   intent:tank?'planned_addition':'record_existing',
   existingSpecies:discoveryResidents,
   candidateSpecies:candidate,candidateQuantity:own.minGroup,
   candidateLifeStage:'unknown',
  });
  if(outcome.status==='not_recommended'||outcome.status==='caution'
    ||outcome.blockingRules.length||outcome.warningRules.length)continue;
  if(outcome.missingData.some(rule=>![
   'positive_pair_direct_evidence_missing','positive_life_stage_unverified',
   'positive_tank_water_unverified','positive_tank_context_unverified',
   'positive_tank_space_unverified',
  ].includes(rule.code)))continue;
  const pending=retained.filter(anchor=>{
   const direct=getReviewedPairRule(anchor.id,candidate.id);
   return !direct||direct.verdict!=='compatible'||direct.reviewStatus!=='reviewed'
    ||!direct.citations?.length||!direct.citations.every(c=>c.reviewStatus==='reviewed');
  }).length;
  if(!pending)continue;
  alternatives.push({species:candidate,label:'待核验替代候选',
   temperatureOverlap:temp,phOverlap:ph,
   hardnessOverlap:gh,
   assumedCandidateGroupSize:own.minGroup,
   checkedRuleCount:outcome.passedRules.filter(r=>r.reviewStatus==='reviewed').length,
   unverifiedDirectPairs:pending});
 }
 return alternatives.sort((a,b)=>b.checkedRuleCount-a.checkedRuleCount
  ||a.unverifiedDirectPairs-b.unverifiedDirectPairs
  ||a.species.id.localeCompare(b.species.id)).slice(0,limit);
};