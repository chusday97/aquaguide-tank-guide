/** Two untouched multi-domain prompts through the ACTUAL generic document
 * rank/write/four-axis review pipeline. No canned answers, no hand-crafted
 * source routing, and no intermediate test mocks. One Ollama Qwen model. */
import assert from 'node:assert/strict';
import {runAquaG3DocumentFirst,aquaG3DocumentOutputSchema,
 projectAquaG3DocumentResponse,buildAquaG3DocumentCorpus}
 from './aqua-rag-m0-document-first-runtime';
import {evaluateAquaAnswerQuality} from './aqua-rag-m0-universal-answer-quality';
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';

const corpus=buildAquaG3DocumentCorpus();
const allQuestions=[
 {area:'plants',question:'新种的水草有几片叶子变得薄薄透亮，但根还在长，这能断定缺氮吗？'},
 {area:'equipment',question:'小型打氧气泵放在木柜旁偶尔有敲击杂音，就能断定内部马达坏了吗？'},
];
const newUnseenQuestions=[
 {area:'fish-night-behavior',question:'我注意到鱼到了晚上会停在水草和沉木附近，白天却来回游动，这能证明它们全都在睡觉吗？'},
 {area:'new-plant-transparency',question:'新放进缸里的水草有些叶片变得透明，但还在长新叶，这是否就能确定是氮肥不足？'},
];
const questions=process.env.AQUA_G3_NEW_UNSEEN_FISH_PLANT==='1'
 ?newUnseenQuestions:process.env.AQUA_G3_ONLY_EQUIPMENT==='1'
 ?allQuestions.filter(q=>q.area==='equipment'):allQuestions;

let totalModelCalls=0;
const generate=async(messages:{role:'system'|'user'|'assistant';content:string}[],signal?:AbortSignal)=>{
 const stage=messages[0]?.content??'';
 const format=aquaG3DocumentOutputSchema(stage,messages[1]?.content??'{}')??'json';
 const r=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model:'qwen3.5:9b',messages,think:false,stream:false,format,
   options:{temperature:.1,num_predict:stage.includes('DOC_REVIEW')?1600:750}}),
  signal:signal??AbortSignal.timeout(65000)
 });
 assert.equal(r.status,200);
 totalModelCalls++;
  const data=await r.json();
  if(process.env.AQUA_G3_BLIND_DIAG==='1')
   console.log('AQUA_G3_BLIND_MODEL_RAW',JSON.stringify({
    role:stage.includes('DOC_RANK')?'rank':stage.includes('DOC_WRITE')?'write':'review',
    sourceIds:(()=>{try{return JSON.parse(messages[1]?.content??'{}').passages?.map((p:any)=>p.id)??[]}catch{return []}})(),
    content:data.message?.content?.slice(0,4800)
   }));
  return data.message.content as string;
};
const rows=[];
for(const item of questions){
 const started=Date.now(),before=totalModelCalls;
 try{
  const result=await runAquaG3DocumentFirst({
   question:item.question,historyUser:[],generate,corpus
  });
  const output=projectAquaG3DocumentResponse(result);
  const sources=output?.sources.map(s=>({
   id:s.id,title:s.title,publisher:s.title,url:s.url,
   sourceOrigin:'external_ephemeral' as const,tier:'authoritative' as const,
  }))??[];
  const quality=output?evaluateAquaAnswerQuality({
   question:item.question,answer:{
    answer:output.text,answerMode:'evidence_answer',risk:'low',
    requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],
    sources,grounding:{canonicalUnitIds:[],externalEvidenceIds:sources.map(s=>s.id)},
   } satisfies AssistantAskOutput
  }):null;
  const row={area:item.area,question:item.question,status:result.status,
   completeForQuestion:result.completeForQuestion,
   acceptedClaims:result.claims.map(x=>x.text),
   rejected:result.rejected,answer:output?.text??null,
   citedSources:sources.map(s=>s.url),
   machineQuality:quality?.status??null,
   issues:quality?.issueCodes??[],
   modelCalls:totalModelCalls-before,elapsedMs:Date.now()-started};
  rows.push(row);
  console.log('AQUA_G3_NEW_BLIND_REAL_MODEL',JSON.stringify(row));
 }catch(e){
  const row={area:item.area,error:String(e),modelCalls:totalModelCalls-before};
  rows.push(row);console.log('AQUA_G3_NEW_BLIND_REAL_MODEL',JSON.stringify(row));
 }
}
console.log('AQUA_G3_NEW_BLIND_REAL_MODEL_SUMMARY',JSON.stringify({
 newQuestions:questions.length,totalModelCalls,
 complete:rows.filter(r=>('completeForQuestion' in r)&&r.completeForQuestion).length,
 fullQuality:rows.filter(r=>('machineQuality'in r)&&r.machineQuality==='pass').length,
 productionReady:false
}));
if(rows.some(r=>!('completeForQuestion' in r)||!r.completeForQuestion
 ||!('machineQuality' in r)||r.machineQuality!=='pass'))process.exitCode=1;
