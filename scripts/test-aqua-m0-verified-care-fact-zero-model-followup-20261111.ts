import assert from 'node:assert/strict';
import {createAquaM0TypedRunner}from'./aqua-rag-m0-typed-runner';
import {selectLocalStagedCareFact}from'./aqua-rag-m0-staged-care-claim-proof';
import type{AquaQuestionIntent}from'./aqua-rag-m0-question-intent';
const q='那我现在要核对什么，才能知道氮循环是不是建立了？';
const history=[
 {role:'user' as const,content:'新缸开缸5天就能放鱼吗？'},
 {role:'assistant' as const,content:'RSPCA氮循环资料已核对原文，但没有批准加鱼。'},
];
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
try{
 const events:any[]=[],trace:any[]=[];
 let calls=0;
 const run=createAquaM0TypedRunner({
  generate:async()=>{calls++;throw Error('NO_SECOND_MODEL_CALL_WHEN_SOURCE_MATCHED');},
  onTrace:v=>trace.push(v),
 });
 for await(const e of run({question:q,history}))events.push(e);
 const result=events.find(e=>e.type==='result');
 assert.ok(result,'fast fact must produce answer with actual prior history');
 assert.equal(calls,0,'direct original quote should not need a Qwen roundtrip');
 assert.deepEqual(result.citedSourceIds,['S1']);
 assert.match(result.text,/氨和亚硝酸盐为零/u);
 assert.match(result.text,/专业审核待完成/u);
 assert.equal(events.find(e=>e.type==='sources')?.sources?.[0]?.reviewStatus,'unknown');
 assert.ok(trace.some(t=>t.stage==='intent_first_direct_original_fact_shortcut'));
 assert.equal(events.filter(e=>e.type==='error').length,0);
 const bogus:AquaQuestionIntent={task:'fact',subjectQuote:'排便异常',
  target:'氮循环和夜间黑暗',searchTerms:['氮循环','黑暗']};
 assert.equal(selectLocalStagedCareFact('新缸孔雀鱼大便变长了，这是疾病吗？',
  bogus,{requireDirectFactAnchor:true,requireQuestionAnchor:true}),null,
  'a broad new-tank word is not a science fact and may not bless illness');
 console.log('AQUA_ZERO_MODEL_VERIFIED_CARE_FACT_FOLLOWUP_PASS',
  JSON.stringify({calls,history:history.length,sourceId:events.find(e=>e.type==='sources').sources[0].id,
   answer:result.text.slice(0,250)}));
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
}
