import assert from 'node:assert/strict';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_ONEPASS_TASK_PILOT='1';
process.env.AQUA_M0_FOCUS_COVERAGE_PILOT='1';
process.env.AQUA_M0_QUESTION_FOCUS_PILOT='1';
process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH='1';
const first='鱼缸水突然浑浊发白，可能是什么原因？';
const tests=[
 {id:'white-new',q:first,h:[],must:/有益菌群|有益菌/u,url:'aqueon.com'},
 {id:'white-history',q:'补充：这是一个刚开两天的鱼缸，只有水发白。接下来重点观察什么？',
  h:[{role:'user' as const,content:first},{role:'assistant' as const,content:'此前只列出待确认的新缸原因。'}],
  must:/结合你补充的新缸背景/u,url:'aqueon.com'},
 {id:'clamped-negative',q:'鱼鳍夹紧不展开，但没有看到白点，可能是什么原因？',
  h:[],must:/并不指向某一种特定疾病/u,url:'tetra-fish.com'},
];
for(const t of tests){
 let calls=0;const trace:any[]=[];
 const r=createAquaM0TypedRunner({onTrace:x=>trace.push(x),
  generate:async(messages:any[])=>{
   calls++;
   const content=messages[0]?.content??'';
   if(content.includes('提问理解器'))return JSON.stringify({task:'cause',
    subjectQuote:t.q.slice(0,90),target:t.q,searchTerms:['水族现象','原因']});
   throw Error('UNNECESSARY_SOURCE_GAP_QWEN_OR_WRITER_CALL');
  }});
 let final:any=null,source:any=null;
 for await(const e of r({question:t.q,history:t.h})){
  if(e.type==='sources')source=e;
  if(e.type==='result'||e.type==='error'){final=e;break;}
 }
 assert.equal(final?.type,'result',JSON.stringify({t,final,trace:trace.slice(-7)}));
 assert.match(final.text,t.must);
 assert.ok(source?.sources?.some((s:any)=>s.sourceLinks.some((link:any)=>(link.url??'').includes(t.url))));
 assert.ok(trace.some(x=>(x.stage==='professional_guide_original_causal_explanation'
  &&x.detail?.candidateTreatmentUsed===false
  &&x.detail?.actionPermission===false)
  ||(x.stage==='professional_guide_symptom_source_fallback'
  &&x.detail?.treatmentPermission===false
  &&x.detail?.expertSigned===false)
  ||(x.stage==='professional_guide_source_before_redundant_planner'
  &&x.detail?.treatmentOrDeviceOperationPermission===false
  &&x.detail?.modelCalls===0)));
 assert.doesNotMatch(final.text,/立即加药|换水30%|现在停泵|马上关增氧|已经确诊寄生虫/u);
 assert.ok(calls<=1,'No redundant Qwen once cause + context are source-bound');
 console.log('AQUA_G3_REVIEWED_BATCH_TYPED_RUNNER',JSON.stringify({
  id:t.id,history:t.h.length,calls,sourceIds:final.citedSourceIds,
  chars:final.text.length,qaTrace:trace.find(x=>x.stage==='professional_guide_original_causal_explanation')?.detail?.standaloneVisibleQualityGate
 }));
}
console.log('AQUA_G3_REVIEWED_BATCH_REAL_TYPED_RUNNER_SOURCE_SCOPE_PASS');
