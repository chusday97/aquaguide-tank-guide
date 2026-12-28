/** Reviewed-risk positive grant owner split, local test.
 * No new scientific claims, no new addition permit.
 */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {getPositiveCompatibilityProofGaps} from '../src/services/compatibility/compatibility-positive-proof-gate';
import {getCompatibilityMissingExplanation,getCompatibilityTankSettingsPanel} from '../src/services/compatibility/compatibility-missing-explanation.service';
import type {Fish,Aquarium} from '../src/types';
const f=(id:string):Fish=>{
 const fish=fishData.find(f=>f.id===id);assert.ok(fish);return fish;
};
const left=f('sp_0017'),right=f('sp_0431');
const setup:Aquarium={id:'owner-split-local',name:'owner-split',fishes:[],waterType:'Freshwater',
 targetTemperature:'25',dimensions:{length:'',width:'40',height:'40'},equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}};
const gaps=getPositiveCompatibilityProofGaps([left,right],undefined,{
 tank:setup,candidateSpecies:right,existingSpecies:[{species:left,record:{quantity:3,batches:[]}}]
});
const result=getCompatibilityMissingExplanation({status:'insufficient_data',missingData:gaps});
assert.ok(result.missingScience.includes('positive_pair_direct_evidence_missing'));
assert.ok(result.missingTank.includes('positive_tank_space_unverified'));
assert.ok(result.missingTank.includes('positive_tank_water_unverified'));
assert.ok(result.missingTank.includes('positive_life_stage_unverified'));
assert.equal(getCompatibilityTankSettingsPanel(result.missingTank),'size');
assert.match(result.systemAction??'',/Aqua.*每一对物种.*直接兼容证据/u);
assert.match(result.userAction??'',/长、宽、高/u);
assert.match(result.userAction??'',/pH/u);
assert.match(result.userAction??'',/生命阶段/u);
assert.match(result.headline,/还有 1 组配对缺少已审核的直接兼容证据/u);
assert.doesNotMatch(result.headline,/缺少真实鱼缸条件/u);
const withoutSpace=getCompatibilityTankSettingsPanel(['positive_tank_water_unverified','positive_pair_direct_evidence_missing']);
assert.equal(withoutSpace,'parameters');
assert.equal(getCompatibilityTankSettingsPanel(['positive_pair_direct_evidence_missing']),null);
const pureScience=getCompatibilityMissingExplanation({
 status:'insufficient_data',missingData:gaps.filter(x=>x.code==='positive_pair_direct_evidence_missing')
});
assert.match(pureScience.headline,/还有 1 组配对/u);
assert.equal(pureScience.userAction,null);
assert.match(pureScience.systemAction??'',/Aqua/);
console.log('AQUA_POSITIVE_COMPAT_GAP_OWNER_SPLIT_PASS',JSON.stringify({
 userFields:result.missingTank,science:result.missingScience,
 settingsPanel:'size',scienceOnlyPanel:null,
 noSourceFaked:true,noStockingPermit:true
}));
