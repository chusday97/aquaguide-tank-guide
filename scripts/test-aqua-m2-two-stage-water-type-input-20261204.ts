/** T2 exact user-editable waterType evidence gaps. No mutations or model calls. */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import type {Aquarium} from '../src/types';
import {evaluateCompatibilityDecision} from '../src/modules/knowledge/compatibilityKnowledge';
import {evaluateCompatibilityTwoStages} from '../src/services/compatibility/compatibility-two-stage.service';

const fish=(id: string)=>{
 const f=fishData.find(item=>item.id===id);
 assert.ok(f,'Unknown fixed fish '+id);
 return f;
};
const groups=[
 {id:'cardinal_panda',fishIds:['sp_0432','sp_0443']},
 {id:'green_screen_no_direct_pair',fishIds:['sp_0468','sp_0469']},
 {id:'mini_parrot_angel_identity_hold',fishIds:['sp_0021','sp_0446']},
];
const baseline: Aquarium={
 id:'no-cloud-water-type-qa',name:'Only test',fishes:[],
 waterType:undefined,dimensions:undefined,targetTemperature:undefined,ph:undefined,
};
const dimensions={length:'120',width:'45',height:'45'};
const variants=[
 {id:'new_tank',tank:baseline},
 {id:'only_water_type',tank:{...baseline,waterType:'Freshwater'}},
 {id:'only_dimensions',tank:{...baseline,dimensions}},
 {id:'only_measured_water',tank:{...baseline,targetTemperature:'24',ph:'7'}},
 {id:'all_except_water_type',tank:{...baseline,dimensions,targetTemperature:'24',ph:'7'}},
 {id:'all_known',tank:{...baseline,dimensions,waterType:'Freshwater',targetTemperature:'24',ph:'7'}},
] as const;
let actionableCount=0;
let exactReasonCount=0;
let tested=0;
for(const group of groups) {
 const items=group.fishIds.map(id=>({species:fish(id),quantity:8,origin:'candidate' as const,candidateLifeStage:'adult' as const}));
 for (const variant of variants) {
  const domain=evaluateCompatibilityDecision({items,tank:variant.tank});
  const actual=evaluateCompatibilityTwoStages({items,tank:variant.tank});
  const missingCodes=domain.missingData.map(rule=>rule.code);
  const actionable= !variant.tank.waterType && missingCodes.some(code=>[
   'missing_water_type','tank_water_type_missing','positive_tank_water_unverified',
  ].includes(code));
  const inputCount=actual.stocking.missingUserInputs.filter(item=>item.field==='water_type').length;
  assert.equal(actual.stocking.status,domain.status,group.id+' '+variant.id+': status');
  assert.equal(actual.stocking.canAddNow,false,group.id+' '+variant.id+': must not auto add');
  assert.equal(inputCount,actionable?1:0,group.id+' '+variant.id+': waterType belongs to user when unrecorded');
  if (actionable) {
   actionableCount++;
   assert.equal(actual.stocking.pendingSystemEvidence.some(rule=>
    ['tank_water_type_missing','missing_water_type'].includes(rule.code)),
    false,group.id+' '+variant.id+': do not mislabel missing tank input as science review');
  }
  if (missingCodes.includes('missing_water_type')||missingCodes.includes('tank_water_type_missing'))exactReasonCount++;
  for (const systemOwned of ['positive_pair_direct_evidence_missing','species_identity_unresolved','candidate_water_type_missing']) {
   if(missingCodes.includes(systemOwned))
    assert.ok(actual.stocking.pendingSystemEvidence.some(rule=>rule.code===systemOwned),
      group.id+' '+variant.id+': preserve original reviewed source/identity/PairRule gap '+systemOwned);
  }
  tested++;
 }
}
assert.equal(tested,18);
assert.ok(actionableCount>=8 && exactReasonCount>=6);
console.log('AQUA_TWO_STAGE_TANK_WATER_TYPE_USER_INPUT_PASS',JSON.stringify({
 pairedDomainAndTwoStageCalls:tested,actionableWaterTypeCases:actionableCount,
 exactTankWaterTypeDomainReasonCases:exactReasonCount,
 unauthorizedStockings:0,sourceAndIdentityPendingPreserved:true,productionWrites:0
}));
