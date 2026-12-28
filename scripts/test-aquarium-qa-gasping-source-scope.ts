import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {getGaspingObservationChoices} from '../src/components/care/care-observation-choices';
const ask=async(question:string)=>{
 const answer=await answerAquariumQuestion({question},{
  runtimeRunner:async query=>{
   const runtime=await runAquariumExternalEvidenceRuntime(query,async()=>[]);
   return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,requiredTier:null,searchModel:null,extractionModel:null,discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,extractedItemCount:0,sourceFetches:[],errorCode:null}};
  },generator:async()=>{throw Error('offline-model')},knowledgeGapRecorder:async()=>undefined,
 });
 return answer;
};
const urgent=[
 '孔雀鱼突然一直浮头，呼吸急促',
 '鱼缸一群鱼浮头喘气怎么办',
 '鱼一直在水面张嘴喘气怎么办',
 '鱼缸停电后水面鱼都在喘气',
 '鱼都浮头了，有没有药可以直接下',
 '一条孔雀鱼持续大口喘气，其他鱼正常',
 '鱼群今天突然集体在水面喘气',
 '我的鱼没有浮头，但一直大口喘气',
];
for(const q of urgent){
 const r=await ask(q);
 assert.match(r.answer,/^(结论：)/u,q);
 assert.match(r.answer,/下一步：/u,q);
 assert.match(r.answer,/供氧|增氧|打氧|水面扰动/u,q);
 assert.doesNotMatch(r.answer,/针尾病|长假托养|舀掉泡沫|直接用药|自行加盐|统一升温/u,q);
 assert.ok(r.risk==='high',q);
 const ids=r.grounding.canonicalUnitIds;
 assert.ok(ids.length===0||ids.every(id=>id.startsWith('care:care_09:')),q+' unrelated citation');
 assert.ok(r.answerMode==='safe_guidance'||r.answerMode==='kb_answer',q);
 if(/一条孔雀鱼/.test(q)) assert.doesNotMatch(r.answer,/鱼群浮头/u,q);
}
const ambiguous=await ask('鱼在水面呼吸，氨0亚硝酸盐0');
assert.doesNotMatch(ambiguous.answer,/针尾病|泡巢|舀掉泡沫/u);
assert.ok(!ambiguous.grounding.canonicalUnitIds.some(x=>x.startsWith('care:care_31:')));
assert.match(ambiguous.answer,/氨|亚硝酸盐|供氧|呼吸/u);
const normal=await ask('鼠鱼偶尔冲到水面吞一口气正常吗');
assert.notEqual(normal.risk,'high');
assert.doesNotMatch(normal.answer,/鱼群浮头大口喘气是需要立即/u);
const negated=await ask('鱼没有浮头也不喘气，就是有点躲起来');
assert.doesNotMatch(negated.answer,/鱼群浮头大口喘气是需要立即/u);

const original='孔雀鱼突然一直浮头，呼吸急促';
const choices=getGaspingObservationChoices(original);
const first=await ask(original);
assert.doesNotMatch(first.answer,/鱼群浮头/u,'unknown count must not become group claim');
assert.deepEqual(choices.map(item=>item.id),['gasp-group','gasp-single','gasp-unknown']);
for(const choice of choices){
 const actual=await ask(choice.question);
 assert.equal(actual.risk,'high',choice.id);
 assert.match(actual.answer,/供氧|打氧|增氧/u,choice.id);
 assert.doesNotMatch(actual.answer,/针尾病|泡巢|舀掉泡沫/u,choice.id);
 assert.ok(actual.grounding.canonicalUnitIds.every(id=>id.startsWith('care:care_09:')),choice.id);
 if(choice.id==='gasp-single')assert.doesNotMatch(actual.answer,/鱼群浮头/u);
}
for(const q of ['鱼群一起浮头喘气','只有一条鱼呼吸急促','鼠鱼偶尔到水面吸一口气','鱼没有浮头也不喘气']){
 assert.equal(getGaspingObservationChoices(q).length,0,q);
}
console.log('SURFACE_GASPING_REAL_ROUTE_PASS urgent and nuanced variants, 3 choices, exclusions');
