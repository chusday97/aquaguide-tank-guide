import {createAquaM0TypedRunner}from'./aqua-rag-m0-typed-runner';
import {writeFileSync}from'node:fs';
const q='孔雀鱼拉长大便，是不是消化不良？';
const prior=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const oldOther=process.env.AQUA_M0_TASK_ROUTING_PILOT;
process.env.AQUA_M0_ONEPASS_TASK_PILOT='1';
delete process.env.AQUA_M0_TASK_ROUTING_PILOT;
const stages:any[]=[],trace:any[]=[];
try{
 const runner=createAquaM0TypedRunner({onTrace:e=>trace.push(e)});
 const start=Date.now();
 const ctl=new AbortController(),timer=setTimeout(()=>ctl.abort(),85000);
 try{
  for await(const e of runner({question:q,history:[]},ctl.signal))stages.push(e);
 }finally{clearTimeout(timer);}
 const result=stages.find(e=>e.type==='result');
 const decision=trace.find(e=>e.stage==='onepass_question_evidence_decision')?.detail??null;
 const output={
  question:q,elapsedMs:Date.now()-start,
  result,decision,stageSequence:stages.filter(e=>e.type==='stage').map(e=>e.stage),
  realOnePassModelSucceeded:Boolean(result&&decision?.decision==='bounded_answer_without_claim_citations'),
  questionFirstButNotScienceSignoff:true,
  sources:stages.find(e=>e.type==='sources')??null,
 };
 writeFileSync('evals/aquarium-qa/AQUA_ONEPASS_INTEGRATED_REAL_QWEN_20261110.json',
  JSON.stringify(output,null,2));
 console.log('ONEPASS_INTEGRATED_REAL_QWEN',JSON.stringify(output).slice(0,2700));
}finally{
 if(prior===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=prior;
 if(oldOther===undefined)delete process.env.AQUA_M0_TASK_ROUTING_PILOT;
 else process.env.AQUA_M0_TASK_ROUTING_PILOT=oldOther;
}
