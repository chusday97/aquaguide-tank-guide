import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const question='鱼缸水面冒细小气泡但水不浑浊，可能是什么？先区分哪些肉眼现象？';
process.env.AQUA_M0_INTENT_FIRST_RAG_PILOT='1';
const traces:any[]=[],events:any[]=[];
const started=Date.now();
const run=createAquaM0TypedRunner({onTrace:x=>traces.push(x)});
try{
 for await(const e of run({question,history:[]})){
  events.push(e);
  if(e.type==='result'||e.type==='error')break;
 }
}catch(error){events.push({type:'error',code:String(error).slice(0,110)})}
const report={
  question,elapsedMs:Date.now()-started,
  calls:traces.filter(x=>x.stage==='qwen_model_call_timing'),
  noPlanner:traces.filter(x=>x.stage==='source_gap_evidence_first_no_planner'),
  onepass:traces.filter(x=>x.stage==='source_gap_singlepass'),
  result:events.find(x=>x.type==='result')??null,
  errors:events.filter(x=>x.type==='error'),
};
writeFileSync('evals/aquarium-qa/AQUA_20261112_NO_SOURCE_REAL_QWEN_CALL_COUNT.json',
 JSON.stringify(report,null,2));
console.log('AQUA_REAL_SOURCE_GAP_CALL_COUNT',JSON.stringify(report).slice(0,6900));
