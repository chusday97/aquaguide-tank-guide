import assert from 'node:assert/strict';
import {currentEligibleSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';
import {extractObservedFacts,relateSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-observation-relations';

const candidates=currentEligibleSemanticCareCandidates();
const get=(id:string)=>candidates.find(x=>x.id===id)!;
assert.ok(get('care_08')&&get('care_04')&&get('care_19'));
const classify=(q:string,id:string)=>relateSemanticCareCandidates(q,[get(id)])[0];
assert.equal(classify('鱼身上长了黑色绒毛，水草很干净，这是黑毛藻吗？','care_08').relation,'contrast_differential');
assert.equal(classify('缸壁上覆盖褐色细粉','care_08').relation,'direct_support');
assert.equal(classify('我的鱼眼蒙白了，但是缸水仍然清澈','care_04').relation,'contrast_differential');
assert.equal(classify('滤筒回水口比前天小了','care_19').relation,'direct_support');
assert.ok(extractObservedFacts('鱼身上有黑毛，水草很干净').some(x=>x.subject==='aquatic_plant'&&x.polarity==='negated'));
for(const x of candidates){assert.equal(x.reviewStatus,'pending');assert.equal(x.authority,'non_authoritative')}
const fake={...get('care_08'),id:'care_09',reviewStatus:'reviewed' as const};
const dubious=relateSemanticCareCandidates('鱼缸水白浊',[fake as never])[0];
assert.equal(dubious.citationAllowed,false);
console.log('OBSERVED_ENTITY_RELATION_PROTOCOL_PASS');
