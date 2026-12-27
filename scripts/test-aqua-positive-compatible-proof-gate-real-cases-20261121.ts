/** 2026-11-21 positive-only science acceptance (actual catalog, Domain engine).
 * This test does not assert biological safety from synthetic/stubbed facts.
 * Frozen historical November 18 report remains as it was; current expected
 * statuses now reflect missing direct positive proof, not weaker review.
 */
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { evaluateSpeciesCombination, evaluateTankCompatibility, getTankCompatibilityAddPolicy } from '../src/services/compatibility/compatibility.service';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';
import { executeSpeciesAddition, reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';
import { getReviewedPairRule } from '../src/data/compatibilityEvidence';
import type { Aquarium, Fish } from '../src/types';

const fish=(id:string):Fish=>{
 const item=fishData.find(x=>x.id===id);
 assert.ok(item,'missing real fish '+id);
 return item;
};
const [agassizi,neon,panda,guppy,blackSkirt,betta]=
 ['sp_0017','sp_0431','sp_0443','sp_0436','sp_0010','sp_0259'].map(fish);
const ids=[agassizi.id,neon.id,panda.id];
const tank:Aquarium={
 id:'positive-verdict-science-only-local',name:'证据核验隔离缸',fishes:[],
 waterType:'Freshwater',targetTemperature:'25',ph:'7.0',
 dimensions:{length:'100',width:'45',height:'45'},
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
};
const original=evaluateCompatibilityDecision({
 tank,
 items:[agassizi,neon,panda].map((species,index)=>({
  species,quantity:5,origin:index===2?'candidate' as const:'existing' as const
 }))
});
assert.equal(original.status,'insufficient_data','previously green 3 species must not be green without reviewed direct pairing');
assert.equal(original.metadata.domainStatus,'insufficient_data');
assert.equal(original.metadata.decisionReadiness,'unknown');
assert.equal(getTankCompatibilityAddPolicy(original.status),'complete_information');
const notProven=original.missingData.filter(r=>r.code==='positive_pair_direct_evidence_missing');
assert.equal(new Set(notProven.map(r=>[...r.affectedSpeciesIds].sort().join('|'))).size,3,'verify every one of 3 two-fish pairs independently');
assert.ok(notProven.every(r=>r.reviewStatus==='draft'&&r.citations.length===0),'unknown proof must not be stamped reviewed');
assert.ok(!original.passedRules.some(r=>r.code==='compatibility_clear'),'generic no-conflict cannot be a positive permission');
assert.ok(ids.every(id=>!original.missingData.some(r=>r.code==='positive_species_risk_fields_unverified' && r.affectedSpeciesIds.includes(id))),
  '8/8 reviewed source fields should be preserved as reviewed, not falsely called missing');

// Full reviewed species fields + tank + life-stage STILL cannot grant green
// when none of the specific direct pairs has a reviewed compatible rule.
const adultBatch=(id:string)=>({
 id:'audited-'+id,quantity:5,entryDate:'2026-11-01T00:00:00Z',
 lifeStage:'adult' as const,reproductiveState:'normal' as const,
 stateUpdatedAt:'2026-11-20T00:00:00Z'
});
const context={
 tank,
 existingSpecies:[agassizi,neon].map(species=>({
  species,record:{quantity:5,batches:[adultBatch(species.id)]}
 })),
 candidateSpecies:panda,
 candidateLifeStage:'adult' as const
};
const gaps=getPositiveCompatibilityProofGaps([agassizi,neon,panda],undefined,context);
assert.equal(gaps.filter(g=>g.code==='positive_pair_direct_evidence_missing').length,3);
assert.ok(!gaps.some(g=>g.code==='positive_life_stage_unverified'));
assert.ok(!gaps.some(g=>g.code==='positive_tank_space_unverified'));
assert.ok(!gaps.some(g=>g.code==='positive_tank_water_unverified'));
assert.ok(!gaps.some(g=>g.code==='positive_species_risk_fields_unverified'));
assert.ok(!ids.some((id,i)=>ids.slice(i+1).some(other=>getReviewedPairRule(id,other)?.verdict==='compatible')),
  'current source audit: no direct affirmative conclusion to allow');

// Missing each user input returns its own TRUE gap. Don't pretend the
// missing scientific pair evidence is the user's task to supply.
const incompleteTank={...tank,ph:undefined,
 dimensions:{...tank.dimensions,width:''}};
const incomplete=getPositiveCompatibilityProofGaps([agassizi,neon],undefined,{
 ...context,tank:incompleteTank,candidateLifeStage:undefined,
 existingSpecies:[{species:agassizi,record:{quantity:5,batches:[]}}]
});
for(const code of ['positive_pair_direct_evidence_missing','positive_tank_space_unverified',
 'positive_tank_water_unverified','positive_life_stage_unverified'])
 assert.ok(incomplete.some(g=>g.code===code),code+' must be explicit');
// Species-only assessment is a non-binding preliminary screen; it can be
// compatible even when the exact same fish cannot be authorized for a tank.
const speciesScreen=evaluateSpeciesCombination([agassizi,neon,panda]);
assert.equal(speciesScreen.status,'compatible','initial traits screen is not stocking permission');
assert.equal(original.status,'insufficient_data','real tank still needs direct reviewed positive PairRules');
assert.ok(original.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'),
 'preliminary compatible cannot bypass independent positive proof');

// Real existing reviewed harm MUST NOT be softened or reclassified as green.
const directHard=evaluateCompatibilityDecision({tank,items:[
 {species:betta,quantity:1,origin:'existing'},
 {species:guppy,quantity:5,origin:'candidate'}
]});
assert.equal(directHard.status,'not_recommended');
assert.ok(directHard.blockingRules.some(r=>r.code==='single_housing_required'));
const directCaution=evaluateCompatibilityDecision({tank,items:[
 {species:blackSkirt,quantity:5,origin:'existing'},
 {species:guppy,quantity:5,origin:'candidate'}
]});
assert.equal(directCaution.status,'caution');
assert.ok(directCaution.warningRules.some(r=>r.code==='fin_nipping_target_vulnerability'));
const mixedCaution=evaluateCompatibilityDecision({tank,items:[
 {species:blackSkirt,quantity:5,origin:'existing'},
 {species:guppy,quantity:5,origin:'existing'},
 {species:panda,quantity:5,origin:'candidate'}
]});
assert.equal(mixedCaution.status,'insufficient_data',
 'known caution + unknown positive pair should stop admission');
assert.match(mixedCaution.summary,/已有谨慎风险/);
assert.ok(mixedCaution.warningRules.some(r=>r.code==='fin_nipping_target_vulnerability'));
assert.equal(getTankCompatibilityAddPolicy(mixedCaution.status),'complete_information');

const planned=reviewSpeciesAdditions({
 aquarium:tank,items:[agassizi,neon,panda].map(species=>({fishId:species.id,quantity:5})),
 speciesCatalog:fishData
});
assert.equal(planned?.status,'insufficient_data');
assert.equal(planned?.policy,'complete_information');
const executed=executeSpeciesAddition({
 aquarium:tank,aquariums:[tank],items:[agassizi,neon,panda].map(species=>({fishId:species.id,quantity:5})),
 speciesCatalog:fishData,confirmedCaution:true
});
assert.equal(executed.added,false,'even confirm=true must not override missing science');
assert.equal(executed.reason,'missing_information');
assert.equal(executed.aquariums[0].fishes.length,0);
console.log('AQUA_POSITIVE_COMPAT_SCIENCE_GATE_REAL_FISH_PASS',JSON.stringify({
 species:ids,
 priorGreenNow:original.status,
 eachUnprovedDirectPair:notProven.length,
 reviewedCorePreserved:true,
 fullTankAndStageStillMissingDirectPair:gaps.filter(g=>g.code==='positive_pair_direct_evidence_missing').length,
 explicitUserGaps:incomplete.map(g=>g.code),
 reviewedHardRiskStayed:directHard.status,
 reviewedCautionStayed:directCaution.status,
 reviewedCautionStillVisibleWithUnknown:mixedCaution.status,
 plannedStatus:planned?.status,
 plannedPolicy:planned?.policy,
 actualAddAttempt:executed.added,
 noSyntheticScience:true,
 noProdWrites:true
}));
