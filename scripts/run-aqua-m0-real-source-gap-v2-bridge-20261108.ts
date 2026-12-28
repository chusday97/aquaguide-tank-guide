/** Real local Qwen: old Legacy G3 T2 "no source" -> V2 unverified answer
 * via explicit local-only injectable bridge. No extra external/cloud calls.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
const prior='evals/aquarium-qa/AQUA_M0_LEGACY_CONTEXT_DOMAIN_REAL_QWEN_20261108_144639038Z.json';
const archive=JSON.parse(fs.readFileSync(prior,'utf8')) as {
 rows:Array<{id:string;question:string;priorUserTurns:string[];raw:string}>;
};
const item=archive.rows.find(x=>x.id==='g3_t2')!;assert.ok(item);
const history=item.priorUserTurns.flatMap(content=>[
 {role:'user' as const,content},
 {role:'assistant' as const,content:'这是上次助手的回答；其诊断与来源不可当成用户事实。'},
]);
const base='evals/aquarium-qa/AQUA_M0_REAL_LOW_RISK_SOURCE_GAP_V2_BRIDGE_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:Record<string,unknown>={status:'STARTED',
 oldQuestion:item.question,history,model:'qwen3.5:9b',modelCalls:0,
 legacyFallback:null,v2Answer:null,finalAnswer:null,score:'NOT_INDEPENDENTLY_REVIEWED',
 sourcePromotions:0,actionPermissionGranted:false,parentM0:'FAILED',production:'BLOCKED'};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
const events=[];
const audits=[];
const {runner,getModelCalls}=createAquaV2LocalOllamaRunner({
 model:'qwen3.5:9b',maxModelCalls:7,answerTokenLimit:600,perCallTimeoutMs:95000,
 onCall:call=>{
  if(call.phase==='started')report.modelCalls=Number(report.modelCalls)+1;
  fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({kind:'provider',call})+'\n');save();
 },
});
const opts={
 runtimeRunner:(query:string,options:Parameters<typeof runAquariumQaExternalEvidenceWithBailian>[1])=>
  runAquariumQaExternalEvidenceWithBailian(query,{
   ...options,fetchImpl:async()=>{throw Error('NO_CLOUD_OR_EXTERNAL_SEARCH');},
  }),
 knowledgeGapRecorder:async()=>null,
 contextualDomainRechecker:async()=>item.raw,
};
try{
 const old=await answerAquariumQuestion({question:item.question,history},opts);
 report.legacyFallback={answer:old.answer,mode:old.answerMode};
 const final=await answerAquariumQuestion({question:item.question,history},{
  ...opts,onLowRiskSourceGapAudit:x=>audits.push(x),
  lowRiskSourceGapResponder:async input=>{
   for await(const e of runner(input)) {
    events.push(e);
    fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({kind:'v2-event',event:e})+'\n');
   }
   const final=events.find(e=>e.type==='result');
   if(!final||final.type!=='result')throw Error('V2_NO_FINAL_'+JSON.stringify(events.filter(e=>e.type==='error')));
   report.v2Answer=final.text;
   return {text:final.text,mode:final.mode,citedSourceIds:final.citedSourceIds};
  },
 });
 report.finalAnswer=final.answer;
 report.finalMode=final.answerMode;
 report.finalCitations=final.grounding;
 report.audits=audits;
 report.actualModelCalls=getModelCalls();
 report.status=final.answer===old.answer?'REAL_QWEN_SOURCE_GAP_FALLBACK_NOT_IMPROVED':
  'REAL_QWEN_SOURCE_GAP_BRIDGE_GENERATED_CONTENT_HOLD';
 save();
 console.log('AQUA_REAL_G3_T2_V2_BRIDGE',JSON.stringify({
  status:report.status,old:old.answer,v2Draft:report.v2Answer,
  answer:final.answer,mode:final.answerMode,citations:final.grounding,
  modelCalls:report.modelCalls,audits,output:base+'.json',
 }));
}catch(error){report.status='BRIDGE_RUNTIME_FAILURE';report.error=String(error);save();throw error;}
if(report.status!=='REAL_QWEN_SOURCE_GAP_BRIDGE_GENERATED_CONTENT_HOLD')process.exitCode=2;
