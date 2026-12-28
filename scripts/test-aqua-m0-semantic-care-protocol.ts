import assert from 'node:assert/strict';
import {selectSemanticCareCandidates,currentEligibleSemanticCareCandidates} from '../apps/api/src/aquarium-qa-v2-semantic-care-pilot';
const candidates=currentEligibleSemanticCareCandidates();
assert.equal(candidates.length,19,'candidate list changes need new review');
assert.ok(candidates.every(x=>x.reviewStatus==='pending'&&x.authority==='non_authoritative'));
const observed=[];
const positive=await selectSemanticCareCandidates('玻璃上褐色粉末',async(question,items)=>{observed.push(items.map(x=>x.id));return{ids:['care_08']}});
assert.deepEqual(positive.guides.map(x=>x.id),['care_08']);
assert.ok(observed[0].includes('care_08'));
for(const value of [{ids:['care_09']},{ids:['invented_guide']},{ids:['care_08','care_08']},{ids:['care_04','care_06','care_08']},null]){
 const r=await selectSemanticCareCandidates('我的鱼缸发生了异常',async()=>value);
 assert.equal(r.status,'fallback');assert.equal(r.guides.length,0);
}
const wrong=await selectSemanticCareCandidates('咖啡机的出水突然很小',async()=>{throw Error('should not call external semantic provider')});
assert.equal(wrong.reason,'non_aquarium');assert.equal(wrong.guides.length,0);
const failure=await selectSemanticCareCandidates('沉木上长了黑色小毛',async()=>{throw Error('offline')});
assert.equal(failure.reason,'provider_error');assert.equal(failure.guides.length,0);
console.log('SEMANTIC_CANDIDATE_PROTOCOL_FAIL_CLOSED_PASS 19 approved-for-pilot pending-only, invalid IDs, high risk, provider failure, out-of-domain');
