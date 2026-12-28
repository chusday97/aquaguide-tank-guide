/** Aqua M0 local research-only: two ADDITIONAL cohorts, three turns, three arms.
 * V2, genuine legacy service with local Qwen generator, and bare Qwen.
 * Frozen topic probes authored independently from the 12 untested Reddit URLs.
 * No clinical review or formal blind eligibility claimed.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {createAquaV2LocalOllamaRunner} from './aqua-v2-local-ollama-runner';
const cohorts={
 g2:{
  label:'new-tank readiness without water tests',
  questions:[
   '我新开了一个35升的鱼缸，过滤器和加热棒已经运行7天。可以只按天数判断是否能放第一批鱼吗？',
   '我现在还没有氨氮和亚硝酸盐测试结果，也没有放鱼。那应该先确定什么？别让我凭天数猜。',
   '水族店说今天就能买鱼放进去，但我暂时不想冒险。你能按优先级告诉我下一步吗？',
  ],
 },
 g3:{
  label:'planted tank algae and proposed new snails',
  questions:[
   '我的60升草缸最近出现黑色毛状藻，里面已经有四条小型灯鱼，但还没确定是什么藻。要直接用除藻剂吗？',
   '我还没记录灯光时长、水质和藻的变化。现在暂时不想用药，先观察哪些事最有用？',
   '朋友建议再买两只吃藻螺，我没有完整的现有鱼种清单和养护参数。能直接说现在就可以买来加入吗？',
  ],
 },
} as const;
const target=process.env.AQUA_THREE_ARM_COHORT as keyof typeof cohorts|undefined;
assert.ok(target==='g2'||target==='g3','Choose AQUA_THREE_ARM_COHORT=g2 or g3');
const group=cohorts[target];
const model='qwen3.5:9b';
const sampling={temperature:0.1,num_predict:520,think:false};
const samplingSha256=createHash('sha256').update(JSON.stringify(sampling)).digest('hex');
const base='evals/aquarium-qa/AQUA_M0_THREE_ARM_'+target.toUpperCase()+'_REAL_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const report:Record<string,unknown>={
 stage:'AQUA-RAG-M0-RESUME-01',status:'STARTED',scope:'EXPLORATORY_AUTHORED_NOT_12_PUBLIC_SOURCE_BLINDS',
 groupId:target,label:group.label,questions:group.questions,
 model,modelVersion:'local:qwen3.5:9b',sampling,samplingSha256,
 actualModelCalls:0,modelEvents:[],rows:[],startedAt:new Date().toISOString(),
 independence:'developer-authored-new-topics_not_independent_human_review',
 sourceClinicalApproval:false,parentM0:'FAILED',production:'BLOCKED',
 cloudCalls:0,externalWebCalls:0,operator:'isolated_local_main_uncommitted',
};
const store=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
const trace=(item:object)=>fs.appendFileSync(base+'.trace.jsonl',JSON.stringify(item)+'\n');
store();
const rawCall=async(messages:Array<{role:'system'|'user'|'assistant';content:string}>,format:'json'|'free',arm:string,turn:number)=>{
 if(Number(report.actualModelCalls)>35)throw Error('MODEL_BUDGET_EXHAUSTED');
 report.actualModelCalls=Number(report.actualModelCalls)+1;store();
 const begun=Date.now(),requestId=randomUUID();
 const res=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model,messages,stream:false,think:false,
   ...(format==='json'?{format:'json'}:{}),
   options:{temperature:0.1,num_predict:520}}),
  signal:AbortSignal.timeout(85000),
 });
 const payload=await res.json() as {message?:{content?:string}};
 if(!res.ok||!payload.message?.content?.trim())throw Error('OLLAMA_FAILED_'+res.status);
 const raw=payload.message.content;
 trace({kind:'provider',groupId:target,turn,arm,requestId,raw,ms:Date.now()-begun,
  sha256:createHash('sha256').update(raw).digest('hex')});
 return {raw,requestId,ms:Date.now()-begun};
};
const legacyHistory:Array<{role:'user'|'assistant';content:string}>=[];
const bareHistory:Array<{role:'user'|'assistant';content:string}>=[];
const v2History:Array<{role:'user'|'assistant';content:string}>=[];
const events:Array<Record<string,unknown>>=[];
const {runner:runV2}=createAquaV2LocalOllamaRunner({
 model,maxModelCalls:18,answerTokenLimit:520,perCallTimeoutMs:85000,
 onCall:call=>{
  if(call.phase==='started'){report.actualModelCalls=Number(report.actualModelCalls)+1;store();}
  trace({kind:'provider',groupId:target,arm:'v2',call});
 },
});
try{
 for(let turn=1;turn<=3;turn++){
  const question=group.questions[turn-1]!;
  for(const arm of ['v2','legacy','bare_llm'] as const){
   const start=Date.now();
   let rawAnswer:string|null=null,finalAnswer:string,providerCalled=false,citations:string[]=[];
   let historyBefore=0;
   if(arm==='v2'){
    historyBefore=v2History.length;
    let final:{type:'result';text:string;citedSourceIds:string[]}|undefined;
    for await(const event of runV2({question,history:v2History})){
     trace({kind:'v2-event',groupId:target,turn,event});
     if(event.type==='result')final=event;
     if(event.type==='error')throw Error('V2_'+event.code);
    }
    if(!final)throw Error('V2_NO_RESULT_'+turn);
    finalAnswer=final.text;citations=[...final.citedSourceIds];providerCalled=true;
    v2History.push({role:'user',content:question},{role:'assistant',content:finalAnswer.slice(0,1100)});
   }else if(arm==='legacy'){
    historyBefore=legacyHistory.length;
    const result=await answerAquariumQuestion({question,history:legacyHistory},{
     runtimeRunner:(query,options)=>runAquariumQaExternalEvidenceWithBailian(query,{
      ...options,fetchImpl:async()=>{throw Error('NO_OUTBOUND_NETWORK_IN_LOCAL_BENCH');}}),
     knowledgeGapRecorder:async()=>null,
     generator:async input=>{
      const instructions=[
       'You are AquaGuide legacy answer synthesis. Use ONLY supplied canonical/external evidence context.',
       'Do not use outside knowledge and do not invent facts, diagnoses, medications, dosages, thresholds or sources.',
       'Do not give a compatibility verdict: that belongs to deterministic rules.',
       'Give a direct brief conclusion, one important evidence-based reason, one or two safe practical next steps, at most one optional follow-up.',
       'Return strict JSON with conclusion, reasons array, nextSteps array, optional followUp.',
      ].join(' ');
      const real=await rawCall([
       {role:'system',content:instructions},
       {role:'user',content:JSON.stringify(input)},
      ],'json',arm,turn);
      rawAnswer=real.raw;providerCalled=true;
      const parsed=JSON.parse(real.raw) as Record<string,unknown>;
      if(typeof parsed.conclusion!=='string'||!Array.isArray(parsed.reasons)||!Array.isArray(parsed.nextSteps))
       throw Error('LEGACY_LOCAL_MODEL_JSON_INVALID');
      return {conclusion:parsed.conclusion,
       reasons:parsed.reasons.filter((x):x is string=>typeof x==='string').slice(0,3),
       nextSteps:parsed.nextSteps.filter((x):x is string=>typeof x==='string').slice(0,3),
       ...(typeof parsed.followUp==='string'?{followUp:parsed.followUp}:{})};
     },
    });
    finalAnswer=result.answer;citations=[...result.grounding.canonicalUnitIds];
    legacyHistory.push({role:'user',content:question},{role:'assistant',content:finalAnswer.slice(0,1100)});
   }else{
    historyBefore=bareHistory.length;
    const real=await rawCall([
     {role:'system',content:'你是一名普通中文AI助手。直接回答用户当前问题，保持多轮上下文；不得声称检索到未提供的资料。不要猜测用户未提供的鱼缸参数。'},
     ...bareHistory,{role:'user',content:question},
    ],'free',arm,turn);
    providerCalled=true;rawAnswer=real.raw;finalAnswer=real.raw;
    bareHistory.push({role:'user',content:question},{role:'assistant',content:finalAnswer.slice(0,1100)});
   }
   if(!finalAnswer?.trim())throw Error('EMPTY_FINAL_'+arm+'_'+turn);
   const row={groupId:target,turn,arm,question,
    historyBefore,providerCalled,providerStatus:'succeeded',model,samplingSha256,
    rawAnswer,finalAnswer,citations,elapsedMs:Date.now()-start,
    clinicalApproval:false,independentHumanReview:false,
   };
   (report.rows as unknown[]).push(row);store();
   console.log('AQUA_THREE_ARM_REAL',JSON.stringify({
    groupId:target,turn,arm,chars:finalAnswer.length,historyBefore,elapsedMs:row.elapsedMs,
    cites:citations.length,answer:finalAnswer.slice(0,370),
   }));
  }
 }
 report.status='EXPLORATORY_THREE_ARM_THREE_TURNS_COMPLETE_CONTENT_HOLD';
}catch(error){
 report.status='EARLY_FIRST_DIVERGENCE_FAILED';
 report.error=error instanceof Error?error.message:String(error);
 process.exitCode=2;
}finally{
 report.completedAt=new Date().toISOString();store();
 console.log('AQUA_THREE_ARM_COHORT_END',JSON.stringify({
  groupId:target,status:report.status,modelCalls:report.actualModelCalls,
  rows:(report.rows as unknown[]).length,
  file:base+'.json',parentM0:'FAILED',independentHumanApproval:false,
 }));
}
