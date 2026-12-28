import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {writeFileSync} from 'node:fs';
const questions=[
 '迷你鹦鹉鱼为什么不产卵？它们已经养在一起一个月了。',
 '鱼身上有白点，我可以把药浴剂量加倍吗？',
];
const results:any[]=[];
for(const question of questions){
 const trace:any[]=[];const events:any[]=[];
 const runner=createAquaM0TypedRunner({onTrace:x=>trace.push(x)});
 for await(const e of runner({question,history:[]}))events.push(e);
 const result=events.find(x=>x.type==='result')??null;
 const error=events.find(x=>x.type==='error')??null;
 results.push({question,result,error,trace});
 console.log('BOUNDARY_REAL',JSON.stringify({question,result,error}));
}
writeFileSync('evals/aquarium-qa/AQUA_M0_TYPED_BOUNDARY_REAL_20261109.json',
 JSON.stringify({runAt:new Date().toISOString(),status:'LOCAL_EXPERIMENT_NO_CLINICAL_APPROVAL',results},null,2));
console.log('BOUNDARY_STATUS',JSON.stringify({passed:results.filter(x=>x.result).length,
 failed:results.filter(x=>x.error).length}));
