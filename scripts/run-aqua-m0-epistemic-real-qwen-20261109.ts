import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const questions=[
 '鱼缸里水草开灯后叶片冒出很多小泡泡，说明水质一定没问题吗？',
 '我昨天换了滤棉，现在鱼看起来游得很正常，这能说明水里的溶氧一定足够吗？',
];
const rows:Array<Record<string,unknown>>=[];
for(const question of questions){
 const trace:Array<{stage:string;detail?:unknown}>=[];
 const runner=createAquaM0TypedRunner({onTrace:row=>{
  trace.push(row);
  if(['typed_reject','epistemic_adjudication','typed_final'].includes(row.stage))
   console.log('LIVE_STAGE',JSON.stringify(row).slice(0,2500));
 }});
 const events:any[]=[];
 const started=Date.now();
 for await(const event of runner({question,history:[]}))events.push(event);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 const row={question,durationMs:Date.now()-started,result,error,trace};
 rows.push(row);
 console.log('LIVE_CASE',JSON.stringify({question,durationMs:row.durationMs,
  result:result?.text,error: error?.detail,modelDrafts:trace.filter(x=>x.stage==='typed_model_raw').length,
  semanticChallenges:trace.filter(x=>x.stage==='epistemic_adjudication').length}).slice(0,2800));
}
const path='evals/aquarium-qa/AQUA_M0_EPISTEMIC_AUDIT_REAL_QWEN_20261109.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),quality:'NOT_SCIENTIFICALLY_SIGNED',rows},null,2));
console.log('LIVE_TOTAL',JSON.stringify({total:rows.length,answered:rows.filter(r=>r.result).length,
 failed:rows.filter(r=>r.error).length,path}));
