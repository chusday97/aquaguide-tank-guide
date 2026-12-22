/** Negative-only scientific substitute screening. These are NOT validated
 * compatibility recommendations; no direct positive PairRule exists.
 */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {getCompatibilityScreenedAlternatives} from '../src/services/compatibility/compatibility-alternative-screening.service';
import {evaluateTankCompatibility,getCompatibilityDecision} from '../src/services/compatibility/compatibility.service';
import {getReviewedCompatibilityProfileForFish,getReviewedPairRule} from '../src/data/compatibilityEvidence';
import type {Fish,Aquarium} from '../src/types';
const f=(id:string)=>{const fish=fishData.find(x=>x.id===id);assert.ok(fish);return fish};
const tank:Aquarium={id:'screening-local',name:'review-screening',fishes:[],
 waterType:'Freshwater',targetTemperature:'25',ph:'7',dimensions:{length:'160',width:'50',height:'50'}};
const chosen=[f('sp_0017'),f('sp_0431')];
const undersized={...tank,dimensions:{length:'100',width:'45',height:'45'}};
const alternativesIn100cm=getCompatibilityScreenedAlternatives(chosen,undersized,100);
assert(alternativesIn100cm.every(option=>option.species.id!=='sp_0020'),
 'actual 100cm tank must reject the reviewed 120cm minimum-length candidate');
assert(alternativesIn100cm.length>0,
 'verified shorter-space candidates should not disappear solely because a longer candidate is excluded');
assert.equal(getCompatibilityScreenedAlternatives(chosen,{...tank,hardnessDgh:'20'}).length,0,
 'actual measured GH outside all reviewed overlaps cannot yield a candidate');
const alt=getCompatibilityScreenedAlternatives(chosen,tank);
assert.ok(alt.length>0,'source-reviewed low-risk candidates should be surfaced when present');
assert(alt.some(option=>option.species.id==='sp_0020'),
 'larger actual tank may screen the 120cm candidate as a pending alternative');
for(const option of alt){
 assert.equal(option.label,'待核验替代候选');
 assert.ok(option.temperatureOverlap[0]<=25&&option.temperatureOverlap[1]>=25);
 assert.ok(option.phOverlap[0]<=7&&option.phOverlap[1]>=7);
 assert.ok(option.hardnessOverlap[1]-option.hardnessOverlap[0]>=2);
 assert.ok(option.assumedCandidateGroupSize>=1);
 assert.ok(option.unverifiedDirectPairs>=1);
 assert.ok(!getReviewedPairRule(chosen[0].id,option.species.id)
   ||getReviewedPairRule(chosen[0].id,option.species.id)?.verdict!=='compatible');
 // Species-only screening is not the admission policy. Test the actual tank intent
 // with explicit adult stages and real tank dimensions; missing pairing proof must block.
 const planned = evaluateTankCompatibility({
  tank, intent:'planned_addition',
  existingSpecies: chosen.map(species => ({species,record:{quantity:8,batches:[{
   id:'screening-'+species.id,quantity:8,entryDate:'2026-11-01T00:00:00Z',
   lifeStage:'adult' as const,reproductiveState:'normal' as const,stateUpdatedAt:'2026-11-20T00:00:00Z',
  }]}})),
  candidateSpecies:option.species,candidateQuantity:option.assumedCandidateGroupSize,candidateLifeStage:'adult',
 });
 assert.notEqual(getCompatibilityDecision(planned,'planned_addition').addPolicy,'allow');
 assert.ok(planned.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'));
 assert.notEqual(option.species.scientificName,chosen[0].scientificName);
 assert.ok(!getReviewedCompatibilityProfileForFish(option.species)?.behaviorTraits.some(x=>/predatory|single_housing/u.test(x)));
}
assert.equal(getCompatibilityScreenedAlternatives([f('sp_0259'),f('sp_0436')],tank).length,0,
 'a genuine solitary/high-risk resident must not receive fictitious compatible companions');
assert.equal(getCompatibilityScreenedAlternatives([f('sp_0017'),f('sp_0431'),f('sp_0443')],tank).length,0,
 'a retained risky or unresolved group must not receive cosmetic alternatives');
console.log('AQUA_EVIDENCE_BOUNDED_ALTERNATIVE_SCREENING_SAFETY_PASS',JSON.stringify({
 eligible:alt.map(x=>({id:x.species.id,name:x.species.name,temperatureOverlap:x.temperatureOverlap,phOverlap:x.phOverlap,directPairsPending:x.unverifiedDirectPairs})),
 confirmedCompatible:0,addPermitCount:0,solitaryFallback:'single_or_separate_tank',
 unfoundedPositiveClaims:0,productionWrites:0
}));
