import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const oldOnepass=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const questions=process.env.AQUA_ONLY_FIRST==='1'
 ?[{q:'孔雀鱼拉长大便，是不是消化不良？',expected:'general_unverified'}]
 :[ {q:'孔雀鱼拉长大便，是不是消化不良？',expected:'general_unverified'},
 {q:'鱼缸里的水突然变绿了，这是怎么回事？',expected:'general_unverified'},
 {q:'孔雀鱼成体怎样辨别公母？',expected:'retrieved_context_plus_general'},
];
const rows:any[]=[];const startedAt=Date.now();
try{
 for(const it of questions){
  const start=Date.now(),events:any[]=[],trace:any[]=[];
  const ac=new AbortController(),timeout=setTimeout(()=>ac.abort(),65000);
  let thrown='';
  try{
   const run=createAquaM0TypedRunner({onTrace:row=>trace.push(row)});
   for await(const event of run({question:it.q,history:[]},ac.signal)){
    events.push(event);if(event.type==='result'||event.type==='error')break;
   }
  }catch(error){thrown=String(error);}
  finally{clearTimeout(timeout);}
  const row={
   question:it.q,expected:it.expected,elapsedMs:Date.now()-start,
   result:events.find(e=>e.type==='result')??null,
   error:events.find(e=>e.type==='error')??thrown??null,
   sourceEvent:events.find(e=>e.type==='sources')??null,
   intent:trace.find(x=>x.stage==='intent_first_retrieval')?.detail??null,
   generalFallback:trace.find(x=>x.stage==='direct_model_fallback')?.detail??null,
    rawFallback:trace.find(x=>x.stage==='direct_model_fallback_raw')?.detail??null,
    repairedFallback:trace.find(x=>x.stage==='direct_model_fallback_repair_raw')?.detail??null,
    repairAudit:trace.find(x=>x.stage==='direct_model_fallback_repair')?.detail??null,
    legacyDraft:trace.find(x=>x.stage==='intent_first_model_draft_raw')?.detail??null,   stages:events.filter(e=>e.type==='stage').map(e=>e.stage),
   scientificSignoff:false,productionApproved:false,
  };
  rows.push(row);
  console.log('AQUA_REAL_GENERAL_FALLBACK',JSON.stringify({
   question:row.question,elapsedMs:row.elapsedMs,result:row.result?.text??null,
   error:row.error,sourceIds:row.result?.citedSourceIds??null,
   fallback:row.generalFallback,origin:row.sourceEvent?.sources?.map((s:any)=>s.reviewStatus)
  }).slice(0,6500));
  if(Date.now()-startedAt>125000)break;
 }
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
 if(oldOnepass===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=oldOnepass;
}
writeFileSync(process.env.AQUA_ONLY_FIRST==='1'
 ?'evals/aquarium-qa/AQUA_MODEL_FALLBACK_ONE_REPAIR_QWEN_20261110.json'
 :'evals/aquarium-qa/AQUA_MODEL_FALLBACK_THREE_REAL_QWEN_20261110.json', JSON.stringify({at:new Date().toISOString(),rows,localOnly:true,
  independentScienceReviewed:false,productionApproved:false},null,2));
console.log('AQUA_REAL_FALLBACK_SUMMARY',JSON.stringify({
 count:rows.length,perQuestion:rows.map(row=>({
  question:row.question,success:row.result?.mode===row.expected,
  ms:row.elapsedMs,mode:row.result?.mode,error:row.error,
 }))}));
if(rows.some(row=>row.result?.mode!==row.expected))process.exitCode=2;
