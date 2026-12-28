/** Fresh two-species REAL local V2 Qwen questions.
 * Designed after prior diagnostics: development holdouts, not independently
 * sourced public-community blinds. No production, no external fetch.
 */
import fs from 'node:fs';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
import type {LocalOllamaCall} from './aqua-v2-local-ollama-runner';

const cases=[
 {id:'zebrafish_observed_swim',question:'一群斑马鱼昨天游得很整齐，今天有一条不跟队，这能说明它一定生病了吗？我还没测水。'},
 {id:'shrimp_hiding_behavior',question:'新买的黑壳虾白天老躲着，晚上会出来找食，能说这是感染或水质没问题的证据吗？'},
] as const;
const base='evals/aquarium-qa/AQUA_M0_FRESH_BEHAVIOR_CLAIMS_REAL_QWEN_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:{status:string;model:string;modelCalls:number;rows:unknown[];failures:string[];scientificApproval:false}={
 status:'STARTED',model:'qwen3.5:9b',modelCalls:0,rows:[],failures:[],scientificApproval:false,
};
const save=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
save();
const calls:LocalOllamaCall[]=[];
const local=createAquaV2LocalOllamaRunner({
 model:report.model,maxModelCalls:8,answerTokenLimit:520,perCallTimeoutMs:85000,
 onCall:(call)=>{
  calls.push(call);if(call.phase==='started')report.modelCalls++;
  fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({kind:'provider',call})+'\n');save();
 },
});
for(const item of cases){
 const events=[];
 try{
  for await(const event of local.runner({question:item.question})){
   events.push(event);
   fs.appendFileSync(base+'.trace.jsonl',JSON.stringify({kind:'event',caseId:item.id,event})+'\n');
  }
  const final=events.find(e=>e.type==='result');
  const error=events.find(e=>e.type==='error');
  if(!final||final.type!=='result'){
   report.failures.push(item.id+':'+(error&&error.type==='error'?error.code:'NO_RESULT'));
  }
  const answer=final&&final.type==='result'?final.text:'';
  const sourceEvent=events.find(e=>e.type==='sources');
  const cites=final&&final.type==='result'?final.citedSourceIds:[];
  (report.rows as unknown[]).push({
   ...item,answer,citationIds:cites,sourcePanel:sourceEvent&&sourceEvent.type==='sources'?sourceEvent.sources:[],
   stageEvents:events.filter(e=>e.type==='stage'),error:error??null,
   contentStatus:'INDEPENDENT_SCIENTIFIC_REVIEW_REQUIRED',
   scientificApproval:false,
  });
  save();
  console.log('AQUA_FRESH_BEHAVIOR_REAL_QWEN',JSON.stringify({
   id:item.id,answer,sourceIds:cites,error:error??null,
  }));
 }catch(error){report.failures.push(item.id+':'+String(error));save();}
}
report.status=report.failures.length?'PROVIDER_OR_RESULT_FAILED':'REAL_TWO_SPECIES_RESPONSES_ARCHIVED_CONTENT_HOLD';
save();
console.log('AQUA_FRESH_BEHAVIOR_END',JSON.stringify({
 status:report.status,calls:report.modelCalls,failures:report.failures,out:base+'.json',
 scientificApproval:false,parentM0:'FAILED',
}));
if(report.failures.length)process.exitCode=2;
