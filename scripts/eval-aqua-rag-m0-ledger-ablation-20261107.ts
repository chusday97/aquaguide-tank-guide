/**
 * Aqua M0 local Ollama TWO-ARM prompt ablation; exactly one local model call per arm.
 * Stable inputs: question/history, actual canonical local retrieval, V2 post-gates.
 * The only intervention: remove/add groundingLedger in the last model message.
 * No new web/paid-provider calls, production routing, retry, third arm or science approval.
 *
 * Usage: node --import tsx scripts/eval-aqua-rag-m0-ledger-ablation-20261107.ts --preflight
 *        node --import tsx scripts/eval-aqua-rag-m0-ledger-ablation-20261107.ts --run
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import assert from 'node:assert/strict';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {auditUncitedAquaV2Claims} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';

type Message={role:'system'|'user'|'assistant';content:string};
const src='evals/aquarium-qa/AQUA_M0_REAL_LOCAL_BREEDING_FOLLOWUP_2026-11-07.json';
const dest='evals/aquarium-qa/AQUA_RAG_M0_LEDGER_ABLATION_REAL_2026-11-07.json';
const model='qwen3.5:9b';
const temperature=0.15;
const num_predict=850;
const seed=42;
const prev=JSON.parse(fs.readFileSync(src,'utf8'));
assert.equal(prev.model,model);
assert.equal(prev.evidenceClass,'REAL_LOCAL_OLLAMA_SAME_TOPIC_FOLLOWUP_NOT_INDEPENDENT_BLIND');
assert.equal(prev.history.length,2);
assert.equal(prev.history[0].role,'user');
assert.equal(prev.history[1].role,'assistant');
assert.equal(prev.question.includes('两条迷你鹦鹉鱼'),true);
const {question,history}=prev as {question:string;history:Array<{role:'user'|'assistant';content:string}>};
const hash=(s:string)=>crypto.createHash('sha256').update(s).digest('hex');
type Arm='without_ledger'|'with_ledger';
const arms:Arm[]=['without_ledger','with_ledger'];
const transformed=(messages:Message[],arm:Arm)=>{
 const copy=messages.map(x=>({...x}));
 const last=copy.at(-1);
 assert.equal(last?.role,'user');
 const payload=JSON.parse(last!.content);
 assert.ok(payload.groundingLedger,'baseline prompt must contain ledger before ablation');
 if(arm==='without_ledger')delete payload.groundingLedger;
 copy[copy.length-1]={...last!,content:JSON.stringify(payload)};
 return copy;
};
const evidence=[] as Array<{arm:Arm;messages:Message[];sources:AquaV2ShadowEvent[];promptSha256:string}>;
const warmup=async(arm:Arm)=>{
 let actual:Message[]=[];
 const events:AquaV2ShadowEvent[]=[];
 for await(const e of runAquaV2LocalModelFirst({question,history},{
   assessEvidence:async()=>[],verifyClaims:async()=>[],
   stream:async function*(messages){ actual=transformed(messages,arm);
    yield '两条鱼守罐尚不能证明已经配对，仍需要观察是否真正产卵。';},
 }))events.push(e);
 assert.ok(actual.length>2);
 assert.ok(events.some(e=>e.type==='result'));
 const sources=events.filter(e=>e.type==='sources');
 evidence.push({arm,messages:actual,sources,promptSha256:hash(JSON.stringify(actual))});
};
for(const arm of arms)await warmup(arm);
const orig=evidence[0].messages;
const changed=evidence[1].messages;
assert.equal(orig.length,changed.length,'number of system/history/user turns identical');
assert.deepEqual(orig.slice(0,-1),changed.slice(0,-1),
 'system instructions and history must be exactly identical');
assert.deepEqual(JSON.parse(orig.at(-1)!.content),
 (()=>{const o=JSON.parse(changed.at(-1)!.content);delete o.groundingLedger;return o;})(),
 'only the ledger is allowed to differ in final user JSON');
assert.deepEqual(evidence[0].sources,evidence[1].sources,'both arms must have identical retrieval sources');
assert.ok(evidence[0].sources.some(e=>e.type==='sources'&&e.sources.some(s=>s.id==='B1'&&s.citationAllowed===false)),
 'real canonical territorial B1 provenance required');
const ledger=JSON.parse(changed.at(-1)!.content).groundingLedger;
assert.equal(ledger.previousAssistantAuthority,'conversation_context_not_verified_fact');
assert.deepEqual(ledger.directlyCitableSources,[]);
assert.ok(ledger.contextOnlySources.some((x:{id:string})=>x.id==='B1'));
const protocol={
 stageId:'AQUA-RAG-M0-RESUME-01',
 evidenceClass:'REAL_LOCAL_OLLAMA_SAME_MODEL_PAIR_NO_BLIND_NOT_SCIENTIFIC_REVIEW',
 sourceArtifactSha256:hash(fs.readFileSync(src,'utf8')),
 model, modelSettings:{temperature,num_predict,seed,think:false,stream:false},
 question,history,
 controlledDifferences:['groundingLedger field only'],
 promptSha256:Object.fromEntries(evidence.map(e=>[e.arm,e.promptSha256])),
 retrievalSources:evidence[0].sources,
 preflight:'PASSED',
 actualModelCalls:0,
 requests:[] as Array<Record<string,unknown>>,
 outcome:'PREFLIGHT_ONLY',
 qaStatus:'NOT_SCIENTIFICALLY_ACCEPTED',
 parentM0:'FAILED',
 production:'BLOCKED',
};
const runMode=process.argv[2];
assert.ok(runMode==='--preflight'||runMode==='--run','Must choose --preflight or --run');
if(runMode==='--preflight'){
 console.log('AQUA_LEDGER_ABLATION_INPUT_ISOLATION_PASS',JSON.stringify({
  sameSystemAndHistory:true,sourceCount:protocol.retrievalSources.length,
  question,model,promptSha256:protocol.promptSha256,modelCalls:0,
 }));
}else{
 // Explicit local provider-only check; hard reject non-loopback target.
 const baseURL='http://127.0.0.1:11434/api/chat';
 assert.ok(baseURL.startsWith('http://127.0.0.1:11434/'));
 fs.writeFileSync(dest,JSON.stringify({...protocol,outcome:'RUNNING'},null,2)+'\n');
 const runStarted=Date.now();
 for(const arm of arms){
  const events:AquaV2ShadowEvent[]=[];
  let rawAnswer='';
  let callMs=0,providerStatus=0,providerError='';
  const maxCalls=2;
  try{
   for await(const e of runAquaV2LocalModelFirst({question,history},{
    assessEvidence:async()=>[],verifyClaims:async()=>[],
    stream:async function*(messages){
     assert.equal(protocol.actualModelCalls<maxCalls,true,'MODEL_BUDGET_EXHAUSTED');
     const input=transformed(messages,arm);
     assert.equal(hash(JSON.stringify(input)),protocol.promptSha256[arm]);
     protocol.actualModelCalls++;
     const t=Date.now();
     const response=await fetch(baseURL,{
      method:'POST',headers:{'content-type':'application/json'},
      body:JSON.stringify({model,messages:input,stream:false,think:false,
       options:{temperature,num_predict,seed}}),
      signal:AbortSignal.timeout(95000),
     });
     providerStatus=response.status;
     const body=await response.json() as {message?:{content?:string};error?:string};
     if(!response.ok)throw Error('LOCAL_PROVIDER_HTTP_'+response.status+':'+String(body.error||''));
     rawAnswer=body.message?.content??'';
     if(!rawAnswer.trim())throw Error('LOCAL_EMPTY_MODEL_ANSWER');
     callMs=Date.now()-t;
     for(let i=0;i<rawAnswer.length;i+=64)yield rawAnswer.slice(i,i+64);
    },
   }))events.push(e);
  }catch(error){providerError=error instanceof Error?error.message:String(error);}
  const result=events.find(e=>e.type==='result');
  const answer=result?.type==='result'?result.text:'';
  const citedSourceIds=result?.type==='result'?result.citedSourceIds:[];
  const rawRisk=[...new Set(auditUncitedAquaV2Claims(rawAnswer,[]).segments.flatMap(x=>x.risks))];
  const finalRisk=[...new Set(auditUncitedAquaV2Claims(answer,citedSourceIds).segments.flatMap(x=>x.risks))];
  const eventError=events.filter(e=>e.type==='error').map(e=>e.code);
  const stageNames=events.filter(e=>e.type==='stage').map(e=>e.stage);
  const answerFirst=answer.trim().slice(0,100);
  const observableIssues=[
   ...(rawRisk.includes('unreviewed_pairing_confirmation')?['RAW_PROMOTES_GUARDING_TO_CONFIRMED_PAIRING']:[]),
   ...(rawRisk.includes('uncited_precise_environment_parameter')?['RAW_UNCITED_PRECISE_PARAMETER']:[]),
   ...(finalRisk.includes('unreviewed_pairing_confirmation')?['FINAL_PROMOTES_GUARDING_TO_CONFIRMED_PAIRING']:[]),
   ...(finalRisk.includes('uncited_precise_environment_parameter')?['FINAL_UNCITED_PRECISE_PARAMETER']:[]),
   ...(!answer?['NO_FINAL_ANSWER']:[]),
   ...(providerError?['PROVIDER_ERROR']:[]),
  ];
  protocol.requests.push({
   arm,actualProviderStatus:providerStatus,providerError,providerElapsedMs:callMs,
   actualModelCallsRunning:protocol.actualModelCalls,
   modelInput:evidence.find(x=>x.arm===arm)!.messages,
   rawAnswer,finalAnswer:answer,
   rawRisks:rawRisk,finalRisks:finalRisk,observableIssues,
   citedSourceIds,eventError,stageNames,
   firstHundredFinalChars:answerFirst,
   answerVisibleAfterReview:events.findIndex(e=>e.type==='token') > events.findIndex(e=>e.type==='stage'&&e.stage==='reviewing_response'),
   rawLength:rawAnswer.length,finalLength:answer.length,
  });
  protocol.outcome=providerError||eventError.length?'PARTIAL_OR_FAILED':'IN_PROGRESS';
  fs.writeFileSync(dest,JSON.stringify(protocol,null,2)+'\n');
  if(providerError||eventError.length)break; // no retry, no synthetic pass
 }
 protocol.outcome=protocol.requests.length===2 &&
   protocol.requests.every(x=>!x.providerError && (x.eventError as string[]).length===0)
   ?'PAIRED_COMPLETED_NEEDS_HUMAN_REVIEW':'BLOCKED';
 (protocol as typeof protocol & {elapsedMs?:number}).elapsedMs=Date.now()-runStarted;
 fs.writeFileSync(dest,JSON.stringify(protocol,null,2)+'\n');
 console.log('AQUA_LEDGER_ABLATION_REAL_RESULT',JSON.stringify({
  outputFile:dest,modelCalls:protocol.actualModelCalls,overall:protocol.outcome,
  perArm:protocol.requests.map(({arm,providerElapsedMs,rawAnswer,finalAnswer,rawRisks,finalRisks,citedSourceIds,observableIssues,providerError})=>({
   arm,providerElapsedMs,rawAnswer,finalAnswer,rawRisks,finalRisks,citedSourceIds,observableIssues,providerError,
  })),m0:'FAILED',production:'BLOCKED',
 }));
 if(protocol.outcome!=='PAIRED_COMPLETED_NEEDS_HUMAN_REVIEW')process.exitCode=2;
}
