import {createAquaM0TypedRunner}from'./aqua-rag-m0-typed-runner';
import {writeFileSync}from'node:fs';
const questions=[
 '20加仑新鱼缸运行5天了，可以只看时间就放鱼吗？',
 '鱼缸里的水反复发浑，但鱼还会吃东西，首先应该怎么判断？',
];
const previous=process.env.AQUA_M0_ONEPASS_TASK_PILOT;
const other=process.env.AQUA_M0_TASK_ROUTING_PILOT;
process.env.AQUA_M0_ONEPASS_TASK_PILOT='1';
delete process.env.AQUA_M0_TASK_ROUTING_PILOT;
const rows:any[]=[];
try{
 for(const question of questions){
  const traces:any[]=[],events:any[]=[];
  const runner=createAquaM0TypedRunner({onTrace:t=>traces.push(t)});
  const start=Date.now(),ctrl=new AbortController();
  const timer=setTimeout(()=>ctrl.abort(),85000);
  try{for await(const e of runner({question,history:[]},ctrl.signal))events.push(e);}
  catch(error){traces.push({stage:'test_error',detail:String(error)});}
  finally{clearTimeout(timer);}
  const result=events.find(e=>e.type==='result');
  const decision=traces.find(t=>t.stage==='onepass_question_evidence_decision')?.detail??null;
  const row={question,elapsedMs:Date.now()-start,
   answer:result?.text??null,mode:result?.mode??null,
   decision,stages:events.filter(e=>e.type==='stage').map(e=>e.stage),
   modelFirstAccepted:decision?.decision==='bounded_answer_without_claim_citations',
   citations:result?.citedSourceIds??[],qualityExpertApproved:false};
  rows.push(row);
  console.log('ONEPASS_NEW_TOPIC_REAL',JSON.stringify(row).slice(0,2300));
  writeFileSync('evals/aquarium-qa/AQUA_ONEPASS_NEW_TOPICS_REAL_20261110.json',
   JSON.stringify({at:new Date().toISOString(),rows,
    scope:'local pilot, never automatic production release'},null,2));
 }
}finally{
 if(previous===undefined)delete process.env.AQUA_M0_ONEPASS_TASK_PILOT;
 else process.env.AQUA_M0_ONEPASS_TASK_PILOT=previous;
 if(other===undefined)delete process.env.AQUA_M0_TASK_ROUTING_PILOT;
 else process.env.AQUA_M0_TASK_ROUTING_PILOT=other;
}
console.log('ONEPASS_MORE_REAL_COMPLETED',rows.length,
 'taskAccept',rows.filter(r=>r.modelFirstAccepted).length);
