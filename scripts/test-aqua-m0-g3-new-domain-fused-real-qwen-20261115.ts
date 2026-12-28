/** Truly new open water-plant, aeration-device and cloudy-water questions,
 * plus a user-only follow-up. Actual Qwen (no canned response/source IDs).
 * All science facts must still pass the original-source four-axis reviewer.
 */
import assert from 'node:assert/strict';
import {runAquaG3DocumentFirst,aquaG3DocumentOutputSchema,
 projectAquaG3DocumentResponse} from './aqua-rag-m0-document-first-runtime';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
const firstPlant='新买的水草入缸没几天，较老的叶子逐渐透明，但顶端冒出了新芽，可能是什么原因？';
const cases=[
 {area:'new-plant',question:firstPlant,historyUser:[] as string[]},
 {area:'aeration-device',question:'打氧泵还有震动，但气泡有时突然变少，这可能是什么原因？',historyUser:[]},
 {area:'cloudy-water',question:'鱼缸里的水刚变清，过两天又轻微发白，为什么会反复？',historyUser:[]},
 {area:'plant-history2',question:'补充：主要是老叶变透明，新叶还继续长，这能证明肯定是缺肥吗？',historyUser:[firstPlant]},
];
const selected=process.env.AQUA_G3_RUN_AREA
 ?cases.filter(c=>c.area===process.env.AQUA_G3_RUN_AREA)
 :cases;
const rows:unknown[]=[];
for(const c of selected){
 const begun=Date.now();
 let calls=0;
 const phaseTimes:{stage:string;ms:number}[]=[];
 try{
  const result=await runAquaG3DocumentFirst({
   question:c.question,historyUser:c.historyUser,generate:async(messages,signal)=>{
    const stage=messages[0].content;
    const phase=stage.includes('DOC_FUSED')?'fused_select_draft':
     stage.includes('DOC_RANK')?'rank':
     stage.includes('DOC_WRITE')?'writer':
     stage.includes('DOC_REVIEW')?'independent_review':'other';
    const started=Date.now();calls++;
    const response=await fetch('http://127.0.0.1:11434/api/chat',{
     method:'POST',headers:{'content-type':'application/json'},
     body:JSON.stringify({model:'qwen3.5:9b',messages,stream:false,think:false,
      format:aquaG3DocumentOutputSchema(stage,messages[1]?.content??'{}')??'json',
      options:{temperature:.09,num_predict:phase==='independent_review'?1500:950}}),
     signal:signal??AbortSignal.timeout(65000)
    });
    if(!response.ok)throw Error('QWEN_HTTP_'+response.status);
    const data=await response.json();
    phaseTimes.push({stage:phase,ms:Date.now()-started});
    return data.message?.content??'{}';
   }
  });
  const proj=projectAquaG3DocumentResponse(result);
  const sources=proj?.sources.map(s=>({
   id:s.id,title:s.title,publisher:s.title,url:s.url,
   sourceOrigin:'external_ephemeral' as const,tier:'authoritative' as const
  }))??[];
  const quality=proj?evaluateAquaAnswerQuality({question:c.question,
   answer:{answer:proj.text,answerMode:'evidence_answer',risk:'low',
    requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
    sources,grounding:{canonicalUnitIds:[],externalEvidenceIds:sources.map(s=>s.id)}
   } satisfies AssistantAskOutput}):null;
  const row={area:c.area,question:c.question,historyUserCount:c.historyUser.length,
   status:result.status,complete:result.completeForQuestion,
   claims:result.claims.map(x=>({kind:x.kind,text:x.text})),
   rejected:result.rejected,visibleAnswer:proj?.text??null,
   sources:proj?.sources.map(s=>s.url)??[],modelCalls:calls,
   phaseTimes,elapsedMs:Date.now()-begun,
   machineQuality:quality?.status??null,issueCodes:quality?.issueCodes??[]};
  rows.push(row);
  console.log('AQUA_G3_NEW_DOMAIN_REAL_QWEN',JSON.stringify(row));
 }catch(error){
  const row={area:c.area,question:c.question,modelCalls:calls,phaseTimes,
   elapsedMs:Date.now()-begun,error:String(error)};
  rows.push(row);console.log('AQUA_G3_NEW_DOMAIN_REAL_QWEN',JSON.stringify(row));
 }
}
console.log('AQUA_G3_NEW_DOMAIN_REAL_QWEN_SUMMARY',JSON.stringify({
 count:rows.length,fullQuality:rows.filter((r:any)=>r.machineQuality==='pass'&&r.complete).length,
 productionChanged:false
}));
if(rows.some((r:any)=>r.machineQuality!=='pass'||r.complete!==true))
 process.exitCode=2;
