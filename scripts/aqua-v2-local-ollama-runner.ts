/**
 * Loopback-only REAL Ollama adapter for Aqua V2 Local Lab.
 * No cloud model, no web search, no Production mounting.
 * Bounded provider calls, with no automatic retries.
 */
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import type {AquaV2ShadowInput,AquaV2ShadowEvent} from '../apps/api/src/aquarium-qa-v2-shadow';
import {AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT} from '../apps/api/src/aquarium-qa-v2-stocking-action-authority';
import {AQUA_V2_USER_SPEECH_ACT_PROMPT,AQUA_V2_DRAFT_ACTION_AUDIT_PROMPT} from '../apps/api/src/aquarium-qa-v2-independent-action-intent';
import type {AquaV2StructuredUserIntent,AquaV2ActionRouting} from '../apps/api/src/aquarium-qa-v2-structured-user-intent';
import {AQUA_V2_SCOPE_CLASSIFIER_PROMPT} from '../apps/api/src/aquarium-qa-v2-claim-source-scope';
import type {AquaV2FinalClaimReview} from '../apps/api/src/aquarium-qa-v2-final-claim-scope-review';
import type {AquaV2AnswerEvidenceAudit} from '../apps/api/src/aquarium-qa-v2-answer-evidence-audit';
import type {AquaV2ClaimProof} from '../apps/api/src/aquarium-qa-v2-claim-verifier';

/**
 * Only parses an UNTRUSTED reviewer response for delivery to the single
 * citation-authority gate. No source quotation is accepted here. Previously
 * the local runner rejected Qwen's noncontiguous metadata quote before the
 * canonical verifier could recover exact reviewed typed fields.
 * checkAquaV2CitedDraft remains the only permission-granting gate.
 */
export const parseAquaLocalVerifierTransport=(
 raw:string,sources:readonly {id:string;text:string}[],
):AquaV2ClaimProof[]=>{
 try{
  const values=(JSON.parse(raw) as {checks?:unknown}).checks;
  if(!Array.isArray(values))return [];
  return values.filter((v:unknown):v is AquaV2ClaimProof=>{
   if(!v||typeof v!=='object')return false;
   const row=v as Record<string,unknown>;
   const quoteOk=typeof row.quote==='string'&&row.quote.length>=8;
   const spanOk=Array.isArray(row.quotes)&&row.quotes.length>0&&row.quotes.length<=8
      &&row.quotes.every(x=>typeof x==='string'&&x.length>=8);
   return Number.isInteger(row.segmentIndex)&&typeof row.sourceId==='string'
    &&row.supported===true&&sources.some(x=>x.id===row.sourceId)
    &&(quoteOk||spanOk);
  }).slice(0,36).map(p=>({...p,quote:p.quote??''}));
 }catch{return [];}
};

type Message={role:'system'|'user'|'assistant';content:string};
export type LocalOllamaCall=Readonly<{
 kind:'relevance'|'verify'|'answer'|'intent'|'user_intent'|'draft_action'|'final_claim_scope';model:string;elapsedMs:number;
 responseChars:number;rawResponse:string;error?:string;phase?:'started'|'completed'|'failed';}>;
export type AquaV2LocalOllamaOptions=Readonly<{
 model?:string;
 maxModelCalls?:number;
 /** Explicit local lab switch; defaults OFF and never changes the public API. */
 enableActionAuthorityPilot?:boolean;
 /** Opt-in, read-only two-pass semantic audit; no changes to user answer. */
 enableStructuredIntentShadowAudit?:boolean;
 /** Separate opt-in: semantic current-operation signal can only escalate to domain review. */
 enableSemanticCurrentAdditionSafetyPilot?:boolean;
 /** Local-only final claim/source audit; model classifications never promote sources. */
 enableFinalClaimScopeAuditPilot?:boolean;
 /** Local QA observer: exact user/source/model units from the FINAL reply.
  * No new provider calls, citations, data retention or output changes. */
 onFinalEvidenceAudit?:(audit:AquaV2AnswerEvidenceAudit)=>void;
 onFinalClaimScopeReview?:(review:AquaV2FinalClaimReview)=>void;
 onStructuredIntentAudit?:(entry:Readonly<{classification:AquaV2StructuredUserIntent|null;routing:AquaV2ActionRouting;rawUser:string|null;rawDraft:string|null;actionPermissionGranted:false;executionEffect:'observation_only'}>)=>void;
 onCall?:(entry:LocalOllamaCall)=>void;
 perCallTimeoutMs?:number;
 answerTokenLimit?:number;}>;
export const createAquaV2LocalOllamaRunner=(options:AquaV2LocalOllamaOptions={})=>{
 const model=options.model??'qwen3.5:9b';
 const maxCalls=options.maxModelCalls??12;
 if(!/^[-\w.:]+$/u.test(model)||!Number.isInteger(maxCalls)||maxCalls<1||maxCalls>20)
  throw new Error('AQUA_LOCAL_OLLAMA_CONFIG_INVALID');
 let modelCalls=0;
 const native=async(
  messages:Message[],kind:LocalOllamaCall['kind'],
  json=false,tokens=850,clientSignal?:AbortSignal,
 )=>{
  clientSignal?.throwIfAborted();
  if(modelCalls>=maxCalls)throw new Error('AQUA_LOCAL_OLLAMA_CALL_BUDGET_EXHAUSTED');
  modelCalls++;
  const started=Date.now();
  options.onCall?.({kind,model,elapsedMs:0,responseChars:0,rawResponse:'',phase:'started'});
  try{
   const timeout=AbortSignal.timeout(options.perCallTimeoutMs??105000);
   const signal=clientSignal?AbortSignal.any([clientSignal,timeout]):timeout;
   const response=await fetch('http://127.0.0.1:11434/api/chat',{
    method:'POST',headers:{'content-type':'application/json'},
    body:JSON.stringify({model,messages,stream:false,think:false,
     ...(json?{format:'json'}:{}),
     options:{temperature:0.1,num_predict:tokens}}),
    signal,
   });
   const payload=await response.json() as {message?:{content?:string};error?:string};
   signal.throwIfAborted();
   if(!response.ok||!payload.message?.content?.trim())
    throw new Error('AQUA_LOCAL_OLLAMA_EMPTY_OR_FAILED_'+response.status);
   const raw=payload.message.content;
   options.onCall?.({kind,model,elapsedMs:Date.now()-started,responseChars:raw.length,rawResponse:raw,phase:'completed'});
   return raw;
  }catch(error){
   options.onCall?.({kind,model,elapsedMs:Date.now()-started,responseChars:0,rawResponse:'',
    error:error instanceof Error?error.message:String(error),phase:'failed'});
   throw error;
  }
 };
 const runner=(input:AquaV2ShadowInput,clientSignal?:AbortSignal):AsyncIterable<AquaV2ShadowEvent>=>{
  const assessEvidence=async(question:string,candidates:readonly {id:string;topic:string;text:string}[])=>{
   clientSignal?.throwIfAborted();
   if(!candidates.length)return [];
   const shortlist=candidates.slice(0,8).map(x=>({id:x.id,topic:x.topic,text:x.text.slice(0,800)}));
   const raw=await native([
    {role:'system',content:'只根据问题和候选来源直接相关性筛选：物种或属性不匹配不得选。只输出JSON {"relevant_ids":["S1"]}，不确定返回空数组。'},
    {role:'user',content:JSON.stringify({question,candidates:shortlist})},
   ],'relevance',true,350,clientSignal);
   try{
    const ids=(JSON.parse(raw) as {relevant_ids?:unknown}).relevant_ids;
    const allowed=new Set(shortlist.map(x=>x.id));
    return Array.isArray(ids)?ids.filter((id):id is string=>typeof id==='string'&&allowed.has(id)):[];
   }catch{return [] as string[];}
  };
  const verifyClaims=async(
   claims:readonly {segmentIndex:number;sourceId:string;text:string}[],
   sources:readonly {id:string;text:string}[],
  )=>{
   clientSignal?.throwIfAborted();
   if(!claims.length)return [];
   const original=sources.slice(0,6).map(x=>({id:x.id,text:x.text.slice(0,850)}));
   const raw=await native([
    {role:'system',content:'逐句核验 claim 是否完全由对应 source 原文直接支持。supported:true 必须摘取来源中连续至少8字quote，不能凭常识推断。仅返回JSON {"checks":[{"segmentIndex":0,"sourceId":"S1","supported":false,"quote":""}]}。'},
    {role:'user',content:JSON.stringify({claims:claims.slice(0,12),sources:original})},
   ],'verify',true,450,clientSignal);
   return parseAquaLocalVerifierTransport(raw,sources);
  };
  const stream=async function*(messages:Message[]){
   clientSignal?.throwIfAborted();
   const raw=await native(messages,'answer',false,options.answerTokenLimit??950,clientSignal);
   for(let i=0;i<raw.length;i+=70){
    clientSignal?.throwIfAborted();
    yield raw.slice(i,i+70);
   }
  };
  const classifyStockingIntent=options.enableActionAuthorityPilot===true
   ? async(ctx:{question:string;recentUserTurns:string[];proposedAnswer:string})=>native([
      {role:'system',content:AQUA_V2_STOCKING_INTENT_INSPECTION_PROMPT},
      {role:'user',content:JSON.stringify(ctx)},
    ],'intent',true,120,clientSignal)
   :undefined;
  const classifyUserSpeechAct=options.enableStructuredIntentShadowAudit===true
   ? async(ctx:{currentUserQuestion:string;recentUserTurns:string[]})=>native([
    {role:'system',content:AQUA_V2_USER_SPEECH_ACT_PROMPT},
    {role:'user',content:JSON.stringify(ctx)},
   ],'user_intent',true,135,clientSignal):undefined;
  const auditDraftAddition=options.enableStructuredIntentShadowAudit===true
   ? async(ctx:{proposedAnswer:string})=>native([
    {role:'system',content:AQUA_V2_DRAFT_ACTION_AUDIT_PROMPT},
    {role:'user',content:JSON.stringify(ctx)},
   ],'draft_action',true,135,clientSignal):undefined;
  const auditFinalClaimScope=options.enableFinalClaimScopeAuditPilot===true
   ?async(ctx:{claims:readonly {claimId:string;claimText:string}[];sources:readonly {id:string;text:string;reviewStatus:string}[];userUtterances:readonly string[]})=>native([
     {role:'system',content:AQUA_V2_SCOPE_CLASSIFIER_PROMPT},
     {role:'user',content:JSON.stringify(ctx)},
    ],'final_claim_scope',true,750,clientSignal):undefined;
  return runAquaV2LocalModelFirst(input,{assessEvidence,verifyClaims,stream,
   enableActionAuthorityPilot:options.enableActionAuthorityPilot===true,classifyStockingIntent,
   enableStructuredIntentShadowAudit:options.enableStructuredIntentShadowAudit===true,
   classifyUserSpeechAct,auditDraftAddition,onStructuredIntentAudit:options.onStructuredIntentAudit,
   enableSemanticCurrentAdditionSafetyPilot:options.enableSemanticCurrentAdditionSafetyPilot===true,
   enableFinalClaimScopeAuditPilot:options.enableFinalClaimScopeAuditPilot===true,
   auditFinalClaimScope,onFinalClaimScopeReview:options.onFinalClaimScopeReview,
   onFinalEvidenceAudit:options.onFinalEvidenceAudit});
 };
 return {runner,model,maxModelCalls:maxCalls,getModelCalls:()=>modelCalls};
};