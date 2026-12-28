import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {mkdirSync,writeFileSync} from 'node:fs';
const tests=[
 {id:'guppy_prior_misroute',question:'孔雀鱼一直不繁殖，我应该先确认哪些条件？'},
 {id:'guppy_unseen_no_baby',question:'我家的孔雀鱼一直不生小鱼，怎么判断问题出在哪里？'},
 {id:'mini_unseen_breeding',question:'宝蓝迷你鹦鹉养了很久没见下蛋，是配对有问题吗？'},
];
const rows:any[]=[];
for(const {id,question} of tests){
 const events:any[]=[],trace:any[]=[];const started=Date.now();
 const runner=createAquaM0TypedRunner({onTrace:e=>trace.push(e)});
 for await(const e of runner({question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 rows.push({id,question,elapsedMs:Date.now()-started,result,error,trace,
  sources:events.find(e=>e.type==='sources')?.sources??[]});
 console.log('READING_CONTRAST_REAL',JSON.stringify({id,
  ms:rows.at(-1).elapsedMs,result:result?.text,error,
  questionNeed:trace.find(e=>e.stage==='typed_question_field_need')?.detail?.need,
  reading:trace.find(e=>e.stage==='reading_fact_authority')?.detail,
  resultCited:result?.citedSourceIds,
 }).slice(0,1900));
}
mkdirSync('evals/aquarium-qa',{recursive:true});
const output='evals/aquarium-qa/AQUA_M0_BREEDING_FIELD_CONTRAST_REAL_20261110.json';
writeFileSync(output,JSON.stringify({at:new Date().toISOString(),status:'LOCAL_NOT_EXPERT_SIGNED',rows},null,2));
console.log('READING_CONTRAST_TOTAL',{total:rows.length,returned:rows.filter(r=>r.result).length,output});
