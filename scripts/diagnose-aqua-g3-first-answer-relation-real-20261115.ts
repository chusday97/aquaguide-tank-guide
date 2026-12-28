/** Instrument real Qwen Reader/Writer/Reviewer without changing trusted source gating. */
import {runAquaG3DocumentFirst,aquaG3DocumentOutputSchema} from './aqua-rag-m0-document-first-runtime';
const cases=[
 {id:'fish',q:'我注意到鱼缸里的小型鱼白天活动，晚上多数停在水草附近休息，这是为什么？'},
 {id:'plant',q:'刚入缸的新水草叶片逐渐发黄、变得半透明，这种变化更可能和什么有关？'},
 {id:'device',q:'鱼缸气泵放在柜内时会轻微晃动，偶尔碰到柜壁发出敲击声，有什么可能解释？'},
 {id:'plant-novel',q:'水草刚栽进鱼缸几天，部分叶面开始变淡、微微透光，这种变化可能提示什么？'},
];
for(const [name,value] of Object.entries({
 AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',AQUA_G3_REVIEW_COMPACT_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1'
}))process.env[name]=value;
for(const test of cases.filter(x=>!process.env.AQUA_G3_DIAG_CASE||x.id===process.env.AQUA_G3_DIAG_CASE)){ const start=Date.now();let calls=0;
 const generate=async(messages:{role:'system'|'user'|'assistant';content:string}[],signal?:AbortSignal)=>{
  const system=messages[0].content,stage=system.includes('DOC_FUSED')?'fused':
   system.includes('DOC_RANK')?'rank':system.includes('DOC_REVIEW')?'review':
   system.includes('DOC_WRITE')?'write':'other';
  const data=JSON.parse(messages[1].content);
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
   method:'POST',headers:{'content-type':'application/json'},
   body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,
   format:aquaG3DocumentOutputSchema(system,messages[1].content)??'json',
   options:{temperature:.1,num_predict:stage==='review'?900:850}}),
   signal:signal??AbortSignal.timeout(67000)});
  if(!response.ok)throw Error('OLLAMA_HTTP_'+response.status);
  calls++;const raw=(await response.json()).message.content;
  const selected=stage==='fused'?{question:data.question,
   chosen:JSON.parse(raw)?.ids,claims:JSON.parse(raw)?.claims,
   candidateOriginals:data.candidates.filter((p:{id:string})=>JSON.parse(raw)?.ids?.includes(p.id))
    .map((p:{id:string;originalEnglish:string})=>({id:p.id,original:p.originalEnglish}))}
  :stage==='review'?{review:JSON.parse(raw)?.decisions,
   claims:data.claims,passages:data.passages}
  :{draft:JSON.parse(raw)};
  console.log('REAL_G3_DOCUMENT_STAGE',JSON.stringify({id:test.id,stage,call:calls,...selected}));
  return raw;
 };
 const result=await runAquaG3DocumentFirst({question:test.q,historyUser:[],generate});
 console.log('REAL_G3_DOCUMENT_DIAG',JSON.stringify({
  id:test.id,ms:Date.now()-start,calls,status:result.status,complete:result.completeForQuestion,
  admitted:result.claims,rejected:result.rejected,readOnlyCheck:result.readOnlyCheck,
  specificCauseIds:result.specificCauseIds,originals:result.sourcePassages
   .filter(p=>result.claims.some(c=>c.passageId===p.id)).map(p=>({id:p.id,text:p.text}))
 }));
}
