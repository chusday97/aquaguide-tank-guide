import assert from 'node:assert/strict';
import {writeFileSync}from'node:fs';
import {searchCanonicalAquariumKnowledge}from'../src/modules/knowledge/retrieval/retrieval.baseline';
import {QUESTION_EVIDENCE_GATE_PROMPT,parseQuestionEvidencePlan}from'./aqua-rag-m0-question-evidence-gate';
const cases=[
 {q:'孔雀鱼拉长大便，是不是消化不良或者寄生虫？',
  name:'guppy_stool',mustNotCite:['species:sp_0436:reproduction','species:sp_0436:socialBehavior','compatibility:pair:sp_0436:sp_0439:fin_nipping_long_fin_conflict']},
 {q:'我刚开了一个20加仑新缸，水和过滤开了5天，能只看天数就决定入鱼吗？',
  name:'new_tank_timing',mustNotCite:['species:sp_0436:reproduction']},
 {q:'10加仑缸已有8条灯鱼和5只虾，再加4条鱼可以吗？',
  name:'stocking',mustNotCite:['species:sp_0436:reproduction']},
] as const;
const rows:any[]=[];
for(const item of cases){
 const retrieved=searchCanonicalAquariumKnowledge(item.q,{},12);
 const candidates=retrieved.filter(h=>h.unit.metadata.reviewStatus==='reviewed'
  &&h.unit.metadata.authorityUse==='direct_answer').map(h=>({
  id:h.unit.id,title:h.unit.title,
  excerpt:h.unit.content.slice(0,450),
  review:'reviewed' as const,
 }));
 const started=Date.now();
 let raw='';
 try{
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
    messages:[{role:'system',content:QUESTION_EVIDENCE_GATE_PROMPT},
     {role:'user',content:JSON.stringify({question:item.q,candidates})}],
    options:{temperature:0.05,num_predict:350}}),
   signal:AbortSignal.timeout(60000),
  });
  assert.equal(response.status,200);
  const data=await response.json() as{message?:{content?:string}};
  raw=data.message?.content??'';
  const plan=parseQuestionEvidencePlan(raw,candidates);
  assert.ok(plan,'strict plan schema must parse');
  const irrelevant=plan.directlySupportingIds.filter(x=>item.mustNotCite.some(y=>x===y));
  assert.deepEqual(irrelevant,[],'species name alone is not a source for these questions');
  if(item.name==='guppy_stool'){
   assert.equal(plan.directlySupportingIds.length,0,
    'existing guppy registry has no directly reviewed poop/parasite evidence');
  }
  const row={name:item.name,question:item.q,elapsedMs:Date.now()-started,
   plan,passed:true,raw,
   candidates:candidates.map(x=>({id:x.id,review:x.review,title:x.title})), pendingExcluded:retrieved.filter(h=>h.unit.metadata.reviewStatus==='pending').length};
  rows.push(row);
  console.log('QUESTION_EVIDENCE_REAL_QWEN_PASS',JSON.stringify({
   name:item.name,elapsedMs:row.elapsedMs,plan,
  }));
 }catch(error){
  const row={name:item.name,question:item.q,elapsedMs:Date.now()-started,
   raw,passed:false,error:String(error),candidates:candidates.map(x=>x.id)};
  rows.push(row);
  console.log('QUESTION_EVIDENCE_REAL_QWEN_FAIL',JSON.stringify(row).slice(0,1700));
 }
 writeFileSync('evals/aquarium-qa/AQUA_QUESTION_EVIDENCE_GATE_REAL_QWEN_20261110.json',
  JSON.stringify({date:new Date().toISOString(),rows,
   state:'LOCAL EXPERIMENT, source admission only, no final answer or expert signoff'},null,2));
}
console.log('QUESTION_EVIDENCE_QWEN_TOTAL',rows.filter(x=>x.passed).length+'/'+rows.length);
if(rows.some(x=>!x.passed))process.exitCode=2;
