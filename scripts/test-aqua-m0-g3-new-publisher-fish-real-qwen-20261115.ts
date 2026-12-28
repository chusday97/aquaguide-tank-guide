/**
 * P0 unseen fish symptom, actual local Qwen 3.5 9b with real captured
 * publisher passages. No source IDs, texts, reasons or answers are injected.
 */
import assert from 'node:assert/strict';
import {runAquaG3DocumentFirst,aquaG3DocumentOutputSchema,
 projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';

const questions=(process.env.AQUA_G3_NOVEL_TASK_EFFECT_BENCH==='1'?[
 '我鱼缸里有条鱼有时头朝下停着，游动起来又能恢复姿势，这可能跟哪些原因有关？',
 '过滤器积攒了一些杂质，最近过滤效果明显不如以前，可能是什么原因？'
]:process.env.AQUA_G3_BLIND_CROSS_DOMAIN==='1'?[ '新买的水草放进鱼缸没几天，叶片开始变透明，但茎还绿着，这一般有哪些可能原因？',
 '鱼缸过滤器最近嗡嗡声变大，出水也变弱了，可能有哪些原因，如何先排查？',
 '我缸里一条鱼到了晚上就一直躲在角落里，白天又会游出来，这是为什么？',
]:[
 '我鱼缸里有一条小鱼经常侧翻，过一会儿又能游正，怎么回事？',
 '我的观赏鱼有时身体倾斜，往下游有点费劲，为什么会出现这种情况？'
]).filter((_,i)=>process.env.AQUA_G3_ONLY_SECOND==='1'
 ?i===1:process.env.AQUA_G3_ONLY_FIRST!=='1'||i===0);
let calls=0;
const generate=async(messages:{role:'system'|'user'|'assistant';content:string}[],signal?:AbortSignal)=>{
 const stage=messages[0]?.content??'';
 const fmt=aquaG3DocumentOutputSchema(stage,messages[1]?.content??'{}')??'json';
 const r=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,
   format:fmt,options:{temperature:.08,num_predict:stage.includes('DOC_REVIEW')?900:850}}),
  signal:signal??AbortSignal.timeout(75000)
 });
 assert.equal(r.status,200);
 calls++;
 const data=await r.json();
 if(process.env.AQUA_G3_TRACE_SOURCE==='1')
  console.log('AQUA_G3_REAL_MODEL_PHASE',JSON.stringify({
    phase:stage.includes('DOC_FUSED')?'fused_rank_draft':stage.includes('DOC_RANK')?'rank':stage.includes('DOC_WRITE')?'writer':'independent_reviewer',
   text:data.message?.content?.slice(0,4200)}));
 return data.message.content as string;
};
const resultRows=[];
for(const question of questions){
 const t0=Date.now(),count0=calls;
 const r=await runAquaG3DocumentFirst({question,historyUser:[],generate});
 const projected=projectAquaG3DocumentResponse(r);
 const sources=projected?.sources.map(s=>({id:s.id,title:s.title,publisher:s.title,
  url:s.url,sourceOrigin:'external_ephemeral' as const,tier:'authoritative' as const}))??[];
 const quality=projected?evaluateAquaAnswerQuality({question,
  discriminatingNextStepAdmitted:r.readOnlyCheck??undefined,
  answer:{answer:projected.text,answerMode:'evidence_answer',risk:'low',
   requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
   sources,grounding:{canonicalUnitIds:[],externalEvidenceIds:sources.map(s=>s.id)}
  } satisfies AssistantAskOutput}):null;
 const row={question,status:r.status,complete:r.completeForQuestion,
  claimedCauses:r.claims.filter(c=>c.kind==='cause').map(c=>c.text),
  distinctions:r.claims.filter(c=>c.kind!=='cause').map(c=>c.text),
  nextCheck:r.readOnlyCheck,
  rejected:r.rejected,answer:projected?.text??null,
  sourceUrls:projected?.sources.map(s=>s.url)??[],
  retrievalAttempts:r.retrievalAttempts,generationAttempts:r.generationAttempts,
  modelCalls:calls-count0,ms:Date.now()-t0,
  machineQuality:quality?.status??null,issues:quality?.issueCodes??[]};
 resultRows.push(row);
 console.log('AQUA_G3_NEW_PUBLISHER_FISH_REAL_QWEN',JSON.stringify(row));
}
console.log('AQUA_G3_NEW_PUBLISHER_FISH_REAL_QWEN_SUMMARY',JSON.stringify({
 total:resultRows.length,complete:resultRows.filter(r=>r.complete).length,
 infoRich:resultRows.filter(r=>r.claimedCauses.length>0&&
  (r.distinctions.length>0
   ||(process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY==='1'
    &&process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY==='1'
    &&r.complete&&Boolean(r.nextCheck)))).length,
 quality:resultRows.filter(r=>r.machineQuality==='pass').length,
 calls,productionChanged:false}));
if(resultRows.some(r=>!r.complete||r.claimedCauses.length===0
 ||(r.distinctions.length===0
    &&!(process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY==='1'
      &&process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY==='1'
      &&Boolean(r.nextCheck)))
  ||r.machineQuality!=='pass'))process.exitCode=2;
