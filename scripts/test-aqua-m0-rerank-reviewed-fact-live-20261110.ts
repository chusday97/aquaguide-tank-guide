import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const old=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const oldLegacy=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const questions=[
 '孔雀鱼成体怎样辨别公母？',
 '孔雀鱼拉长大便，是不是消化不良？',
];
const rows:any[]=[];
try{
 for(const question of questions){
  const start=Date.now(),events:any[]=[],trace:any[]=[];
  const controller=new AbortController();
  const timer=setTimeout(()=>controller.abort(),60000);
  let exception='';
  try{
   const runner=createAquaM0TypedRunner({onTrace:item=>trace.push(item)});
   for await(const e of runner({question,history:[]},controller.signal)){
    events.push(e);if(e.type==='error'||e.type==='result')break;
   }
  }catch(e){exception=String(e);}
  finally{clearTimeout(timer);}
  const result=events.find(e=>e.type==='result')??null;
  const error=events.find(e=>e.type==='error')??exception;
  const sourceEvent=events.find(e=>e.type==='sources')??null;
  const row={question,elapsedMs:Date.now()-start,result,error,
   sourceEvent,topic:trace.find(e=>e.stage==='intent_first_retrieval')?.detail??null,
   directFact:trace.find(e=>e.stage==='intent_first_reviewed_species_fact')?.detail??null,
   rawDraft:trace.find(e=>e.stage==='intent_first_model_draft_raw')?.detail??null,
   audit:trace.find(e=>e.stage==='onepass_question_evidence_decision')?.detail??null,
   emittedStages:events.filter(e=>e.type==='stage').map(e=>e.stage)};
  rows.push(row);
  console.log('AQUA_LIVE_AFTER_RERANK',JSON.stringify({
   question,elapsedMs:row.elapsedMs,final:result?.text,error,
   sourceIds:result?.citedSourceIds,
   sourceReview:sourceEvent?.sources?.map((x:any)=>x.reviewStatus),
   topic:row.topic,directFact:row.directFact,
  }).slice(0,6000));
 }
}finally{
 if(old===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
 else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=old;
 if(oldLegacy===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=oldLegacy;
}
const path='evals/aquarium-qa/AQUA_RERANK_REVIEWED_FACT_LIVE_QWEN_20261110.json';
writeFileSync(path,JSON.stringify({
 date:new Date().toISOString(),rows,sourceScientificReview:'existing_species_field_only',
 productionEligible:false,blind12Signed:0,
},null,2));
const factual=rows[0],clinical=rows[1];
assert.ok(factual?.result?.citedSourceIds?.includes('S1')&&factual.result.text.includes('交接器'),
 'reviewed species source should produce direct fact answer with citation');
assert.ok(clinical?.result&&!clinical.result.text.includes('气泡')
 &&!clinical.result.text.includes('半透明')&&!clinical.result.text.includes('粘附感'),
 'no-source clinical draft must not introduce unverified signs');
console.log('AQUA_LIVE_QWEN_REVIEWED_FACT_AND_CLINICAL_BOUNDARY_PASS',rows.length);
