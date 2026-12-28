import assert from 'node:assert/strict';
import {extractModelObservedFacts,classifyModelObservationRelations} from '../apps/api/src/aquarium-qa-v2-observation-model';
import {currentEligibleSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';

const current=currentEligibleSemanticCareCandidates();
const care08=current.find(x=>x.id==='care_08')!;
const care19=current.find(x=>x.id==='care_19')!;
assert.ok(care08&&care19);
const question='我的鱼身上出现黑色绒毛，可是水草很干净，这是黑毛藻吗？';
const extraction=await extractModelObservedFacts(question,async()=>({facts:[
 {subject:'fish_body',polarity:'observed',quote:'鱼身上出现黑色绒毛'},
 {subject:'aquatic_plant',polarity:'negated',quote:'水草很干净'},
 {subject:'aquatic_plant',polarity:'observed',quote:'这是黑毛藻吗'},
]}));
assert.equal(extraction.status,'applied');
assert.equal(extraction.facts[2].polarity,'suspected');
const relation=classifyModelObservationRelations(extraction.facts,[care08])[0];
assert.equal(relation.relation,'contrast_differential');
assert.equal(relation.citationAllowed,false);
assert.equal(relation.authority,'non_authoritative');
const filter=await extractModelObservedFacts('滤筒出水越来越小',async()=>({facts:[
 {subject:'filter_equipment',polarity:'observed',quote:'滤筒出水越来越小'},
]}));
assert.equal(classifyModelObservationRelations(filter.facts,[care19])[0].relation,'direct_support');
for(const invalid of [
 {facts:[{subject:'fish_body',polarity:'observed',quote:'原问题里不存在的东西'}]},
 {facts:[{subject:'human_heart',polarity:'observed',quote:'鱼身上'}]},
 {facts:[{subject:'fish_body',polarity:'observed',quote:100}]},
 {facts:'not an array'},
]){
 const r=await extractModelObservedFacts(question,async()=>invalid);
 assert.equal(r.status,'fallback');assert.equal(r.facts.length,0);
}
const fail=await extractModelObservedFacts(question,async()=>{throw Error('network failed')});
assert.equal(fail.status,'fallback');assert.equal(fail.reason,'provider_error');
assert.equal(fail.facts.length,0);
console.log('MODEL_OBSERVATION_GROUNDED_QUOTE_AND_CITATION_PERMISSION_PASS');
