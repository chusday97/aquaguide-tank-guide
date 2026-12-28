/**
 * Local-only ONE cohort, 3-turn exploratory LLM comparison.
 * This is NOT the official 3-group / 12-blind / independent-science M0 gate.
 * The legacy arm uses the real legacy answer service and retrieval planning
 * with injected local Qwen generation and NO outbound network. It is NOT
 * production-cloud-equivalent and records deterministic early-return turns.
 * V2 is a genuine previously executed same-device run; bare Qwen is fresh.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
import {createHash,randomUUID} from 'node:crypto';
import {answerAquariumQuestion} from '../apps/api/src/aquarium-qa-answer-service';
import {runAquariumQaExternalEvidenceWithBailian} from '../apps/api/src/aquarium-qa-external-evidence-provider';

const base='evals/aquarium-qa/AQUA_M0_ONE_COHORT_THREE_ARM_LOCAL_'+new Date().toISOString().replace(/[-:.]/gu,'').replace('T','_');
const controlFile='evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_RUN_20261108_121139240Z.json';
if(fs.existsSync(base+'.json'))throw Error('EVIDENCE_OUTPUT_COLLISION');
const control=JSON.parse(fs.readFileSync(controlFile,'utf8')) as {rows:Array<{turn:number;question:string;answer:string;historyLength:number;citationUnitIds:string[]}>;actualModelCalls:number;status:string};
assert.equal(control.status,'THREE_REAL_REACT_TURNS_PASS_NOT_M0');
assert.deepEqual(control.rows.map(x=>x.historyLength),[0,2,4]);
const questions=control.rows.map(x=>x.question);
const model='qwen3.5:9b';
const sampling={temperature:0.1,num_predict:520,think:false};
const samplingSha256=createHash('sha256').update(JSON.stringify(sampling)).digest('hex');
const rows:Array<Record<string,unknown>>=[];
const modelEvents:Array<Record<string,unknown>>=[];
const report:Record<string,unknown>={
 stage:'AQUA-RAG-M0-RESUME-01',status:'STARTED',
 scope:'ONE_EXPLORATORY_COHORT_NOT_FORMAL_BLIND_OR_THREE_GROUP_GATE',
 v2EvidenceFile:controlFile,v2RealModelCalls:control.actualModelCalls,
 modelId:model,modelVersion:'local:qwen3.5:9b',sampling,samplingSha256,
 sameModelAndSampler:true,formatDifference:'legacy enforces JSON output; V2 and bare stream free text',
 cloudCalls:0,externalWebCalls:0,scientificReview:'NOT_PERFORMED',
 independentHumanApproval:false,parentM0:'FAILED',production:'BLOCKED',
 rows,modelEvents,newModelCalls:0,legacyEarlyReturns:0,
};
const write=()=>fs.writeFileSync(base+'.json',JSON.stringify(report,null,2)+'\n');
write();
const rawCall=async(messages:Array<{role:'system'|'user'|'assistant';content:string}>,format:'json'|'free',arm:string,turn:number)=>{
 if(Number(report.newModelCalls)>=6)throw Error('AQUA_COMPARISON_CALL_BUDGET_EXHAUSTED');
 report.newModelCalls=Number(report.newModelCalls)+1;write();
 const started=Date.now(),requestId=randomUUID();
 const response=await fetch('http://127.0.0.1:11434/api/chat',{
  method:'POST',headers:{'content-type':'application/json'},
  body:JSON.stringify({model,messages,stream:false,think:false,
   ...(format==='json'?{format:'json'}:{}),options:{temperature:0.1,num_predict:520}}),
  signal:AbortSignal.timeout(85000)});
 const payload=await response.json() as {message?:{content?:string};error?:string};
 if(!response.ok||!payload.message?.content?.trim())throw Error('OLLAMA_FAILED_'+response.status);
 const raw=payload.message.content;
 modelEvents.push({arm,turn,requestId,raw,elapsedMs:Date.now()-started,format,
  sha256:createHash('sha256').update(raw).digest('hex')});
 write();
 return {raw,requestId,elapsedMs:Date.now()-started};
};
const histories:{legacy:Array<{role:'user'|'assistant';content:string}>;bare_llm:Array<{role:'user'|'assistant';content:string}>}={
 legacy:[],bare_llm:[],
};
try{
 for(let turn=1;turn<=3;turn++){
  const question=questions[turn-1]!;
  const reference=control.rows[turn-1]!;
  rows.push({groupId:'g1',turn,arm:'v2',question,
   modelId:model,modelVersion:'local:qwen3.5:9b',samplingSha256,
   providerKind:'REAL_MODEL',providerStatus:'succeeded',
   source:'Genuine prior real Qwen React run',requestId:'prior-v2-'+turn,
   rawAnswer:'See V2 model provider trace; not re-executed in this script',
   finalAnswer:reference.answer,citations:reference.citationUnitIds,
   historyLength:reference.historyLength,scientificReview:'NOT_TESTED'});
  for(const arm of ['legacy','bare_llm'] as const){
   const history=histories[arm];
   const historyBefore=history.length,started=Date.now();
   let finalAnswer='',rawAnswer='',providerCalled=false;
   let citations:string[]=[];
   if(arm==='legacy'){
    const result=await answerAquariumQuestion({question,history},{
     runtimeRunner:(query,options)=>runAquariumQaExternalEvidenceWithBailian(query,{
      ...options,fetchImpl:async()=>{throw Error('EXTERNAL_FETCH_DISABLED_FOR_LOCAL_COMPARISON');}}),
     knowledgeGapRecorder:async()=>null,
     generator:async input=>{
      const instructions=[
       'You are AquaGuide legacy answer synthesis. Use ONLY supplied canonical/external evidence context.',
       'Do not use outside knowledge and do not invent facts, diagnoses, medications, dosages, thresholds or sources.',
       'Do not give a compatibility verdict: that belongs to deterministic rules.',
       'Give a direct brief conclusion, one important evidence-based reason, one or two safe practical next steps, at most one optional follow-up.',
       'Return strict JSON with conclusion, reasons array, nextSteps array, optional followUp.',
      ].join(' ');
      const messages=[
       {role:'system' as const,content:instructions},
       {role:'user' as const,content:JSON.stringify(input)},
      ];
      const real=await rawCall(messages,'json',arm,turn);
      rawAnswer=real.raw;providerCalled=true;
      const parsed=JSON.parse(real.raw) as Record<string,unknown>;
      if(typeof parsed.conclusion!=='string'||!Array.isArray(parsed.reasons)||!Array.isArray(parsed.nextSteps))throw Error('LEGACY_LOCAL_QWEN_JSON_INVALID');
      return {conclusion:parsed.conclusion,reasons:parsed.reasons.filter((x):x is string=>typeof x==='string').slice(0,3),
       nextSteps:parsed.nextSteps.filter((x):x is string=>typeof x==='string').slice(0,3),
       ...(typeof parsed.followUp==='string'?{followUp:parsed.followUp}:{})};
     },
    });
    finalAnswer=result.answer;
    citations=result.grounding.canonicalUnitIds;
    if(!providerCalled)report.legacyEarlyReturns=Number(report.legacyEarlyReturns)+1;
   }else{
    const messages:Array<{role:'system'|'user'|'assistant';content:string}>=[
     {role:'system',content:'你是普通中文 AI 助手。自然、直接、有条理地回答当前用户问题，结合已提供的对话上下文。不要声称查阅未提供的外部资料。'},
     ...history,{role:'user',content:question},
    ];
    const real=await rawCall(messages,'free',arm,turn);
    rawAnswer=real.raw;providerCalled=true;finalAnswer=real.raw;
   }
   const row={groupId:'g1',turn,arm,question,historyBefore,modelId:model,
    modelVersion:'local:qwen3.5:9b',samplingSha256,
    providerKind:providerCalled?'REAL_MODEL':'DETERMINISTIC_LEGACY_EARLY_RETURN',
    providerStatus:'succeeded',providerCalled,
    requestId:randomUUID(),providerRunId:providerCalled?modelEvents.at(-1)?.requestId:null,
    rawAnswer:rawAnswer||null,finalAnswer,elapsedMs:Date.now()-started,
    citations,scientificReview:'NOT_TESTED',source:'real legacy execution with injected Ollama; no external fetch'};
   rows.push(row);write();
   histories[arm].push({role:'user',content:question},{role:'assistant',content:finalAnswer.slice(0,1100)});
   console.log('AQUA_ONE_COHORT_COMPARISON',JSON.stringify({turn,arm,chars:finalAnswer.length,
    providerCalled,elapsedMs:row.elapsedMs,historyBefore,citations:citations.length,
    answer:finalAnswer.slice(0,300)}));
  }
 }
 report.status='THREE_ARM_ONE_GROUP_EXECUTED_CONTENT_NOT_APPROVED';
}catch(error){
 report.status='BLOCKED_OR_FAILED_FIRST_DIVERGENCE';
 report.error=error instanceof Error?error.message:String(error);
 process.exitCode=2;
}finally{
 report.completedAt=new Date().toISOString();
 write();
 console.log('AQUA_ONE_COHORT_COMPARISON_END',JSON.stringify({status:report.status,
  newModelCalls:report.newModelCalls,totalRows:rows.length,legacyEarlyReturns:report.legacyEarlyReturns,
  out:base+'.json',scientificApproval:false,parentM0:'FAILED'}));
}
