import {searchCanonicalAquariumKnowledge}from'../src/modules/knowledge/retrieval/retrieval.baseline';
import {ONEPASS_QA_PROMPT,parseAndAuditOnePass}from'./aqua-rag-m0-onepass-question-answer';
import{writeFileSync}from'node:fs';
const cases=[
 '孔雀鱼拉长大便，是不是消化不良？',
 '我的20加仑新缸过滤运行5天了，可以只凭天数就决定入鱼吗？',
 '关灯之后只剩一点环境光，这样让鱼过夜会不会有问题？',
];
const records:any[]=[];
for(const question of cases){
 const candidates=searchCanonicalAquariumKnowledge(question,{},12)
  .filter(h=>h.unit.metadata.reviewStatus==='reviewed'
   &&h.unit.metadata.authorityUse==='direct_answer')
  .map(h=>({id:h.unit.id,title:h.unit.title,excerpt:h.unit.content.slice(0,430),
   review:'reviewed' as const}));
 const start=Date.now();
 let raw='',error='';
 try{
  const r=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:'qwen3.5:9b',stream:false,think:false,format:'json',
    messages:[{role:'system',content:ONEPASS_QA_PROMPT},
     {role:'user',content:JSON.stringify({question,reviewedKnowledgeCandidates:candidates,
      actionAuthority:'none',currentFishCondition:'only_explicit_user_facts'})}],
    options:{temperature:0.1,num_predict:650}}),
   signal:AbortSignal.timeout(65000),
  });
  if(!r.ok)throw Error('HTTP_'+r.status);
  const response=await r.json() as {message?:{content?:string}};
  raw=response.message?.content??'';
 }catch(e){error=String(e);}
 const audited=parseAndAuditOnePass(raw,question,candidates);
 const record={question,elapsedMs:Date.now()-start,
  modelCalls:1,candidateCount:candidates.length,raw,error,audited,
  scientificSignoff:false,productionEligible:false};
 records.push(record);
 console.log('ONEPASS_REAL_QWEN_RESULT',JSON.stringify({
  question,elapsedMs:record.elapsedMs,accepted:audited.accepted,
  task:audited.draft?.task,answer:audited.draft?.directAnswer,
  nextCheck:audited.draft?.nextCheck,sourceIds:audited.admittedEvidence.map(e=>e.id),
  rejections:audited.rejectedReasons,error,
 }).slice(0,2700));
 writeFileSync('evals/aquarium-qa/AQUA_ONEPASS_TASK_RAG_REAL_QWEN_20261110.json',
  JSON.stringify({at:new Date().toISOString(),records,
   scope:'read-only isolated model experiment, not production or expert signoff'},null,2));
}
console.log('ONEPASS_TASK_RAG_REAL_SUMMARY',records.length,records.filter(x=>x.audited.accepted).length,
 JSON.stringify(records.map(x=>x.elapsedMs)));
