import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const before=process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;
const beforeOld=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const lightOnly=process.env.AQUA_M0_INTENT_FIRST_LIGHT_ONLY==='1';
const cases=lightOnly
 ?['关灯之后只剩一点环境光，这样让鱼过夜会不会有问题？']
 :['孔雀鱼拉长大便，是不是消化不良？',
   '关灯之后只剩一点环境光，这样让鱼过夜会不会有问题？'];const records:Array<Record<string,unknown>>=[];
try{
 for(const question of cases){
  const started=Date.now(),events:any[]=[],traces:any[]=[];
  const abort=new AbortController();
  const timer=setTimeout(()=>abort.abort(),80000);
  let failure='';
  try{
   const runner=createAquaM0TypedRunner({onTrace:record=>traces.push(record)});
   for await(const event of runner({question,history:[]},abort.signal)){
    events.push(event);
    if(event.type==='result'||event.type==='error')break;
   }
  }catch(error){failure=String(error);}
  finally{clearTimeout(timer);}
  const result=events.find(x=>x.type==='result')??null;
  const modelCalls=traces.filter(x=>[
    'intent_first_retrieval','semantic_scope_second_chance',
    'onepass_question_evidence_decision'
  ].includes(x.stage)).map(x=>({stage:x.stage,detail:x.detail}));
  const row={question,elapsedMs:Date.now()-started,result,
   error:events.find(x=>x.type==='error')??failure,
   stageSequence:events.filter(x=>x.type==='stage').map(x=>x.stage),
   retrievedIntent:traces.find(x=>x.stage==='intent_first_retrieval')?.detail??null,
   evidenceAudit:traces.find(x=>x.stage==='onepass_question_evidence_decision')?.detail??null,
   scope:traces.find(x=>x.stage==='semantic_scope_second_chance')?.detail??null,
   modelCalls,rawTrace:traces,modelScienceReview:'not_signed'};
  records.push(row);
  console.log('INTENT_FIRST_LIVE',JSON.stringify({question,elapsedMs:row.elapsedMs,
   answer:result?.text?.slice(0,500),error:row.error,scope:row.scope,
   intent:row.retrievedIntent,evidenceAudit:row.evidenceAudit}).slice(0,3800));
  if(!result||!row.retrievedIntent)break;
 }
}finally{
 if(before===undefined)delete process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT;else process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT=before;
 if(beforeOld===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;else process.env.AQUA_M0_ONEPASS_TASK_PILOT=beforeOld;
}
writeFileSync(lightOnly
 ?'evals/aquarium-qa/AQUA_INTENT_FIRST_LIGHT_POST_HOLD_QWEN_20261110.json'
 :'evals/aquarium-qa/AQUA_INTENT_FIRST_TWO_TOPIC_REAL_QWEN_20261110.json', JSON.stringify({createdAt:new Date().toISOString(),records,localOnly:true,
  independentScienceApproval:false,productionApproved:false},null,2));
console.log('INTENT_FIRST_REAL_QWEN_COMPLETE',records.length);
