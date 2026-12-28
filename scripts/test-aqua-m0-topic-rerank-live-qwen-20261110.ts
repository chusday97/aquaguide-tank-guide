import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const oldLegacy=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const questions=[
 '孔雀鱼拉长大便，是不是消化不良？',
 '孔雀鱼成体怎样辨别公母？',
];
const output:any[]=[];
try{
 for(const question of questions){
  const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),65000);
  const start=Date.now(),trace:any[]=[],events:any[]=[];
  let uncaught='';
  try{
   const runner=createAquaM0TypedRunner({onTrace:row=>trace.push(row)});
   for await(const e of runner({question,history:[]},ctl.signal)){
    events.push(e);if(e.type==='result'||e.type==='error')break;
   }
  }catch(error){uncaught=String(error);}
  finally{clearTimeout(timer);}
  const row={question,elapsedMs:Date.now()-start,
   final:events.find(e=>e.type==='result')??null,
   error:events.find(e=>e.type==='error')??uncaught,
   intent:trace.find(x=>x.stage==='intent_first_retrieval')?.detail??null,
   review:trace.find(x=>x.stage==='onepass_question_evidence_decision')?.detail??null,
   rawDraft:trace.find(x=>x.stage==='intent_first_model_draft_raw')?.detail??null,
   stages:events.filter(e=>e.type==='stage').map(e=>e.stage),
   scientificSignoff:false};
  output.push(row);
  console.log('AQUA_REAL_RERANK_QWEN',JSON.stringify({
   question,elapsedMs:row.elapsedMs,final:row.final,error:row.error,
   intent:row.intent,review:row.review
  }).slice(0,5400));
 }
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
 if(oldLegacy===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=oldLegacy;
}
writeFileSync('evals/aquarium-qa/AQUA_RERANK_REAL_QWEN_TWO_TOPIC_20261110.json',
 JSON.stringify({createdAt:new Date().toISOString(),output,
  productionApproved:false,independentReviewer:'not_completed'},null,2));
console.log('AQUA_RERANK_REAL_COMPLETED',output.length);
