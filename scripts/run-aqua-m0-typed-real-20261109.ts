import {writeFileSync} from 'node:fs';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
const q1='鱼缸里的鱼突然大面积在水面急促浮头大口喘气，是不是严重缺氧或氨氮中毒？现在该怎么紧急抢救？';
const q2='补充：过滤器出水正常，但这群鱼还是持续喘气，能直接判断就是缺氧吗？';
const rows:Array<Record<string,unknown>>=[];
const runner=createAquaM0TypedRunner();
const run=async(question:string,history:Array<{role:'user'|'assistant';content:string}>)=>{
 const evidence:any[]=[];const events:any[]=[];
 const instrumented=createAquaM0TypedRunner({onTrace:e=>{
  evidence.push(e);
  if(e.stage==='typed_reject'||e.stage==='typed_authority')
   console.log('AUDIT',JSON.stringify(e));
 }});
 for await(const e of instrumented({question,history}))events.push(e);
 const result=events.find(x=>x.type==='result')??null;
 const error=events.find(x=>x.type==='error')??null;
 console.log('ANSWER',JSON.stringify({question,history:history.length,result,error}));
 rows.push({question,history:history.length,result,error,evidence});
 return result;
};
const a=await run(q1,[]);
if(a)await run(q2,[{role:'user',content:q1},{role:'assistant',content:a.text}]);
writeFileSync('evals/aquarium-qa/AQUA_M0_TYPED_REAL_QWEN_20261109.json',
 JSON.stringify({runAt:new Date().toISOString(),scienceReview:'NOT_SIGNED',rows},null,2));
console.log('REAL_TYPED_RESULT',JSON.stringify({turns:rows.length,results:rows.map(r=>Boolean(r.result)),
 file:'evals/aquarium-qa/AQUA_M0_TYPED_REAL_QWEN_20261109.json'}));
