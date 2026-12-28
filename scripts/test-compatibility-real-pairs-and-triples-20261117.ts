/**
 * Aqua compatibility P0 evidence-backed user journeys (LOCAL ONLY).
 * Eight common two-/three-species combinations, no mocked engine/evidence.
 * Current M2 policy: former green outputs without approved direct pair proof
 * are explicitly insufficient; reviewed hard conflicts must not downgrade.
 * These cases exercise decisions, source citations and non-bypassable holds.
 * They do not certify all 308 eligible species or real-world compatibility.
 */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {getReviewedCompatibilityProfileForFish} from '../src/data/compatibilityEvidence';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {getPublicApprovedCatalogGhReview} from '../src/data/catalogReviewedPublicProjection';
import {evaluateCompatibilityDecision} from '../src/modules/knowledge/compatibilityKnowledge';
import {buildCompatibilityDecisionPlan} from '../src/services/compatibility/compatibility-decision-plan.service';
import {getTankCompatibilityAddPolicy} from '../src/services/compatibility/compatibility.service';
import type {Aquarium} from '../src/types';

const tank:Aquarium={
 id:'acceptance-100x45x45',name:'本地隔离混养验收缸',
 fishes:[],waterType:'Freshwater',targetTemperature:'25',
 dimensions:{length:'100',width:'45',height:'45'},
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
};
const scenarios=[
 {id:'two_unproved_positive',ids:['sp_0436','sp_0443'],expected:'insufficient_data',plan:'need_information'},
 {id:'two_gh_source_only_no_false_hard_block',ids:['sp_0431','sp_0436'],expected:'caution',plan:'need_information'}, {id:'two_not_recommended',ids:['sp_0432','sp_0434'],expected:'not_recommended',plan:'do_not_mix'},
 {id:'two_insufficient',ids:['sp_0431','sp_0021'],expected:'insufficient_data',plan:'need_information'},
 {id:'three_unproved_positive',ids:['sp_0436','sp_0437','sp_0443'],expected:'insufficient_data',plan:'need_information'},
 {id:'three_gh_source_only_no_false_hard_block',ids:['sp_0431','sp_0432','sp_0443'],expected:'insufficient_data',plan:'need_information'}, {id:'three_not_recommended',ids:['sp_0432','sp_0434','sp_0443'],expected:'not_recommended',plan:'do_not_mix'},
 {id:'three_insufficient',ids:['sp_0431','sp_0443','sp_0021'],expected:'insufficient_data',plan:'need_information'},
] as const;
const saved=[];
for(const scenario of scenarios){
 const items=scenario.ids.map((id,index)=>{
  const species=fishData.find(f=>f.id===id);
  assert.ok(species,'catalog ID must exist: '+id);
  return {species,quantity:Math.max(1,getReviewedCompatibilityProfileForFish(species)?.minimumGroupSize??1),
   origin:index===scenario.ids.length-1?'candidate' as const:'existing' as const};
 });
 const evaluate=(ordered:typeof items)=>evaluateCompatibilityDecision({tank,items:ordered});
 const decision=evaluate(items);
 const reverse=evaluate([...items].reverse());
 const plan=buildCompatibilityDecisionPlan(decision);
 assert.equal(decision.status,scenario.expected,scenario.id+' actual decision changed');
 assert.equal(reverse.status,decision.status,scenario.id+' order bias');
 assert.equal(decision.pairResults.length,items.length*(items.length-1)/2,scenario.id+' missing pair');
  assert.equal(plan.verdict,scenario.plan,scenario.id+' action must match conclusion');
  if (scenario.id.includes('gh_source_only')) {
    assert.ok(scenario.ids.every(id=>getPublicApprovedCatalogGhReview(id)===null),
      'source-only GH ranges must not be promoted without Field Authority');
    assert.equal(decision.blockingRules.some(rule=>rule.code==='gh_range_conflict'),false,
      'unreviewed GH source alone cannot create a reviewed hard-block');
    assert.notEqual(decision.status,'compatible','missing GH authority and direct pair proof cannot be green');
    assert.ok(decision.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'),
      'source-only GH comparison is not a positive PairRule');
  } assert.ok(decision.summary.trim().length>=10,scenario.id+' requires a non-empty, concrete summary');
 // Snapshot the actual engine verdict before asserted expected-literal narrowing.
 // This keeps all safety-branch assertions meaningful even with a fixed fixture list.
 const actualStatus:string=decision.status;
 const ruleGroups=[...decision.blockingRules,...decision.warningRules,...decision.missingData,...decision.passedRules];
 const cited=ruleGroups.filter(r=>(r.citations?.length??0)>0);
 if(actualStatus==='compatible'){ 
  assert.equal(decision.blockingRules.length,0);
  assert.equal(decision.missingData.length,0);
  assert.equal(decision.metadata.decisionReadiness,'reviewed');
  assert.ok(cited.length>0,'not guaranteed safe without any reviewed citations');
 }
 if(actualStatus==='caution'){ 
  assert.ok(decision.warningRules.length>0,'caution must show specific rule');
  assert.ok(decision.warningRules.some(r=>r.citations.length>0),'caution must cite source');
 }
 if(decision.status==='not_recommended'){
  assert.ok(decision.blockingRules.length>0,'no hard-stop reason');
  assert.ok(decision.blockingRules.some(r=>r.citations.length>0),'hard-stop source missing');
  assert.equal(getTankCompatibilityAddPolicy(decision.status),'block');
 }
 const heldSpecies=items.filter(item=>Boolean(getCatalogIdentityBoundary(item.species.id)));
 if(decision.status==='insufficient_data'){
  if (heldSpecies.length>0) {
    assert.ok(heldSpecies.every(item=>!getReviewedCompatibilityProfileForFish(item.species)),
      'unresolved commercial identity MUST not inherit reviewed species permission');
  } else {
    assert.ok(decision.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'),
      'otherwise verified identities still need direct, reviewed positive pair evidence');
  }
  assert.equal(decision.metadata.decisionReadiness,'unknown');
  assert.equal(getTankCompatibilityAddPolicy(decision.status),'complete_information');
 }
 saved.push({id:scenario.id,species:items.map(i=>i.species.name),status:decision.status,
  quantity:items.map(i=>i.quantity),summary:decision.summary,
  citedRules:cited.length,blocking:decision.blockingRules.map(r=>r.code),
  warning:decision.warningRules.map(r=>r.code),
  unknownIdentity:heldSpecies.map(x=>({name:x.species.name,code:getCatalogIdentityBoundary(x.species.id)!.code})),
  plan:plan.verdict});
}
console.log('AQUA_COMPATIBILITY_8_REAL_SPECIES_DECISION_ACCEPTANCE_PASS',JSON.stringify({cases:saved},null,2));
