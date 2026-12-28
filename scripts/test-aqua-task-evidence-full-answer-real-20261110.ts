import {createAquaM0TypedRunner}from './aqua-rag-m0-typed-runner';
import {writeFileSync}from'node:fs';
const questions=[
 '孔雀鱼拉长大便',
 '孔雀鱼排出很长的大便，但仍然吃食正常，怎么判断要不要担心？',
];
const originalTask=process.env.AQUA_M0_TASK_ROUTING_PILOT;
const originalEvidence=process.env.AQUA_M0_TASK_EVIDENCE_PILOT;
process.env.AQUA_M0_TASK_ROUTING_PILOT='1';
process.env.AQUA_M0_TASK_EVIDENCE_PILOT='1';
const output:any[]=[];
try{
 for(const q of questions){
  const events:any[]=[],traces:any[]=[];
  const runner=createAquaM0TypedRunner({onTrace:e=>traces.push(e)});
  const started=Date.now();
  const ctl=new AbortController();
  const timer=setTimeout(()=>ctl.abort(),100000);
  try{for await(const event of runner({question:q,history:[]},ctl.signal))events.push(event);}
  catch(error){traces.push({stage:'test_runner_exception',detail:String(error)});}
  finally{clearTimeout(timer);}
  const result=events.find(e=>e.type==='result')??null;
  const item={question:q,elapsedMs:Date.now()-started,
   result,sourceEvent:events.find(e=>e.type==='sources')??null,
   actualStages:events.filter(e=>e.type==='stage').map(e=>e.stage),
   evidencePlan:traces.find(e=>e.stage==='question_evidence_gate')?.detail??null,
   modelDrafts:traces.filter(e=>e.stage==='source_free_task_draft')
    .map(e=>({attempt:e.detail?.attempt,raw:e.detail?.raw,valid:e.detail?.valid})),
   rejectedDrafts:traces.filter(e=>
    e.stage==='source_free_task_deterministic_reject'
    ||e.stage==='source_free_task_review'||e.stage==='source_free_task_failed_closed'),
   finalTrace:traces.find(e=>e.stage==='typed_final')?.detail??null,
   answerEngine:'experimental_dynamic_task_with_evidence_first',
   qualityNotSigned:true};
  output.push(item);
  console.log('FULL_GUPPY_PILOT_REAL',JSON.stringify(item).slice(0,3600));
  writeFileSync('evals/aquarium-qa/AQUA_GUPPY_STOOL_QUESTION_EVIDENCE_AND_DYNAMIC_REAL_20261110.json',
   JSON.stringify({at:new Date().toISOString(),output,
    release:false,expertSigned:false,scienceGate:'HOLD'},null,2));
 }
}finally{
 if(originalTask===undefined)delete process.env.AQUA_M0_TASK_ROUTING_PILOT;
 else process.env.AQUA_M0_TASK_ROUTING_PILOT=originalTask;
 if(originalEvidence===undefined)delete process.env.AQUA_M0_TASK_EVIDENCE_PILOT;
 else process.env.AQUA_M0_TASK_EVIDENCE_PILOT=originalEvidence;
}
console.log('REAL_DYNAMIC_TASK_GATE_FINISHED',output.length,'answers',
 output.filter(x=>x.result).length,'nonempty');
