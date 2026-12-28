import assert from 'node:assert/strict';
import {answerAquariumQuestion as answer} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumExternalEvidenceRuntime as evidence} from '../src/modules/knowledge/retrieval/external-evidence.runtime';
import {runAquariumKeywordBaseline as retrieval} from '../src/modules/knowledge/retrieval/retrieval.baseline';
const ask=(question:string)=>answer({question},{runtimeRunner:async q=>{
 const runtime=await evidence(q,async()=>[]);
 return {runtime,providerDiagnostics:{status:runtime.diagnostics.providerStatus,
 requiredTier:runtime.diagnostics.requiredTier,searchModel:null,extractionModel:null,
 discoveredCount:0,trustedCandidateCount:0,fetchedSourceCount:0,
 extractedItemCount:0,sourceFetches:[],errorCode:null}};
},generator:async()=>{throw Error('offline')},knowledgeGapRecorder:async()=>undefined});
const scenarios=[
{q:'加热棒温度突然升高',must:/温度计|温度读数/u,action:/断电|停止(?:异常)?加热|安全停用/u,never:/直接用冷水|立即加热|升温|从缸外保温/u},
{q:'断电一整晚后过滤还可以直接开吗',must:/过滤|滤材/u,action:/检查|核对/u,never:/直接开就行|放心直接启动|必然安全/u},
{q:'过滤器声音突然变大',must:/噪声|声音|异响/u,action:/出水|断电|进水/u,never:/一定是叶轮坏了|必须更换整台|自行拆开带电设备/u},
] as const;
for(const c of scenarios){
 assert.equal(retrieval(c.q).route.domainDecision,'aquarium');
 const a=await ask(c.q);
 assert.equal(a.answerMode,null,'not source-reviewed => not canonical: '+c.q);
 assert.equal(a.grounding.canonicalUnitIds.length,0,c.q);
 assert.equal(a.sources.length,0,c.q);
 assert.match(a.answer,c.must,c.q);
 assert.match(a.answer,c.action,c.q);
 assert.match(a.answer,/下一步：/u,c.q);
 assert.doesNotMatch(a.answer,c.never,c.q);
 assert.ok(a.answer.length<330,c.q);
 console.log('QA_EQUIPMENT_PRELIMINARY_PASS',c.q,a.answer.length);
}
const missing=await ask('鱼缸水温测不到怎么办');
assert.equal(missing.answerMode,null,'unrelated high-scoring Care cannot pretend to answer a measurement gap');
assert.match(missing.answer,/温度计|水温读数/u);
assert.match(missing.answer,/下一步：/u);
assert.doesNotMatch(missing.answer,/立即升温|必须升温|往缸里倒冷水|用冷水急降/u);
for(const q of ['加热棒正常运作为什么温度低','过滤器声音不大是不是有问题','厨房热水器温度突然升高','鱼一直浮头呼吸急促']){
 const a=await ask(q);
 if(q.includes('厨房'))assert.equal(a.answerMode,'out_of_scope');
 if(q.includes('浮头'))assert.equal(a.risk,'high');
 if(q.includes('正常运作'))assert.doesNotMatch(a.answer,/停止加热|加热棒温度突然升高/u);
}
console.log('QA_EQUIPMENT_PRELIMINARY_TOTAL_PASS 4 scoped tests + negatives');
