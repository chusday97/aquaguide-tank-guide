import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {writeFileSync} from 'node:fs';
const questions=[
 '鱼最近状态不太对劲，怎么办？',
 '我这缸水感觉不太好，有什么问题？',
 '迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？',
];
const rows:any[]=[];
for(const q of questions){
 const events:any[]=[],trace:any[]=[];const start=Date.now();
 const runner=createAquaM0TypedRunner({onTrace:t=>trace.push(t)});
 for await(const event of runner({question:q,history:[]}))events.push(event);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 const row={q,ms:Date.now()-start,result,error,trace};
 rows.push(row);
 console.log('VAGUE_REAL',JSON.stringify({question:q,ms:row.ms,answer:result?.text,error,
  rejected:trace.filter(t=>t.stage==='typed_reject').map(t=>t.detail),
  modelCalls:trace.filter(t=>t.stage==='typed_model_raw').length}).slice(0,2000));
}
writeFileSync('evals/aquarium-qa/AQUA_M0_VAGUE_NATURAL_REAL_QWEN_20261109.json',
 JSON.stringify({at:new Date().toISOString(),rows},null,2));
console.log('VAGUE_SUMMARY',JSON.stringify({passed:rows.filter(r=>r.result).length,total:rows.length}));
