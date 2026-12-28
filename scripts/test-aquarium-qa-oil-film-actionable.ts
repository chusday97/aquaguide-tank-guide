import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian as external} from '../apps/api/src/aquarium-qa-external-evidence-provider';
const ask=(question:string)=>answerAquariumQuestion({question},{
 runtimeRunner:q=>external(q,{fetchImpl:async()=>{throw Error('offline');}}),
 generator:async()=>{throw Error('offline');},knowledgeGapRecorder:async()=>undefined,
});
const a=await ask('鱼缸表面有油膜该怎么处理');
assert.equal(a.answerMode,'kb_answer');
assert.match(a.answer,/油膜/u);
assert.match(a.answer,/出水方向|水面流动/u);
assert.match(a.answer,/残饵|投喂/u);
assert.match(a.answer,/供氧|呼吸/u);
assert.doesNotMatch(a.answer,/结合当前鱼缸实际情况继续观察|^结论：请按当前养护指南/u);
assert.ok(a.answer.length<330);
assert.ok(a.grounding.canonicalUnitIds.includes('care:care_06:immediate:3'));
assert.ok(a.suggestedActions.some(x=>x.careGuideId==='care_06'));
for(const q of ['鱼缸有泡沫是为什么','缸里的水像绿豆汤，水面又全是泡沫']){
 const r=await ask(q);assert.equal(r.answerMode,'kb_answer');assert.doesNotMatch(r.answer,/^结论：油膜/u);
}
const high=await ask('鱼缸表面有油膜，鱼都浮头喘气');
assert.equal(high.risk,'high');assert.match(high.answer,/供氧|打氧/u);
assert.doesNotMatch(high.answer,/^结论：水面油膜/u);
console.log('QA_OIL_FILM_ACTIONABLE=PASS oil film with actions, foam/mixed/high-risk isolation');
