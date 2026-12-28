/**
 * New/unseen Aqua ModelScope G3 live user-journey holdout.
 * User prompts are entirely NEW to this test cycle and contain no expected
 * publisher id, pre-written answer, or bypass to four-axis review.
 * Fail-closed without an Aqua-owned ModelScope credential.
 */
import {createHash} from 'node:crypto';
import {getAquaModelScopeConfig}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
import {createAquaM0TypedRunner} from './aqua-rag-m0-typed-runner';

const cases=[
 {id:'unseen_fish_tilt_recovery',domain:'fish_behavior',
  question:'一条鱼偶尔侧着身子游几秒，随后又恢复平衡并继续活动。这可能提示什么，哪些情况需要更留意？'},
 {id:'unseen_plant_new_leaf_holes',domain:'aquatic_plants',
  question:'水草新长出的叶片出现零星小孔，旧叶却没有。能据此直接认定缺钾吗？'},
 {id:'unseen_filter_airflow_noise',domain:'aquarium_equipment',
  question:'鱼缸过滤器出水时偶尔夹着气泡，同时发出断续的咕噜声，这可能和什么有关？'}
] as const;
if(new Set(cases.map(x=>x.question)).size!==cases.length)
 throw Error('G3_HOLDOUT_DUPLICATED');
const fingerprints=cases.map(c=>({
 id:c.id,domain:c.domain,
 questionSha256:createHash('sha256').update(c.question).digest('hex')
}));
if(process.env.AQUA_G3_HOLDOUT_DESCRIBE_ONLY==='1'){
 console.log('AQUA_MODELSCOPE_FRESH_HOLDOUT_CASES',JSON.stringify(fingerprints));
}else{
 Object.assign(process.env,{
  AQUA_M0_INTENT_FIRST_RAG_PILOT:'1',
  AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
  AQUA_G3_FUSED_RANK_WRITE_CANARY:'1',
  AQUA_G3_REVIEW_COMPACT_CANARY:'1',
  AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
  AQUA_G3_DISCRIMINATING_CHECK_CANARY:'1',
  AQUA_G3_EVIDENCE_TASK_RELATION_CANARY:'1',
  AQUA_G3_ANSWER_PROVIDER:'modelscope'
 });
 const config=getAquaModelScopeConfig();
 if(!config.apiKey){
  console.log('AQUA_MODELSCOPE_REAL_HOLDOUT_BLOCKED',JSON.stringify({
   reason:'AQUA_MODELSCOPE_TOKEN_NOT_CONFIGURED_IN_AQUA',
   model:config.model,queries:cases.length,noProviderCalled:true,
   noQAClaim:true,noFallback:true
  }));
  process.exitCode=2;
 }else{
  const selected=process.env.AQUA_G3_HOLDOUT_CASE??'';
  const rows=[];
  for(const c of cases.filter(x=>!selected||x.id===selected)){
   const traces:Array<{stage:string;detail?:unknown}>=[];
   const started=Date.now();
   let output='',errorCode='',sources:string[]=[];
   const runner=createAquaM0TypedRunner({onTrace:e=>traces.push(e)});
   for await(const e of runner({question:c.question,history:[]})){
    if(e.type==='sources')sources=e.sources.flatMap(s=>
     s.sourceLinks??[]).map(l=>l.url??'').filter(Boolean);
    if(e.type==='result'){output=e.text;break;}
    if(e.type==='error'){errorCode=String(e.code);break;}
   }
   const model=(traces.find(t=>t.stage==='aqua_model_backend_selected')?.detail
    ??null) as {provider?:string;modelId?:string}|null;
   const timing=traces.filter(t=>t.stage==='qwen_model_call_timing').map(x=>x.detail);
   const usage=traces.filter(t=>t.stage==='g3_modelscope_api_usage').map(x=>x.detail);
   const review=traces.filter(t=>t.stage==='g3_independent_source_review_attempt').map(x=>x.detail);
   const quality=(traces.find(t=>t.stage==='g3_first_answer_evidence_task')?.detail
    ??null) as {level?:string;complete?:boolean}|null;
   const accepted=review.flatMap(x=>(x as {approved?:unknown[]}).approved??[]);
   const providerError=(traces.find(t=>t.stage==='g3_document_first_canary'
    &&(t.detail as {errorCode?:string}|undefined)?.errorCode)?.detail
    ??null) as {errorCode?:string;errorClass?:string}|null;
   const row={...c,elapsedMs:Date.now()-started,model,
    attempts:timing.length,timing,usage,review,
    resultChars:output.length,answerPresent:Boolean(output),
     answerExcerpt:output.slice(0,360),sourceUrls:sources,errorCode,
     providerErrorCode:providerError?.errorCode??null,
    taskLevel:quality?.level??'unknown',taskComplete:quality?.complete===true,
    hasIndependentlyApprovedPublisherFact:accepted.length>0,
    exactCurrentUserQuestion:true,
    noPresetAnswers:true
   };
   console.log('AQUA_MODELSCOPE_FRESH_G3_REAL',JSON.stringify(row));
   rows.push(row);
  }
  const scientificPass=rows.length>0&&rows.every(row=>
   row.model?.provider==='modelscope'&&row.answerPresent&&row.sourceUrls.length>0
   &&row.hasIndependentlyApprovedPublisherFact&&row.taskComplete
   &&!row.errorCode);
  console.log('AQUA_MODELSCOPE_FRESH_G3_SUMMARY',JSON.stringify({
   modelscopeCalls:rows.reduce((n,r)=>n+r.attempts,0),
   rowCount:rows.length,scientificPass,
   passed:rows.filter(r=>r.taskComplete&&r.sourceUrls.length>0).length,
   productionChanged:false
  }));
  if(!scientificPass)process.exitCode=2;
 }
}
