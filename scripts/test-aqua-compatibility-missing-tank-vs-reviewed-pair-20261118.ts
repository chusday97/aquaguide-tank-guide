/** Aqua compatibility P0: unknown tank size != confirmed undersized; validated
 * species profile != all conditions known; no arbitrary 60L/20% green UI.
 * These use real catalog/authority data, not synthetic species rules. */
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getReviewedCompatibilityProfileForFish}
 from '../src/data/compatibilityEvidence';
import {evaluateCompatibilityDecision}
 from '../src/modules/knowledge/compatibilityKnowledge';
import {evaluateSpeciesForAquarium,getAquariumVolumeLiters}
 from '../src/lib/speciesFitEngine';
import type {Aquarium,Fish} from '../src/types';
const get=(id:string)=>{const x=fishData.find(f=>f.id===id);
 assert.ok(x,'catalog species '+id);return x as Fish};
const agassizii=get('sp_0017'),guppy=get('sp_0436');
assert.ok(getReviewedCompatibilityProfileForFish(agassizii));
assert.ok(getReviewedCompatibilityProfileForFish(guppy));
const tank=(dimensions?:Aquarium['dimensions']):Aquarium=>({
 id:'compat-screen-real-reviewed-pair',name:'用户未完整填写鱼缸',
 fishes:[],waterType:'Freshwater',targetTemperature:'25',
 ...(dimensions?{dimensions}:{})
});
const noTankDimensions=tank();
assert.equal(getAquariumVolumeLiters(noTankDimensions),null);
const fit=evaluateSpeciesForAquarium(agassizii,noTankDimensions);
assert.ok(fit.confirmations.some(x=>x.type==='missing_length'
 && x.detail.includes('60cm') && x.detail.includes('尚未记录')));
assert.ok(!fit.warnings.some(x=>x.type==='length_too_short'),
 'unknown is NEVER an observed shortfall');
assert.ok(!fit.hardBlocks.some(x=>x.type==='length_too_short'));
const pair=(t:Aquarium)=>evaluateCompatibilityDecision({tank:t,items:[
 {species:agassizii,quantity:1,origin:'candidate'},
 {species:guppy,quantity:1,origin:'candidate'}]});
const unknown=pair(noTankDimensions).aggregateResult;
assert.equal(unknown.status,'insufficient_data');
assert.ok(unknown.missingData.some(x=>x.code==='tank_volume_missing'));
assert.deepEqual(unknown.missingData.map(x=>x.code),['tank_volume_missing'],
 'one missing tank measurement set must not be repeated per fish as multiple missing lengths');
assert.ok(!unknown.blockingRules.some(x=>x.code==='predation_risk'
 ||x.code==='tank_length_below_species_minimum'));
assert.ok(!unknown.warningRules.some(x=>x.code==='length_too_short'),
 'canonical merged result must not resurrect legacy unmeasured length as warning');
const shortTank=tank({length:'45',width:'30',height:'35'});
const shortFit=evaluateSpeciesForAquarium(agassizii,shortTank);
assert.ok(shortFit.warnings.some(x=>x.type==='length_too_short'
 && x.detail.includes('45cm')), 'real 45cm can be below reviewed 60cm');
assert.ok(!shortFit.confirmations.some(x=>x.type==='missing_length'));
const complete=tank({length:'60',width:'30',height:'35'});
const actual=pair(complete).aggregateResult;
assert.equal(actual.status,'caution',
 'reviewed species in 60cm tank has caution, not blanket not-recommended');
assert.equal(actual.missingData.length,0);
assert.ok(actual.warningRules.some(x=>x.code==='ph_range_edge_overlap'),
 'pH touch at 7 remains a genuine caution');
assert.ok(actual.warningRules.some(x=>x.code==='minimum_group_not_met'),
 'a proposed single guppy does not satisfy reviewed minimum group');
const jsx=readFileSync('src/components/CompatibilityRiskCalculator.tsx','utf8');
assert.doesNotMatch(jsx,/getAquariumVolumeLiters\([^\n]+\)\s*\|\|\s*60/u,
 'UI must not invent a default tank 60L');
assert.doesNotMatch(jsx,/estimatedBioloadPercent|20% \(安全充裕\)|当前过滤配置动态演算/u,
 'fake physical stocking-safety percentage removed');
assert.ok(jsx.includes('负荷尚未完成可靠核验'));
assert.ok(jsx.includes('关键资料不足，暂无法判定混养安全'),
 'unknown tank metrics should not automatically accuse species profiles');
console.log('AQUA_COMPAT_2_REVIEWED_SPECIES_VS_UNKNOWN_TANK_FIT_TRUE_FAILURE_BOUNDARY_PASS',
 JSON.stringify({species:[agassizii.id,guppy.id],
 unknown:{status:unknown.status,missing:unknown.missingData.map(x=>x.code),
 warnings:unknown.warningRules.map(x=>x.code)},
 complete:{status:actual.status,missing:actual.missingData.length,
 warnings:actual.warningRules.map(x=>x.code)}}));
