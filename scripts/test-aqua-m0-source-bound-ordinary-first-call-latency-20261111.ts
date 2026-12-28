import assert from 'node:assert/strict';
import{createAquaM0TypedRunner}from './aqua-rag-m0-typed-runner';
const prev=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const fastPrev=process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH='1';
try{
 const cases=[
 {q:'水草叶片出现黄斑并且生长变慢，该怎么看？',intent:'diagnosis',match:/水草|黄化|黄斑/u,expected:3},
 {q:'过滤桶出水明显变小，应该先判断什么？',intent:'cause',match:/过滤|水流/u,expected:2},
 {q:'水体突然发绿是什么原因？',intent:'cause',match:/绿水|水体|绿色/u,expected:2},
 ] as const;
 for(const t of cases){
  let calls=0;const events:any[]=[];
  const runner=createAquaM0TypedRunner({generate:async()=>{
   calls++;if(calls===1)return JSON.stringify({task:t.intent,subjectQuote:t.q.slice(0,12),
    target:t.q,searchTerms:['现象区分']});
   throw Error('current original-source observations should not need redundant Qwen source selector');
  }});
  for await(const e of runner({question:t.q,history:[]}))events.push(e);
  const result=events.find(e=>e.type==='result');
  assert.ok(result,t.q);
  assert.equal(calls,1,'one model intent call only, second source selection omitted');
  assert.ok(result.conditionalGuidance?.branches.length>=t.expected);
  assert.match(result.text,t.match);
  assert.ok(result.citedSourceIds.length>=1);
  assert.ok(result.conditionalGuidance?.branches.every((b:any)=>
   b.steps.some((s:any)=>s.kind==='hold')&&
   b.steps.every((s:any)=>s.kind!=='approved_action')));
  assert.equal(events.some(e=>e.type==='error'),false);
  console.log('AQUA_SOURCE_BOUND_FASTPATH_ONE_MODEL_CALL_PASS',t.intent,t.q);
 }
}finally{
 if(prev===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=prev;
 if(fastPrev===undefined)delete process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH;
 else process.env.AQUA_M0_SOURCE_OBSERVATION_FASTPATH=fastPrev;
}
