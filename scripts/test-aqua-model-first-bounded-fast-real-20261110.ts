import {createAquaM0ModelFirstPilot}from './aqua-rag-m0-llm-first-pilot';
import {writeFileSync}from'node:fs';
const questions=[
 '孔雀鱼拉长大便',
 '晚上把鱼缸灯关了，房间有一点环境光，鱼这样过夜有问题吗？',
 '刚开一个20加仑新鱼缸，过滤器运行了5天，能直接放鱼吗？',
 '10加仑缸里已有8条灯鱼和5只虾，还能加4条新鱼吗？',
];
const results:any[]=[];
const out='evals/aquarium-qa/AQUA_LLM_FIRST_FAST_REAL_20261110.json';
for(const question of questions){
 const trace:any[]=[],events:any[]=[];
 const runner=createAquaM0ModelFirstPilot({onTrace:e=>trace.push(e)});
 const begin=Date.now(),controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),90000);
 try{for await(const e of runner({question,history:[]},controller.signal))events.push(e);}
 catch(e){events.push({type:'exception',error:String(e)});}
 finally{clearTimeout(timeout);}
 const result=events.find(e=>e.type==='result')??null;
 const entry={question,elapsedMs:Date.now()-begin,
  text:result?.text??null,mode:result?.mode??null,
  stages:events.filter(x=>x.type==='stage').map(x=>x.stage),
  events:events.filter(x=>x.type==='sources'||x.type==='error'),
  trace:trace.filter(x=>x.stage.startsWith('model_first')),
  signoff:'NOT_PROFESSIONALLY_REVIEWED'};
 results.push(entry);
 console.log('FOCUSED_REAL_QWEN',JSON.stringify({
  q:question,ms:entry.elapsedMs,text:entry.text,
  result:result?'OK':'FAILED',
  guards:entry.trace.filter(x=>x.stage==='model_first_answer_guard'
   ||x.stage==='model_first_independent_claim_audit'
   ||x.stage==='model_first_answer_error'),
 }).slice(0,4500));
 writeFileSync(out,JSON.stringify({results,at:new Date().toISOString()},null,2));
}
console.log('FOCUSED_MODEL_FIRST_TOTAL',results.filter(x=>x.text).length+'/'+results.length);
