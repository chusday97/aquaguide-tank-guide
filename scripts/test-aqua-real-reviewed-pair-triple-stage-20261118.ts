/**
 * Aqua reviewed-evidence real two-/three-fish regression, local only.
 * Reuse actual catalog IDs, reviewed profiles and production Domain engine.
 * Do not precompute or inject outcomes, new species facts, or fake citation data.
 */
import assert from 'node:assert/strict';
import { writeFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfileForFish, getReviewedStageRiskProfile } from '../src/data/compatibilityEvidence';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { evaluateTankCompatibility } from '../src/services/compatibility/compatibility.service';
import { buildCompatibilityDecisionPlan } from '../src/services/compatibility/compatibility-decision-plan.service';
import { selectVisibleCompatibilityCautions } from '../src/lib/compatibility/rule-semantics';
import type { Aquarium, Fish } from '../src/types';

const tank: Aquarium = {
  id:'aqua-20261118-reviewed-real-cases', name:'100x45x45cm 本地隔离真实组合测试',
  fishes: [], waterType:'Freshwater', targetTemperature:'25',
  dimensions:{length:'100',width:'45',height:'45'},
  equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
};
const species = (id:string):Fish => {
  const fish=fishData.find(x=>x.id===id);
  assert.ok(fish,'catalog species must exist '+id);
  return fish;
};
// 2026-11-21 positive-science migration: a reviewed risk is still visible,
// but another pair lacking a direct reviewed positive relationship prevents
// the WHOLE planned combination from claiming green/stocking authority.
// Historical 2026-11-18 statuses remain in their immutable validation report.
const cases = [
  {name:'神仙鱼×红绿灯（极小型猎物界限）', ids:['sp_0446','sp_0431'],expected:'caution', required:['predation_scope_uncertain','territorial_pressure_context'],exclude:['predation_risk']},
  {name:'神仙鱼×红绿灯×熊猫鼠（不漏极小型猎物风险）',ids:['sp_0446','sp_0431','sp_0443'],expected:'insufficient_data',required:['predation_scope_uncertain','territorial_pressure_context'],positiveProofGap:true,exclude:['predation_risk']},
  {name:'神仙鱼×七彩神仙鱼（不越界把中型鱼标成极小猎物）',ids:['sp_0446','sp_0447'],expected:'not_recommended',required:['tank_temperature_conflict'],exclude:['predation_risk','predation_scope_uncertain']},
  {name:'红宝石鱼×红绿灯（已审小鱼捕食）',ids:['sp_0054','sp_0431'],expected:'not_recommended',required:['predation_risk','tank_temperature_conflict'],exclude:[]},
  {name:'红宝石鱼×孔雀鱼×熊猫鼠（两对风险不被安全对冲淡）',ids:['sp_0054','sp_0436','sp_0443'],expected:'not_recommended',required:['predation_risk'],exclude:[]},
  {name:'黑斑水虎×孔雀鱼（捕食＋物种缸）',ids:['sp_0140','sp_0436'],expected:'not_recommended',required:['predation_risk','species_tank_required'],exclude:[]},
  {name:'黑斑水虎×红绿灯×熊猫鼠（两对捕食不被第三鱼冲淡）',ids:['sp_0140','sp_0431','sp_0443'],expected:'not_recommended',required:['predation_risk','species_tank_required'],exclude:[]},
  {name:'刺鳅×孔雀鱼（特定捕食对象）',ids:['sp_0131','sp_0436'],expected:'not_recommended',required:['predation_risk'],exclude:[]},
  {name:'半月斗鱼×孔雀鱼（单养已审门禁）',ids:['sp_0259','sp_0436'],expected:'not_recommended',required:['single_housing_required'],exclude:[]},
  {name:'黑裙鱼×孔雀鱼（追鳍与目标脆弱性）',ids:['sp_0010','sp_0436'],expected:'caution',required:['fin_nipping_target_vulnerability'],exclude:['predation_risk']},
  {name:'黑裙鱼×孔雀鱼×熊猫鼠（追鳍风险继承）',ids:['sp_0010','sp_0436','sp_0443'],expected:'insufficient_data',required:['fin_nipping_target_vulnerability'],positiveProofGap:true,exclude:['predation_risk']},
  {name:'阿卡西短鲷×孔雀鱼（pH条件性风险）',ids:['sp_0017','sp_0436'],expected:'caution',required:['ph_range_edge_overlap'],exclude:['predation_risk']},
  {name:'阿卡西短鲷×红绿灯×熊猫鼠（繁殖防御是情境风险）',ids:['sp_0017','sp_0431','sp_0443'],expected:'insufficient_data',required:[],positiveProofGap:true,exclude:['breeding_territory_active','predation_risk']},
  {name:'红草尾孔雀鱼×孔雀鱼×红绿灯（鱼苗证据不外推至成鱼）',ids:['sp_0143','sp_0436','sp_0431'],expected:'insufficient_data',required:['ph_range_edge_overlap'],positiveProofGap:true,exclude:['predation_risk','fry_predation_risk']},
  {name:'宝莲灯×白云金丝×熊猫鼠（已审温度冲突）',ids:['sp_0432','sp_0434','sp_0443'],expected:'not_recommended',required:['temperature_range_conflict'],exclude:[]},
  {name:'红绿灯×迷你鹦鹉鱼×熊猫鼠（身份HOLD）',ids:['sp_0431','sp_0021','sp_0443'],expected:'insufficient_data',required:['species_identity_unresolved'],exclude:['predation_risk']},
] as const;
const ranks:Record<string,number>={compatible:0,caution:1,insufficient_data:2,not_recommended:3};
const checked=[] as Array<Record<string,unknown>>;
for(const entry of cases){
  const items=entry.ids.map((id,index)=>{
    const fish=species(id);
    const profile=getReviewedCompatibilityProfileForFish(fish);
    return {species:fish,quantity:Math.max(1,profile?.minimumGroupSize??1),origin:index===entry.ids.length-1?'candidate' as const:'existing' as const};
  });
  const decision=evaluateCompatibilityDecision({tank,items});
  const reordered=evaluateCompatibilityDecision({tank,items:[...items].reverse()});
  const plan=buildCompatibilityDecisionPlan(decision);
  assert.equal(decision.status,entry.expected,entry.name+' expected status');
  assert.equal(reordered.status,decision.status,entry.name+' reorder invariance');
  assert.equal(decision.pairResults.length,items.length*(items.length-1)/2,entry.name+' full pair graph');
  assert.ok(decision.pairResults.every(p=>ranks[decision.status] >= ranks[p.status]),entry.name+' aggregate may not soften pair result');
  const rules=[...decision.blockingRules,...decision.warningRules,...decision.missingData,...decision.passedRules];
  const codes=rules.map(x=>x.code);
  const visibleCautionRules=decision.status==='caution' ? selectVisibleCompatibilityCautions(decision.warningRules) : [];
  if(decision.status==='caution' && decision.warningRules.some(rule=>rule.code==='predation_scope_uncertain' && rule.reviewStatus==='reviewed' && rule.citations.length)){
    assert.ok(visibleCautionRules.some(rule=>rule.code==='predation_scope_uncertain'),entry.name+' visible 3 rules must not drop reviewed prey-scope uncertainty');
  }
  for(const key of entry.required){
    const matches=rules.filter(x=>x.code===key);
    assert.ok(matches.length>0,entry.name+' must use existing reviewed fact: '+key);
    if(key!=='species_identity_unresolved'){
      assert.ok(matches.some(x=>x.reviewStatus==='reviewed' && x.citations.length>0),entry.name+' '+key+' must carry reviewed, clickable provenance');
    }else assert.ok(getCatalogIdentityBoundary('sp_0021'));
  }
  if('positiveProofGap' in entry && entry.positiveProofGap){
    const missingDirect = decision.missingData.filter(rule => rule.code === 'positive_pair_direct_evidence_missing');
    assert.ok(missingDirect.length > 0, entry.name+' must expose missing direct pair proof');
    assert.ok(missingDirect.every(rule => rule.reviewStatus === 'draft' && rule.citations.length === 0),
      entry.name+' missing science cannot pretend to have reviewed citations');
    assert.equal(plan.verdict,'need_information',entry.name+' may not grant positive addition');
  }
  for(const forbidden of entry.exclude)assert.ok(!codes.includes(forbidden),entry.name+' unsupported risk claim '+forbidden);
  if(entry.name.includes('极小型猎物') || entry.name.includes('极小型鱼')){
    assert.ok(decision.warningRules.some(x=>x.code==='predation_scope_uncertain'),entry.name+' need scoped caution');
    assert.ok(!decision.blockingRules.some(x=>x.code==='predation_risk'),entry.name+' cannot invent hard prey threshold');
  }
  if(decision.status==='not_recommended')assert.equal(plan.verdict,'do_not_mix');
  if(decision.status==='insufficient_data')assert.equal(plan.verdict,'need_information');
  checked.push({
    case:entry.name,ids:[...entry.ids],species:items.map(x=>x.species.name),
    status:decision.status,plan:plan.verdict,
    blocking:decision.blockingRules.map(x=>({code:x.code,sourceCount:x.citations.length})),
    warnings:decision.warningRules.map(x=>({code:x.code,sourceCount:x.citations.length})),
    visibleCautionEvidence:visibleCautionRules.map(x=>({code:x.code,sourceCount:x.citations.length})), 
    missing:decision.missingData.map(x=>x.code),
    pairStatuses:decision.pairResults.map(x=>({species:[x.speciesA.name,x.speciesB.name],status:x.status})),
    requiredEvidenceRuleCodes:[...entry.required],
  });
}
// Independent stage-sensitive baseline: same guppy species, adult batches
// and known fry stage. A generic catalogue verdict cannot assume a life stage.
const guppy=species('sp_0436');
const stageRule=getReviewedStageRiskProfile(guppy.id);
assert.ok(stageRule?.citations.length===2);
const adultBatch={id:'guppy-adults',quantity:5,entryDate:'2026-01-01T00:00:00Z',lifeStage:'adult' as const,reproductiveState:'normal' as const,stateUpdatedAt:'2026-11-18T00:00:00Z'};
const reviews=Object.fromEntries((['fry','adult','unknown'] as const).map(lifeStage=>{
 const result=evaluateTankCompatibility({
   tank, existingSpecies:[{species:guppy,record:{quantity:5,batches:[adultBatch]}}],
   candidateSpecies:guppy,candidateLifeStage:lifeStage,
 });
 return [lifeStage,{status:result.status,
   stageRiskCodes:result.blockingRules.map(x=>x.code),
   riskSources:result.blockingRules.filter(x=>x.code==='conspecific_fry_predation').flatMap(x=>x.citations.map(c=>c.id))}];
}));
assert.equal(reviews.fry.status,'not_recommended');
assert.ok(reviews.fry.stageRiskCodes.includes('conspecific_fry_predation'));
assert.equal(reviews.fry.riskSources.length,2);
assert.ok(!reviews.adult.stageRiskCodes.includes('conspecific_fry_predation'));
assert.ok(!reviews.unknown.stageRiskCodes.includes('conspecific_fry_predation'));
const summary={
  suite:'aqua.real.reviewed-conditional-pair-triple-stage.20261118',
  cases:checked.length,
  pairCases:checked.filter(x=>(x.ids as string[]).length===2).length,
  tripleCases:checked.filter(x=>(x.ids as string[]).length===3).length,
  statusCounts:Object.fromEntries(['compatible','caution','not_recommended','insufficient_data'].map(s=>[s,checked.filter(x=>x.status===s).length])),
  scopedExistingPreyFactSurfaced:true,
  reviewedSourcesAssertedOnRequiredRiskRules:true,
  multiPairHardStopNeverSoftened:true,
  fryStageDirectEngineReviewedSources:reviews.fry.riskSources.length,
  fullUserFacingLifecycleStagePathVerified:false,
  newFishBaseFields:0,
  reviewedScienceFieldsPromoted:0,
  productionWrites:0,
};
const artifact={summary,cases:checked,stage:{guppyId:guppy.id,reviewedRiskSources:stageRule.citations.map(x=>x.id),directEngineResults:reviews,productIntegrationGap:'The generic CompatibilityItem type does not carry life-stage/batches; stages are present only in a stage-aware direct engine call. Do not infer fry risk without explicit stage.'},
  limits:['100x45x45cm local isolation tank, not a clinical life-size tank recommendation','All compatibility statuses belong to current reviewed snapshot, not absolute real-world safety','No new external research or noncommercial dataset import']};
const out='evaluation/product/aqua-real-reviewed-compatibility-pair-triple-stage-20261118.json';
writeFileSync(out,JSON.stringify(artifact,null,2)+'\n');
console.log('AQUA_16_REAL_REVIEWED_COMPATIBILITY_ACCEPTANCE_PASS',JSON.stringify(summary));
