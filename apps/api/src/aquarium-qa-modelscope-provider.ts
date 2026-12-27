/**
 * Aqua ModelScope OpenAI-compatible ANSWER provider (local pilot only).
 * Publisher verification, independent four-axis NLI and dangerous actions
 * remain owned by Aqua, NEVER by ModelScope response/status.
 * No silent fallback to BaiLian or Ollama after a ModelScope failure.
 */
type Message={role:'system'|'user'|'assistant';content:string};
export const AQUA_MODELSCOPE_DEFAULT_MODEL='Qwen/Qwen3.5-35B-A3B';
export type AquaModelScopeMetrics=Readonly<{
 provider:'modelscope';modelId:string;independentReviewer:boolean;
 httpStatus:number;durationMs:number;promptTokens:number|null;
 completionTokens:number|null;reasoningTokens:number|null;
 contentChars:number;finishReason:string|null;
}>;

/** No cross-Project credential reads at runtime. The caller must configure
 * the token in Aqua's own ignored .env.local or server environment. */
export function getAquaModelScopeConfig(){
 if(!process.env.AQUA_MODELSCOPE_TOKEN
  &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'){
  try{process.loadEnvFile('.env.local');}catch{/* no local override */}
 }
 const enabled=process.env.AQUA_G3_ANSWER_PROVIDER==='modelscope'
  ||process.env.AQUA_V2_ANSWER_PROVIDER==='modelscope';
 const model=process.env.AQUA_MODELSCOPE_MODEL??AQUA_MODELSCOPE_DEFAULT_MODEL;
 const baseUrl=process.env.AQUA_MODELSCOPE_BASE_URL
  ??'https://api-inference.modelscope.cn/v1';
 const apiKey=process.env.AQUA_MODELSCOPE_TOKEN??'';
 const url=new URL(baseUrl);
 if(url.protocol!=='https:'||url.hostname!=='api-inference.modelscope.cn'
   ||url.pathname.replace(/\/$/,'')!=='/v1'||url.search||url.hash)
  throw Error('AQUA_MODELSCOPE_UNAPPROVED_ENDPOINT');
 if(!/^[-\w.]+\/[-\w.]+$/u.test(model))
  throw Error('AQUA_MODELSCOPE_INVALID_MODEL_ID');
 return{enabled,model,baseUrl:baseUrl.replace(/\/$/,''),apiKey,timeoutMs:55000};
}

/** Writer's source IDs and claim roles are structural input, never
 * verified science. Fail closed on invented references before independent
 * four-axis Reviewer, without creating any missing fields or answers. */
export function verifyAquaModelScopeDocumentEnvelope(
 output:unknown,system:string,userJson:string,
):void{
 if(!system.includes('AQUA_G3_DOC_FUSED')
  &&!system.includes('AQUA_G3_DOC_REVIEW'))return;
 if(!output||typeof output!=='object'||Array.isArray(output))
  throw Error('AQUA_MODELSCOPE_DOCUMENT_ENVELOPE_NOT_OBJECT');
 const row=output as Record<string,unknown>;
 let supplied:unknown;
 try{supplied=JSON.parse(userJson);}
 catch{throw Error('AQUA_MODELSCOPE_DOCUMENT_REQUEST_INVALID');}
 const req=supplied&&typeof supplied==='object'&&!Array.isArray(supplied)
  ?supplied as Record<string,unknown>:{};
 const idSet=(list:unknown,field:string)=>{
  if(!Array.isArray(list))return new Set<string>();
  return new Set(list.filter(x=>x&&typeof x==='object')
   .map(x=>(x as Record<string,unknown>)[field])
   .filter((v):v is string=>typeof v==='string'&&v.length>0));
 };
 if(system.includes('AQUA_G3_DOC_FUSED')){
  if(!Array.isArray(row.ids)||!Array.isArray(row.claims)
   ||!row.articlePlan||typeof row.articlePlan!=='object'
   ||typeof row.nextCheck!=='string')
   throw Error('AQUA_MODELSCOPE_WRITER_SCHEMA_INVALID');
  const candidates=idSet(req.candidates,'id');
  const ids=row.ids as unknown[],claims=row.claims as unknown[];
  if(ids.length>3||ids.some(x=>typeof x!=='string'||!candidates.has(x)))
   throw Error('AQUA_MODELSCOPE_WRITER_SOURCE_ID_INVALID');
  if(claims.length>3)
   throw Error('AQUA_MODELSCOPE_WRITER_CLAIM_COUNT_INVALID');
  const chosen=new Set(ids as string[]),claimIds=new Set<string>();
  for(const value of claims){
   if(!value||typeof value!=='object'||Array.isArray(value))
    throw Error('AQUA_MODELSCOPE_WRITER_CLAIM_SCHEMA_INVALID');
   const x=value as Record<string,unknown>;
   if(typeof x.id!=='string'||!x.id.trim()||claimIds.has(x.id)
    ||typeof x.text!=='string'||!x.text.trim()
    ||typeof x.passageId!=='string'||!chosen.has(x.passageId)
    ||!['cause','observation','condition'].includes(String(x.kind)))
    throw Error('AQUA_MODELSCOPE_WRITER_SOURCE_RELATION_SCHEMA_INVALID');
   claimIds.add(x.id);
  }
  const plan=row.articlePlan as Record<string,unknown>;
  for(const k of ['leadClaimIds','distinctionClaimIds']){
   if(!Array.isArray(plan[k])||(plan[k] as unknown[])
    .some(x=>typeof x!=='string'||!claimIds.has(x)))
    throw Error('AQUA_MODELSCOPE_WRITER_PLAN_UNBOUND_CLAIM');
  }
 }
 if(system.includes('AQUA_G3_DOC_REVIEW')){
  if(!Array.isArray(row.decisions))
   throw Error('AQUA_MODELSCOPE_REVIEWER_DECISIONS_MISSING');
  const claims=Array.isArray(req.claims)?req.claims:[];
  const expected=new Map(claims.filter(x=>x&&typeof x==='object')
   .map(x=>x as Record<string,unknown>)
   .map(x=>[x.id,x.passageId]));
  const seen=new Set<string>();
  if(row.decisions.length!==expected.size)
   throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_COUNT_MISMATCH');
  for(const value of row.decisions){
   if(!value||typeof value!=='object'||Array.isArray(value))
    throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_INVALID');
   const x=value as Record<string,unknown>;
    if(typeof x.id!=='string'||!x.id||seen.has(x.id))
     throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID_ID');
    if(expected.get(x.id)!==x.passageId)
     throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID_PASSAGE_ID');
    if(!['supported','insufficient','contradicted'].includes(String(x.status)))
     throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID_STATUS');
    if(!['cause','observation','condition','none'].includes(String(x.verifiedRelation)))
     throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID_RELATION');
    if(typeof x.originalSpan!=='string'||x.originalSpan.length<12)
     throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID_ORIGINAL_SPAN');
    if(typeof x.questionRelevance!=='boolean')
     throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID_QUESTION_RELEVANCE');
    if(typeof x.reason!=='string')
     throw Error('AQUA_MODELSCOPE_REVIEWER_DECISION_SOURCE_INVALID_REASON');
   seen.add(x.id);
   const axes=x.supportAxes as Record<string,unknown>|undefined;
   if(!axes||typeof axes!=='object'
    ||!['subject','condition','relation','conclusion'].every(k=>
      typeof axes[k]==='boolean'))
    throw Error('AQUA_MODELSCOPE_REVIEWER_FOUR_AXES_MISSING');
   if(system.includes('AQUA_G3_TASK_EFFECT_PROOF')){
    const proof=x.taskEffectProof as Record<string,unknown>|undefined;
    if(!proof||typeof proof!=='object'
     ||!['direct','specific_function','generic_background','unrelated']
       .includes(String(proof.relation))
     ||typeof proof.questionFocusQuote!=='string'
     ||typeof proof.originalEffectQuote!=='string')
      throw Error('AQUA_MODELSCOPE_REVIEWER_TASK_PROOF_MISSING');
     if(system.includes('AQUA_G3_REVIEW_USER_FOCUS_VERBATIM')){
      const quote=String(proof.questionFocusQuote);
      const userTexts=[req.question,...(Array.isArray(req.historyUser)
       ?req.historyUser:[])].filter((s):s is string=>typeof s==='string');
      if(!quote.trim()||!userTexts.some(s=>s.includes(quote)))
       throw Error('AQUA_MODELSCOPE_REVIEWER_USER_QUOTE_UNGROUNDED');
      const matched=Array.isArray(req.passages)?req.passages.find(p=>
       p&&typeof p==='object'
        &&(p as Record<string,unknown>).id===x.passageId):null;
      const english=matched&&typeof matched==='object'
       ?(matched as Record<string,unknown>).originalEnglish:null;
      const effect=String(proof.originalEffectQuote);
      if(typeof english!=='string'||!english.includes(x.originalSpan)
       ||(effect.length>0&&(!english.includes(effect)
        ||!x.originalSpan.includes(effect)))
       ||(['direct','specific_function'].includes(String(proof.relation))
         &&effect.length<8))
       throw Error('AQUA_MODELSCOPE_REVIEWER_ORIGINAL_EFFECT_UNGROUNDED');
     }

   }
  }
 }
}

const positive=(x:unknown)=>typeof x==='number'&&Number.isFinite(x)?x:null;

/** G3 Writer: non-thinking structured draft for speed; G3 Reviewer:
 * separate thinking model invocation, without changing any review axes.
 * Reviewer's work remains auditable independently of Writer's assertions. */
export async function callAquaModelScope(
 messages:Message[],signal?:AbortSignal,
 options:Readonly<{onMetrics?:(m:AquaModelScopeMetrics)=>void;
  /** Non-secret transport attempt diagnostics; never content or credentials. */
  onTransportEvent?:(event:Readonly<{attempt:number;elapsedMs:number;
   causeCode:string;retrying:boolean;independentReviewer:boolean}>)=>void;
  // Disable cost-amplifying network retries for a tightly bounded local
  // Writer→independent Reviewer pair; other paths retain existing behavior.
  allowTransportRetry?:boolean;
  fetcher?:typeof fetch}>= {},
):Promise<string>{
 const c=getAquaModelScopeConfig();
 if(!c.enabled||!c.apiKey)throw Error('AQUA_MODELSCOPE_NOT_CONFIGURED');
 if(messages[0]?.role!=='system'||!messages.some(m=>m.role==='user'))
  throw Error('AQUA_MODELSCOPE_INVALID_MESSAGES');
 const system=messages[0].content;
 const independentReviewer=system.includes('AQUA_G3_DOC_REVIEW')
  ||system.includes('AQUA_G3_ATOMIC')
  ||system.includes('AQUA_G3_DOC_ATOMIC')
  ||system.includes('AQUA_G3_MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW')
  ||system.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW')
  ||system.includes('AQUA_CATALOG_INDEPENDENT_FIELD_REVIEW')
  ||system.includes('AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW');
 const isDocument=system.includes('AQUA_G3_DOC_')
  ||system.includes('AQUA_G3_MULTISOURCE_INDEPENDENT_FOLLOWUP_REVIEW')
  ||system.includes('AQUA_G3_OUTCOME_RELATION_INDEPENDENT_REVIEW')
  ||system.includes('AQUA_CATALOG_INDEPENDENT_FIELD_REVIEW')
  ||system.includes('AQUA_G3_MULTI_REVIEWED_RELATION_WRITER')
  ||system.includes('AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW');
 const boundedReviewer=independentReviewer
  &&(system.includes('AQUA_G3_REVIEW_USER_FOCUS_VERBATIM')
   ||system.includes('AQUA_CATALOG_FIELD_REVIEW_BOUNDED')
   ||system.includes('AQUA_G3_MULTI_REVIEWED_NOVEL_CLAIM_REVIEW'))
  &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
  &&process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY==='1';
 const started=Date.now();
 // The two calls (Writer and independent Reviewer) each have ONE overall
 // deadline. A transient fetch rejection may be retried once locally,
 // never by silently skipping Reviewer or changing providers. No retry
 // for authentication errors, model/schema rejections or an aborted user.
 const deadline=started+c.timeoutMs;
 const body=JSON.stringify({
  model:c.model,messages,stream:false,
  ...(isDocument?{response_format:{type:'json_object'}}:{}),
  chat_template_kwargs:{enable_thinking:independentReviewer&&!boundedReviewer},
  max_tokens:boundedReviewer?2100:independentReviewer?4096:isDocument?2800:1500,
 });
 const fetcher=options.fetcher??fetch;
 const retryableCodes=new Set([
  'ECONNRESET','ETIMEDOUT','EAI_AGAIN','UND_ERR_CONNECT_TIMEOUT',
  'UND_ERR_SOCKET','UND_ERR_HEADERS_TIMEOUT',
 ]);
 let response:Response;
 for(let attempt=1;;attempt++){
  const remaining=deadline-Date.now();
  if(remaining<=1000)throw Error('AQUA_MODELSCOPE_TOTAL_DEADLINE_EXCEEDED');
  try{
   response=await fetcher(c.baseUrl+'/chat/completions',{
    method:'POST',
    headers:{authorization:'Bearer '+c.apiKey,'content-type':'application/json'},
    body,
    signal:signal?AbortSignal.any([signal,AbortSignal.timeout(remaining)])
     :AbortSignal.timeout(remaining),
   });
   break;
  }catch(error){
   if(!(error instanceof TypeError))throw error;
   // Only a small allowlist of network codes survives instrumentation.
   // NEVER log URL, user prompt, response body, token or error.message.
   const cause=(error as TypeError&{cause?:{code?:unknown}}).cause;
   const rawCode=cause&&typeof cause.code==='string'?cause.code:'UNKNOWN';
   const causeCode=retryableCodes.has(rawCode)?rawCode:'UNKNOWN';
   const canRetry=options.allowTransportRetry!==false
    &&process.env.AQUA_G3_MODELSCOPE_TRANSPORT_RETRY_CANARY==='1'
    &&attempt===1&&causeCode!=='UNKNOWN'
    &&!signal?.aborted&&deadline-Date.now()>=12000;
   options.onTransportEvent?.({
    attempt,elapsedMs:Date.now()-started,causeCode,
    retrying:canRetry,independentReviewer,
   });
   if(canRetry){
    await new Promise(resolve=>setTimeout(resolve,200));
    continue;
   }
   throw Error('AQUA_MODELSCOPE_TRANSPORT_FAILURE_'+causeCode);
  }
 }
 const raw:unknown=await response.json().catch(error=>{
  if(error instanceof TypeError)
   throw Error('AQUA_MODELSCOPE_RESPONSE_BODY_TRANSPORT_FAILURE');
  return null;
 });
 const data=raw&&typeof raw==='object'?raw as {
  model?:string;choices?:Array<{
   message?:{content?:string|null};finish_reason?:string|null}>;
  usage?:{prompt_tokens?:number;completion_tokens?:number;
   completion_tokens_details?:{reasoning_tokens?:number}};
  error?:{code?:string}}:{};
 const output=data.choices?.[0]?.message?.content?.trim()??'';
 options.onMetrics?.({provider:'modelscope',modelId:c.model,
  independentReviewer,httpStatus:response.status,
  durationMs:Date.now()-started,
  promptTokens:positive(data.usage?.prompt_tokens),
  completionTokens:positive(data.usage?.completion_tokens),
  reasoningTokens:positive(data.usage?.completion_tokens_details?.reasoning_tokens),
  contentChars:output.length,finishReason:data.choices?.[0]?.finish_reason??null});
 if(!response.ok)
  throw Error('AQUA_MODELSCOPE_HTTP_'+response.status
   +(typeof data.error?.code==='string'?'_'+data.error.code.slice(0,50):''));
 if(!output)throw Error('AQUA_MODELSCOPE_EMPTY_RESPONSE');
 if(data.choices?.[0]?.finish_reason==='length')
  throw Error('AQUA_MODELSCOPE_TRUNCATED_RESPONSE');
 if(isDocument){
  let obj:unknown;
  try{obj=JSON.parse(output);}
  catch{throw Error('AQUA_MODELSCOPE_INVALID_JSON');}
  if(!obj||typeof obj!=='object'||Array.isArray(obj))
   throw Error('AQUA_MODELSCOPE_INVALID_JSON_OBJECT');
 }
 if(isDocument)verifyAquaModelScopeDocumentEnvelope(
  JSON.parse(output),system,messages.find(m=>m.role==='user')?.content??'{}');
 return output;
}
