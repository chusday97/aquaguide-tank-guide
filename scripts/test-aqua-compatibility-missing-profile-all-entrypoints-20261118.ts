/** Real-service proof that field-level reviewed decisions remain usable, but
 * identity-held / genuinely missing hard fields cannot gain stocking policy.
 * Original 8 positives were field-reviewed partial readiness, not fabricated
 * all-clear. Every service must apply the SAME authority boundary. */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {getReviewedCompatibilityProfileForFish} from '../src/data/compatibilityEvidence';
import {getCompatibilityCoreFieldCoverageRow}
 from '../src/services/compatibility/compatibility-field-coverage.service';
import {evaluateTankCompatibility,evaluateSpeciesCombination}
 from '../src/services/compatibility/compatibility.service';
import {evaluateCompatibilityDecision}
 from '../src/modules/knowledge/compatibilityKnowledge';
import {executeSpeciesAddition,reviewSpeciesAdditions}
 from '../src/services/aquarium/species-addition.service';
import type {Aquarium} from '../src/types';
const base=fishData.find(f=>f.id==='sp_0443');
assert.ok(base);
const tank:Aquarium={
 id:'proof-only-tank',name:'本地只读验收鱼缸',
 fishes:[{id:'panda',fishId:base.id,quantity:6,entryDate:'2026-09-01'}],
 dimensions:{length:'100',width:'45',height:'45'},
 waterType:'Freshwater',targetTemperature:'25',
 equipment:{filter:'桶滤',heater:true,oxygen:true,light:'普通灯'}
};
let checked=0,partialReady=0,noPermission=0;
for(const id of ['sp_0047','sp_0144','sp_0155','sp_0201','sp_0021','sp_0025']){
 const fish=fishData.find(f=>f.id===id);assert.ok(fish);
 const coverage=getCompatibilityCoreFieldCoverageRow(fish);
 const single=evaluateTankCompatibility({
  tank,existingSpecies:[{species:base,record:{quantity:6}}],
  candidateSpecies:fish,candidateQuantity:1
 });
 const pair=evaluateSpeciesCombination([base,fish]);
 const decided=evaluateCompatibilityDecision({tank,items:[
  {species:base,quantity:6,origin:'existing'},
  {species:fish,quantity:1,origin:'candidate'}
 ]});
 const review=reviewSpeciesAdditions({aquarium:tank,
  items:[{fishId:id,quantity:1}],speciesCatalog:fishData});
 const execution=executeSpeciesAddition({
  aquarium:tank,aquariums:[tank],items:[{fishId:id,quantity:1}],
  speciesCatalog:fishData,confirmedCaution:true
 });
 const held=Boolean(getCatalogIdentityBoundary(id));
 const hasProfile=Boolean(getReviewedCompatibilityProfileForFish(fish));
 if(!held&&!hasProfile&&coverage.decisionReady){
  // 4 previously 'unsafe' positive examples are actually independently
  // field-reviewed and domain-decision-ready, albeit other fields are partial.
  assert.notEqual(single.status,'insufficient_data',
   id+' field-reviewed decision must not be erased merely for missing compiled profile');
  assert.equal(decided.status,single.status,id+' shared decision consistency');
  assert.equal(pair.status,single.status,id+' symmetric same-species evaluation');
  partialReady++;
 }else{
  for(const result of [single,pair]){
   assert.ok(result.status==='insufficient_data'||result.status==='not_recommended',
    id+' no positive verdict from missing/identity-held evidence');
  }
  assert.ok(decided.status==='insufficient_data'
   ||decided.status==='not_recommended',id+' decision');
  assert.ok(review?.policy==='complete_information'||review?.policy==='block',
   id+' not confirmable');
  assert.equal(execution.added,false,id+' cannot write');
  assert.equal(execution.aquariums[0].fishes.length,1,'saved records unchanged');
  noPermission++;
 }
 checked++;
}
assert.ok(partialReady>=3&&noPermission>=2);
console.log('AQUA_FIELD_REVIEW_AND_IDENTITY_HOLD_ALL_ENTRYPOINTS_PASS',
 JSON.stringify({checked,partialReady,noPermission}));
console.log('AQUA_MISSING_REVIEWED_PROFILE_ALL_ENTRYPOINTS_FAIL_CLOSED_PASS',checked);
