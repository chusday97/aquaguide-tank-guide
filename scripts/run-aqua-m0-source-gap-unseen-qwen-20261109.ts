import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {writeFileSync} from 'node:fs';
const questions=[
 '昨天给过滤槽换了新棉，鱼看起来还很活跃，这是不是表示溶氧已经肯定达标？',
 '刚开了灯水草叶尖冒很多泡，我是不是就可以认为氨氮肯定正常？',
 '两条小鱼这几天都在抢食，是不是能确定它们以后不会互相追咬？',
 '我缸里一条鱼最近总躲在角落，应该从哪些方向判断原因？',
];
const rows:any[]=[];
for(let index=0;index<questions.length;index++){
 const question=questions[index];
 const events:any[]=[],trace:Array<{stage:string;detail?:unknown}>=[];
 const started=Date.now();
 const runner=createAquaM0TypedRunner({onTrace:row=>trace.push(row)});
 for await(const e of runner({question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 const row={question,elapsedMs:Date.now()-started,result,error,trace};
 rows.push(row);
 console.log('UNSEEN_QWEN',JSON.stringify({index,question,elapsedMs:row.elapsedMs,
  answer:result?.text,error:error?.detail,
  sourceGap:trace.find(t=>t.stage==='source_gap_scope_accepted')?.detail??null,
  modelCalls:trace.filter(t=>t.stage==='source_gap_scope_raw'||t.stage==='typed_model_raw'||t.stage==='typed_audit_raw').length,
 }).slice(0,2400));
}
const out='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_UNSEEN_REAL_QWEN_20261109.json';
writeFileSync(out,JSON.stringify({runAt:new Date().toISOString(),status:'TECHNICAL_ONLY_SCIENTIFIC_NOT_SIGNED',rows},null,2));
console.log('UNSEEN_SUMMARY',JSON.stringify({total:rows.length,
 answered:rows.filter(x=>x.result).length,
 scopeOnly:rows.filter(x=>x.trace.some((t:any)=>t.stage==='source_gap_scope_accepted')).length,
 fail:rows.filter(x=>x.error).length,output:out}));
