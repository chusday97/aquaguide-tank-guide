import assert from 'node:assert/strict';
import {fishData} from '../../data/fishData';
import {getReviewedCompatibilityProfileForFish} from '../../data/compatibilityEvidence';
import {evaluateCompatibilityDecision} from '../../modules/knowledge/compatibilityKnowledge';
import {getCompatibilityDecision} from './compatibility.service';
import {buildBeginnerCompatibilityAction} from './compatibility-action.service';
import {buildCompatibilityDecisionPlan} from './compatibility-decision-plan.service';

const tank = {
  id:'only-in-memory-T2',
  name:'Aqua T2 home-aquarium',
  fishes:[],
  waterType:'Freshwater',
  targetTemperature:'25',
  ph:'6.6',
  hardnessDgh:'6',
  dimensions:{length:'120',width:'50',height:'50'},
  equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'},
} as any;
const run = (ids: string[]) => {
  const items = ids.map((id,i) => {
    const fish=fishData.find(f=>f.id===id);
    assert.ok(fish,'canonical species missing: '+id);
    return {
      species:fish,
      quantity:Math.max(1,getReviewedCompatibilityProfileForFish(fish)?.minimumGroupSize??1),
      origin:i===ids.length-1?'candidate':'existing',
    } as const;
  });
  return evaluateCompatibilityDecision({tank,items});
};

for(const [name,ids] of [
  ['宝莲灯＋熊猫鼠',['sp_0432','sp_0443']],
  ['红绿灯＋红鼻剪刀',['sp_0431','sp_0433']],
] as const){
  const decision=run([...ids]);
  const action=buildBeginnerCompatibilityAction(decision,'planned_addition');
  const current=buildBeginnerCompatibilityAction(decision,'current_tank');
  const policy=getCompatibilityDecision(decision,'planned_addition');
  const plan=buildCompatibilityDecisionPlan(decision);

  assert.equal(decision.status,'caution',name+' risk remains yellow');
  assert.ok(decision.missingData.some(r=>r.code==='positive_pair_direct_evidence_missing'),name+' requires a real reviewed direct PairRule');
  assert.equal(policy.addPolicy,'complete_information',name+' server must not permit stocking');
  assert.equal(action.verdict,'need_information',name+' planned advice must agree with API');
  assert.equal(plan.verdict,'need_information',name+' user plan must agree with API');
  assert.equal(action.authorityLevel,'information_required',name+' reason classification');
  assert.ok(action.sourceRuleCodes.includes('positive_pair_direct_evidence_missing'),name+' source reason visible');
  assert.match(action.immediateAction,/备选清单/);
  assert.doesNotMatch(action.immediateAction,/少量加入|可以按当前计划加入/);
  assert.equal(current.verdict,'add_with_conditions',name+' already-stocked observation is not an addition permission');
  assert.ok(!current.immediateAction.includes('先保留到备选清单'),name+' existing livestock factual registration is unchanged');
  console.log('T2_REAL_YELLOW_REVIEWED_PAIR_ACTION_MATCHES_ADD_POLICY_PASS',name);
}

const red=run(['sp_0439','sp_0436']);
assert.equal(red.status,'not_recommended');
assert.equal(buildBeginnerCompatibilityAction(red,'planned_addition').verdict,'do_not_mix');
assert.equal(getCompatibilityDecision(red,'planned_addition').addPolicy,'block');
console.log('T2_HARD_RED_RISK_AND_ADMISSION_STILL_BLOCKED_PASS');

const redWithProofGap=run(['sp_0431','sp_0432','sp_0443']);
assert.equal(redWithProofGap.status,'not_recommended');
assert.equal(buildBeginnerCompatibilityAction(redWithProofGap,'planned_addition').verdict,'do_not_mix',
  'hard red risk cannot be downgraded by the missing direct PairRule');
assert.ok(getCompatibilityDecision(redWithProofGap,'planned_addition').addPolicy!=='allow');
console.log('T2_TRIPLE_RED_REMAINS_NOT_RECOMMENDED_PASS');

const identity=run(['sp_0021','sp_0446']);
assert.notEqual(buildBeginnerCompatibilityAction(identity,'planned_addition').verdict,'add',
  'unreviewed merchant identity is never automatically green');
console.log('T2_MERCHANT_VARIETY_IDENTITY_NOT_GREEN_PASS');

const temperature=run(['sp_0439','sp_0435']);
assert.notEqual(buildBeginnerCompatibilityAction(temperature,'planned_addition').verdict,'add',
  'temperature conflict cannot silently become green');
console.log('T2_TEMPERATURE_RISK_NOT_GREEN_PASS');

console.log('AQUA_T2_REAL_6_CASE_PLANNED_POSITIVE_PAIR_PROOF_ADVICE_QA_PASS',{
  cases:6,newReviewerApprovals:0,modelCalls:0,productionWrites:0,
});
