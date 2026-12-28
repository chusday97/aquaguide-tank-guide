import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';
import {writeFileSync} from 'node:fs';
const questions=[
 {id:'social_fact_descriptive',question:'迷你鹦鹉鱼平时的领地性与社交行为是什么特点？'},
 {id:'breeding_cause_negative',question:'我的迷你鹦鹉鱼一直没有下蛋，是不是因为领地性太强？'},
];
const rows:any[]=[];
for(const {id,question} of questions){
 const events:any[]=[],trace:any[]=[];const t=Date.now();
 const r=createAquaM0TypedRunner({onTrace:e=>trace.push(e)});
 for await(const e of r({question,history:[]}))events.push(e);
 const result=events.find(e=>e.type==='result')??null;
 const error=events.find(e=>e.type==='error')??null;
 rows.push({id,question,elapsedMs:Date.now()-t,result,error,trace});
 console.log('REAL_SOURCE_CONTRAST',JSON.stringify({id,elapsedMs:rows.at(-1).elapsedMs,
  text:result?.text,error,
  needs:trace.find(x=>x.stage==='typed_question_field_need')?.detail,
  fieldScope:trace.find(x=>x.stage==='typed_evidence_field_scope')?.detail,
  finalIds:result?.citedSourceIds}).slice(0,2500));
}
const file='evals/aquarium-qa/AQUA_M0_SOURCE_SCOPE_REAL_CONTRAST_20261109.json';
writeFileSync(file,JSON.stringify({at:new Date().toISOString(),rows,scientificSignoff:false},null,2));
console.log('CONTRAST_TOTAL',{count:rows.length,answered:rows.filter(r=>r.result).length,file});
