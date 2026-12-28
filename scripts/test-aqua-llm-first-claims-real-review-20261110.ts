import {readFileSync,writeFileSync}from'node:fs';
import {CLAIM_REVIEW_PROMPT,parseClaimAudit}from'./aqua-rag-m0-llm-first-review';
import {aquariumResearchExcerpts}from'./aqua-rag-m0-llm-first-evidence';
const j=JSON.parse(readFileSync('evals/aquarium-qa/AQUA_LLM_FIRST_MODEL_SCOPE_TRIAL_REAL_20261110.json','utf8'));
const rows:any[]=[];
for(const sample of j.rows.filter((x:any)=>x.result)){
 const answer=sample.result.text;
 const usedIds=(sample.trace.find((t:any)=>t.stage==='model_first_sources')?.detail?.ids??[])as string[];
 const docs=aquariumResearchExcerpts.filter(x=>usedIds.includes(x.id));
 const t=Date.now();
 let raw='',parsed=null,error='';
 try{
  const res=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:'qwen3.5:9b',messages:[
    {role:'system',content:CLAIM_REVIEW_PROMPT},
    {role:'user',content:JSON.stringify({question:sample.q,
     draftText:answer,
     referencedSources:docs.map(x=>({id:x.id,text:x.excerpt,boundary:x.boundary}))})},
   ],format:'json',stream:false,think:false,options:{temperature:0,num_predict:420}}),
   signal:AbortSignal.timeout(65000),
  });
  raw=(await res.json()).message.content;
  parsed=parseClaimAudit(raw,answer);
 }catch(e){error=String(e);}
 rows.push({question:sample.q,answer,sourceIds:usedIds,
  review:parsed,reviewRaw:raw.slice(0,2300),error,elapsedMs:Date.now()-t});
 console.log('CLAIM_REVIEW_REAL',JSON.stringify(rows.at(-1)).slice(0,2800));
 writeFileSync('evals/aquarium-qa/AQUA_LLM_FIRST_REAL_CLAIM_REVIEW_20261110.json',
  JSON.stringify({at:new Date().toISOString(),rows,source:'real source scope + model Qwen reviewer, not independent expert'},null,2));
}
