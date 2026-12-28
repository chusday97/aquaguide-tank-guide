import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const questions=['鱼身上有白点','鱼鳍边缘发红'];
const rows=[];
for(const question of questions){
 const traces:any[]=[],events:any[]=[];
 const started=Date.now();
 const runner=createAquaM0TypedRunner({onTrace:t=>traces.push(t)});
 try{
  for await(const e of runner({question,history:[]})){
   if(e.type==='result'||e.type==='error')events.push(e);
  }
 }catch(error){events.push({type:'exception',error:String(error)})}
 const summary={question,ms:Date.now()-started,
  raw:traces.filter(t=>t.stage==='symptom_singlepass_raw'),
  gate:traces.filter(t=>t.stage==='symptom_singlepass_quality'),
  timing:traces.filter(t=>t.stage==='qwen_model_call_timing'),
  result:events};
 rows.push(summary);
 console.log('SYMPTOM_MODEL_TRACE',JSON.stringify(summary).slice(0,9500));
}
writeFileSync('evals/aquarium-qa/AQUA_20261112_SYMPTOM_FIRST_DIVERGENCE_TRACE.json',JSON.stringify({rows},null,2));
