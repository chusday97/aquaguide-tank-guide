/** Bounded live local Qwen experiment: two unrelated aquarium care tasks. */
import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const previous=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const previousOther=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const questions=[
 '关灯之后只剩一点环境光，这样让鱼过夜会不会有问题？',
 '我的鱼缸刚开缸，氮循环怎样才算成熟？',
];
const records:any[]=[];
const runStarted=Date.now();
try{
 for(const question of questions){
  const events:any[]=[],trace:any[]=[];
  const started=Date.now(),controller=new AbortController();
  const stop=setTimeout(()=>controller.abort(),70000);
  let error='';
  try{
   const run=createAquaM0TypedRunner({onTrace:row=>trace.push(row)});
   for await(const event of run({question,history:[]},controller.signal)){
    events.push(event);
    if(event.type==='result'||event.type==='error')break;
   }
  }catch(err){error=String(err);}
  finally{clearTimeout(stop);}
  const result=events.find(e=>e.type==='result')??null;
  const rejection=events.find(e=>e.type==='error')??error??null;
  const record={question,elapsedMs:Date.now()-started,result,rejection,
   stageSequence:events.filter(e=>e.type==='stage').map(e=>e.stage),
   sources:events.find(e=>e.type==='sources')??null,
   intent:trace.find(t=>t.stage==='intent_first_retrieval')?.detail??null,
   quality:trace.find(t=>t.stage==='onepass_question_evidence_decision')?.detail??null,
   modelDraft:trace.find(t=>t.stage==='intent_first_model_draft_raw')?.detail??null,
   allTrace:trace,scienceSigned:false};
  records.push(record);
  console.log('AQUA_LIVE_STAGED',JSON.stringify({
   question,elapsedMs:record.elapsedMs,result:result?.text,rejection,
   sourceIds:result?.citedSourceIds,quality:record.quality,
   intent:record.intent,modelDraft:record.modelDraft}).slice(0,5500));
  if(Date.now()-runStarted>105000)break;
 }
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=previous;
 if(previousOther===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=previousOther;
}
const target='evals/aquarium-qa/AQUA_INTENT_FIRST_RSPCA_TWO_TOPIC_LIVE_20261110.json';
writeFileSync(target,JSON.stringify({time:new Date().toISOString(),records,
  scope:'local-only real model, original source passage checked, no expert signoff',
  productionEligible:false,blind12Signed:0},null,2));
console.log('AQUA_LIVE_STAGED_SUMMARY',JSON.stringify({
  cases:records.length,success:records.filter(r=>r.result).length,
  excerpts:records.map(r=>r.sources?.sources?.map((s:any)=>s.title)??[]),
  elapsedMs:records.map(r=>r.elapsedMs)}));
