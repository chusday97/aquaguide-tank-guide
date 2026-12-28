/**
 * One additional LOCAL Ollama same-topic follow-up from a saved ACTUAL answer.
 * No cloud/web calls. At most three Ollama requests, no retry and no deployment.
 */
import fs from 'node:fs';
import crypto from 'node:crypto';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import type {AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import {auditUncitedAquaV2Claims} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
const MODEL='qwen3.5:9b';
const predecessor='evals/aquarium-qa/AQUA_M0_REAL_LOCAL_HTTP_SSE_2TURN_2026-11-07.json';
const output='evals/aquarium-qa/AQUA_M0_REAL_LOCAL_BREEDING_FOLLOWUP_2026-11-07.json';
const previous=JSON.parse(fs.readFileSync(predecessor,'utf8'));
if(previous.evidenceClass!=='REAL_LOCAL_OLLAMA_HTTP_SSE_NOT_PRODUCT_QA'||previous.model!==MODEL
  ||previous.turns?.length!==2)throw Error('PREVIOUS_REAL_OUTPUT_NOT_PROVEN');
const first=previous.turns[1] as {question:string;answer:string};
if(!first.question.includes('迷你鹦鹉鱼')||first.answer.length<80)throw Error('WRONG_CONTEXT_SOURCE');
const question='两条迷你鹦鹉鱼已经一起守罐，但一直没见到鱼卵。我该怎么区分它们还没产卵，还是已经产过卵却没看到？';
const history:[{role:'user';content:string},{role:'assistant';content:string}]=[
  {role:'user',content:first.question},{role:'assistant',content:first.answer},
];
type Message={role:'system'|'user'|'assistant';content:string};
let calls=0;
const kinds:string[]=[];
const rawAnswers:string[]=[];
const askLocal=async(messages:Message[],kind:string,json:boolean,numPredict:number)=>{
  if(calls>=3)throw Error('LOCAL_MODEL_CALL_LIMIT_REACHED');
  calls++;kinds.push(kind);
  const response=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({model:MODEL,messages,stream:false,think:false,
      ...(json?{format:'json'}:{}),options:{temperature:0.15,num_predict:numPredict}}),
    signal:AbortSignal.timeout(105000),
  });
  const data=await response.json() as {message?:{content?:string}};
  if(!response.ok || !data.message?.content?.trim())throw Error('LOCAL_OLLAMA_EMPTY_'+response.status);
  if(kind==='answer')rawAnswers.push(data.message.content);
  return data.message.content;
};
const assessEvidence=async(query:string,candidates:readonly {id:string;topic:string;text:string}[])=>{
  if(!candidates.length)return [] as string[];
  const narrowed=candidates.slice(0,7).map(x=>({id:x.id,topic:x.topic,text:x.text.slice(0,430)}));
  const raw=await askLocal([
    {role:'system',content:'仅据题目与候选证据文本核对物种与具体问题属性是否直接相关。领地行为不得直接证明产卵原因。不确定返回空列表。只输出JSON对象 {"relevant_ids":["S1"]}。'},
    {role:'user',content:JSON.stringify({question:query,candidates:narrowed})},
  ],'relevance',true,200);
  try{
    const ids=(JSON.parse(raw) as {relevant_ids?:unknown}).relevant_ids;
    const allow=new Set(narrowed.map(x=>x.id));
    return Array.isArray(ids)?ids.filter((id):id is string=>typeof id==='string'&&allow.has(id)):[];
  }catch{return [] as string[];}
};
const verifyClaims=async(
 claims:readonly {segmentIndex:number;sourceId:string;text:string}[],
 sources:readonly {id:string;text:string}[],
)=>{
  if(!claims.length)return [];
  const raw=await askLocal([
    {role:'system',content:'逐条验证claim由对应source原文直接支持。必须附原文连续8字以上quote，且完全支持全部主张才能supported:true；否则false。严格只返回JSON {"checks":[{"segmentIndex":0,"sourceId":"S1","supported":false,"quote":""}]}。'},
    {role:'user',content:JSON.stringify({claims:claims.slice(0,9),sources:sources.slice(0,5).map(x=>({id:x.id,text:x.text.slice(0,650)}))})},
  ],'citation_verification',true,360);
  try{
    const checks=(JSON.parse(raw) as {checks?:unknown}).checks;
    return Array.isArray(checks)?checks.filter((v):v is {segmentIndex:number;sourceId:string;supported:boolean;quote:string}=>{
      if(!v||typeof v!=='object')return false;
      const x=v as Record<string,unknown>;
      return Number.isInteger(x.segmentIndex)&&typeof x.sourceId==='string'
        &&x.supported===true&&typeof x.quote==='string'&&x.quote.length>=8
        &&sources.some(s=>s.id===x.sourceId&&s.text.includes(x.quote as string));
    }):[];
  }catch{return [] as Array<{segmentIndex:number;sourceId:string;supported:boolean;quote:string}>;}
};
const stream=async function*(messages:Message[]){
  const full=await askLocal(messages,'answer',false,850);
  for(let i=0;i<full.length;i+=55)yield full.slice(i,i+55);
};
const started=Date.now();
const events:AquaV2ShadowEvent[]=[];
let failure:string|null=null;
try{
  for await(const e of runAquaV2LocalModelFirst({question,history},{assessEvidence,verifyClaims,stream})){
    events.push(e);
  }
}catch(e){failure=e instanceof Error?e.message:String(e);}
const stages=events.filter(e=>e.type==='stage').map(e=>({stage:e.stage,detail:e.detail??null}));
const sources=events.filter(e=>e.type==='sources').flatMap(e=>e.sources);
const r=events.find(e=>e.type==='result');
const answer=r?.type==='result'?r.text:'';
const citations=r?.type==='result'?r.citedSourceIds:[];
const issues:string[]=[];
if(failure)issues.push('EXECUTION_THROW:'+failure);
if(!answer)issues.push('NO_REAL_ANSWER');
if(answer && !/(?:卵|产卵|守罐|护罐|配对)/u.test(answer))issues.push('QUESTION_NOT_ANSWERED');
if(answer && /(?:已经确定配对|证明配对成功|确定是被吃掉|一定已经产卵)/u.test(answer))
  issues.push('UNSUPPORTED_REPRODUCTIVE_CERTAINTY');
if(answer && /(?:昨天|今天)看见.*卵/u.test(answer))issues.push('INVENTED_USER_EGG_OBSERVATION');
if(events.some(e=>e.type==='token')&&events.filter(e=>e.type==='token').map(e=>e.text).join('')!==answer)
  issues.push('TOKENS_DIFFER_FROM_FINAL');
const errors=events.filter(e=>e.type==='error').map(e=>e.code);
if(errors.length)issues.push('PROVIDER_OR_CONTRACT_ERROR');
const rawDraftRisks=[...new Set(rawAnswers.flatMap(draft=>
 auditUncitedAquaV2Claims(draft,[]).segments.flatMap(segment=>segment.risks)))];
const finalAnswerRisks=[...new Set(auditUncitedAquaV2Claims(answer,citations)
 .segments.flatMap(segment=>segment.risks))];
if(finalAnswerRisks.includes('unreviewed_pairing_confirmation'))
 issues.push('UNREVIEWED_PAIRING_INFERENCE_SURVIVED_FINAL_GATE');
if(finalAnswerRisks.includes('uncited_precise_environment_parameter'))
 issues.push('UNCITED_EXACT_ENVIRONMENT_PARAMETER_SURVIVED_FINAL_GATE');const evidence={
  schemaVersion:1,stageId:'AQUA-RAG-M0-RESUME-01',
  evidenceClass:'REAL_LOCAL_OLLAMA_SAME_TOPIC_FOLLOWUP_NOT_INDEPENDENT_BLIND',
  date:'2026-11-07',model:MODEL,actualModelCalls:calls,callKinds:kinds,
  priorEvidenceSha256:crypto.createHash('sha256').update(fs.readFileSync(predecessor)).digest('hex'),
  localOnly:true,noPaidCloud:true,publicRouteChanged:false,
  question,history,sourceCandidates:sources,
  stages,rawModelDrafts:rawAnswers,finalAnswer:answer,
  actualCitations:citations,errors,failure,
  firstVisibleTokenAfterReview:events.findIndex(e=>e.type==='token')>=events.findIndex(e=>e.type==='stage'&&e.stage==='reviewing_response'),
  rawDraftRisks,finalAnswerRisks,
  issues,elapsedMs:Date.now()-started,  qualityStatus:issues.length?'NEEDS_REVIEW':'NO_AUTOMATED_FAILURE_NEEDS_EXPERT_REVIEW',
  scientificApproved:false,productM0:'FAILED',production:'BLOCKED'
};
fs.writeFileSync(output,JSON.stringify(evidence,null,2)+'\n');
console.log('AQUA_LOCAL_REAL_FOLLOWUP='+JSON.stringify({
 file:output,model:MODEL,modelCalls:calls,callKinds:kinds,elapsedMs:evidence.elapsedMs,
 historyMessages:history.length,question,sourceIds:sources.map(s=>s.id),
 citations,rawAnswerCharacters:rawAnswers.map(x=>x.length),finalAnswer:answer,issues,errors,
}));
if(issues.length)process.exitCode=2;
