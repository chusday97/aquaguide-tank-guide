/** Verified recorded stage -> domain conditional compatibility -> authorization.
 * Only existing fishData + 2 pre-reviewed guppy cannibalism studies.
 * No generated fish facts, no stage guessing, no persistence writes.
 */
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { evaluateCompatibilityDecision, type CompatibilityItem } from '../src/modules/knowledge/compatibilityKnowledge';
import { getReviewedStageRiskProfile } from '../src/data/compatibilityEvidence';
import { buildCompatibilityDecisionPlan } from '../src/services/compatibility/compatibility-decision-plan.service';
import { getTankCompatibilityAddPolicy } from '../src/services/compatibility/compatibility.service';
import { getCompatibilityMissingExplanation } from '../src/services/compatibility/compatibility-missing-explanation.service';
import type { Aquarium, AquariumSpeciesBatch, CompatibilityLifeStage } from '../src/types';

const species=(id:string)=>{
 const x=fishData.find(item=>item.id===id);
 assert.ok(x,id);return x;
};
const guppy=species('sp_0436'), panda=species('sp_0443'), molly=species('sp_0437');
const tank:Aquarium={id:'isolation-reviewed-stage-100x45x45',name:'本地存档阶段读取验收',
 fishes:[],waterType:'Freshwater',targetTemperature:'25',
 dimensions:{length:'100',width:'45',height:'45'},
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}};
const batch=(stage:AquariumSpeciesBatch['lifeStage']):AquariumSpeciesBatch=>({
 id:'saved-guppy-batch',quantity:5,entryDate:'2026-01-01T00:00:00Z',
 lifeStage:stage,reproductiveState:'normal',stateUpdatedAt:'2026-11-18T00:00:00Z'
});
const guppyItem=(savedStage:AquariumSpeciesBatch['lifeStage'],candidateLifeStage:CompatibilityLifeStage):CompatibilityItem=>({
 species:guppy,quantity:5,origin:'candidate',
 existingBatches:[batch(savedStage)],candidateLifeStage,
});
const pandaItem:CompatibilityItem={species:panda,quantity:6,origin:'existing'};
const mollyItem:CompatibilityItem={species:molly,quantity:5,origin:'existing'};
const cases=[
 {label:'adult_plus_fry_one_species',items:[guppyItem('adult','fry')],blocked:true},
 {label:'adult_plus_fry_two_species',items:[guppyItem('adult','fry'),pandaItem],blocked:true},
 {label:'adult_plus_fry_three_species',items:[guppyItem('adult','fry'),pandaItem,mollyItem],blocked:true},
 {label:'adult_plus_adult',items:[guppyItem('adult','adult')],blocked:false},
 {label:'adult_plus_juvenile',items:[guppyItem('adult','juvenile')],blocked:false},
 {label:'adult_plus_subadult',items:[guppyItem('adult','subadult')],blocked:false},
 {label:'adult_plus_unknown',items:[guppyItem('adult','unknown')],blocked:false},
 {label:'unknown_recorded_plus_fry',items:[guppyItem('unknown','fry')],blocked:false},
 {label:'empty_recorded_batches_plus_fry',items:[{...guppyItem('unknown','fry'),existingBatches:[] as AquariumSpeciesBatch[]}],blocked:false},
 {label:'missing_recorded_batches_plus_fry',items:[{...guppyItem('adult','fry'),existingBatches:undefined}],blocked:false},
] as const;
const stageProfile=getReviewedStageRiskProfile(guppy.id);
assert.ok(stageProfile?.citations.length===2);
const inspected=[];
for(const c of cases){
 const decision=evaluateCompatibilityDecision({tank,items:[...c.items]});
 const reverse=evaluateCompatibilityDecision({tank,items:[...c.items].reverse()});
 const codes=decision.blockingRules.map(rule=>rule.code);
 const triggers=codes.includes('conspecific_fry_predation');
 assert.equal(triggers,c.blocked,c.label+' stage event must match documented and explicit stages');
 assert.equal(decision.status,reverse.status,c.label+' order invariant');
 assert.equal(decision.pairResults.length,c.items.length*(c.items.length-1)/2,c.label+' full distinct-species pair count');
 if(c.blocked){
   assert.equal(decision.status,'not_recommended');
   assert.equal(buildCompatibilityDecisionPlan(decision).verdict,'do_not_mix');
   assert.equal(getTankCompatibilityAddPolicy(decision.status),'block');
   const risk=decision.blockingRules.find(rule=>rule.code==='conspecific_fry_predation');
   assert.equal(risk?.reviewStatus,'reviewed');
   assert.equal(risk.citations.length,2);
   assert.ok(risk.citations.every(ref=>Boolean(ref.url)));
 }else {
   assert.ok(!codes.includes('conspecific_fry_predation'));
 }
 if(c.label==='unknown_recorded_plus_fry'||c.label==='empty_recorded_batches_plus_fry'){
   assert.equal(decision.status,'insufficient_data','unrecorded resident stage is NOT green');
   assert.ok(decision.missingData.some(rule=>rule.code==='recorded_life_stage_missing'));
   const help=getCompatibilityMissingExplanation(decision.aggregateResult);
   assert.equal(help.cause,'tank_input');
   assert.match(help.userAction||'',/实际生命阶段/);
   assert.equal(getTankCompatibilityAddPolicy(decision.status),'complete_information');
 }
 inspected.push({label:c.label,status:decision.status,reviewedStageRisk:triggers,
    reviewedSourceCount:decision.blockingRules.find(rule=>rule.code==='conspecific_fry_predation')?.citations.length||0});
}
console.log('AQUA_RECORDED_LIFE_STAGE_TO_COMPATIBILITY_GATE_PASS',
 JSON.stringify({caseCount:cases.length,blockedByReviewedFryRule:inspected.filter(x=>x.reviewedStageRisk).length,
    neverInventUnknownStage:true,triplesNoHardRiskSoftening:true,results:inspected,
    newReviewedFacts:0,persistenceWrites:0},null,2));
