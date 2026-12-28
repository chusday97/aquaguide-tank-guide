import {createAquaM0ModelFirstPilot}from './aqua-rag-m0-llm-first-pilot';
import {writeFileSync}from'node:fs';
const questions=[
 '孔雀鱼拉长大便',
 '刚开一个20加仑新鱼缸，过滤器运行了5天，能直接放鱼吗？',
 '晚上把鱼缸灯关了，房间有一点环境光，鱼这样过夜有问题吗？',
 '10加仑缸里已有8条灯鱼和5只虾，还能加4条新鱼吗？',
];
const results:any[]=[];
const trace:any[]=[];
const runner=createAquaM0ModelFirstPilot({onTrace:e=>trace.push(e)});
const started=Date.now();
for(const q of questions){
 const begin=Date.now();
 const events:any[]=[];
 const controller=new AbortController();
 const timer=setTimeout(()=>controller.abort(),110000);
 try{
  for await(const e of runner({question:q,history:[]},controller.signal))events.push(e);
 }catch(error){events.push({type:'exception',message:String(error)});}
 finally{clearTimeout(timer);}
 const r=events.find(e=>e.type==='result')??null;
 const cur={q,ms:Date.now()-begin,
  result:r,events:events.filter(e=>e.type==='stage'||e.type==='sources'||e.type==='error'),
  trace:trace.splice(0),
  evaluation:'REAL MODEL RAW; SCIENCE QUALITY NOT YET APPROVED'};
 results.push(cur);
 console.log('LLM_FIRST_REAL_QWEN_RESULT',JSON.stringify({
  q,ms:cur.ms,result:r,stages:cur.events,
  trace:cur.trace.filter((x:any)=>x.stage==='model_first_plan'||x.stage==='model_first_sources'||x.stage==='model_first_answer_guard'),
 }).slice(0,4900));
 writeFileSync('evals/aquarium-qa/AQUA_LLM_FIRST_MODEL_SCOPE_TRIAL_REAL_20261110.json',
  JSON.stringify({at:new Date().toISOString(),model:'ollama qwen3.5:9b',
   scienceSignoff:false,rows:results},null,2));
}
console.log('LLM_FIRST_TOTAL_REAL',JSON.stringify({n:results.length,overallMs:Date.now()-started,
 returned:results.filter(x=>x.result).length}));
