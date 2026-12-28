import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {mkdirSync,writeFileSync} from 'node:fs';
const tests=[
 {id:'mini_previous_problem',question:'迷你鹦鹉鱼养了一个月还不产卵，怎么判断原因？'},
 {id:'mini_new_language',question:'我有一对迷你鹦鹉鱼，一直没有下蛋，先该核对哪些问题？'},
 {id:'generic_other_fish',question:'孔雀鱼一直不繁殖，我应该先确认哪些条件？'},
] as const;
const rows:any[]=[];
for(const test of tests){
 const traces:any[]=[],events:any[]=[];
 const started=Date.now();
 const runner=createAquaM0TypedRunner({onTrace:e=>traces.push(e)});
 for await(const e of runner({question:test.question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 const sources=events.find(e=>e.type==='sources')?.sources??[];
 rows.push({...test,elapsedMs:Date.now()-started,result,error,sources,traces});
 console.log('READING_REAL',JSON.stringify({id:test.id,elapsedMs:rows.at(-1)?.elapsedMs,
  result:result?.text,error,sourceIds:sources.map((s:any)=>s.sourceIds),cited:result?.citedSourceIds,
  need:traces.find(t=>t.stage==='typed_question_field_need')?.detail?.need,
  selected:traces.find(t=>t.stage==='reading_fact_authority')?.detail,
 }).slice(0,2500));
}
mkdirSync('evals/aquarium-qa',{recursive:true});
const output='evals/aquarium-qa/AQUA_M0_BREEDING_SOURCE_READINGS_REAL_20261110.json';
writeFileSync(output,JSON.stringify({at:new Date().toISOString(),scope:'local_3132_M0_not_expert_signed',rows},null,2));
console.log('READING_REAL_TOTAL',JSON.stringify({total:rows.length,answered:rows.filter(r=>r.result).length,
 cited:rows.filter(r=>r.result?.citedSourceIds?.length).length,output}));
