/** Local G3 pilot: Alibaba Cloud Model Studio-deployed Kimi-K3.
 * OpenAI Chat Completions JSON Object mode only; a model response never
 * authorizes claims, citations, medication or physical operations.
 * No fallback to an unrequested model if the selected Kimi model fails.
 */
import {buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';

type Msg={role:'system'|'user'|'assistant';content:string};

/** .env.local is a developer-only local pilot configuration, never a release
 * mechanism. Explicit server environment values always win. */
export const resolveAquaG3Model=():string=>{
 if((!process.env.AQUA_G3_ANSWER_MODEL||!process.env.AI_API_KEY)
  &&process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'){
  try{process.loadEnvFile('.env.local');}catch{/* no local config */ }
 }
 return process.env.AQUA_G3_ANSWER_MODEL
  ??process.env.AQUARIUM_QA_RESEARCH_AI_MODEL??'';
};

const tokenBudget=(system:string)=>
 system.includes('AQUA_G3_DOC_REVIEW')||system.includes('AQUA_G3_ATOMIC')
  ?4096:system.includes('AQUA_G3_DOC_FUSED')?3600:3072;

/** Kimi JSON-Object mode guarantees JSON syntax but may yield a top-level
 * array or JSON-encoded object for LOW reviewer. Accept syntax-only shape
 * adaptation ONLY if EVERY original claim receives a complete independent
 * four-axis decision and the exact requested ID/source pair. This never
 * changes supported/insufficient statuses, citations, or unsafe actions.
 */
export const normalizeAquaKimiReviewerDecisions=(
 raw:string,expected:readonly {id:string;passageId:string}[],
):string=>{
 const initial:unknown=JSON.parse(raw);
 let shape:unknown=initial;
 if(typeof shape==='string'){
  try{shape=JSON.parse(shape);}catch{throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_INVALID_STRING');}
 }
  if(shape&&typeof shape==='object'&&!Array.isArray(shape)
   &&Array.isArray((shape as {decisions?:unknown}).decisions))
   shape=(shape as {decisions:unknown[]}).decisions;
  if(!Array.isArray(shape))
   throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_NOT_ARRAY');
 if(!expected.length||shape.length!==expected.length)
  throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_COUNT_MISMATCH');
 const pairs=new Map(expected.map(x=>[x.id,x.passageId]));
 const seen=new Set<string>();
 for(const value of shape){
  if(!value||typeof value!=='object'||Array.isArray(value))
   throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_INVALID_ROW');
  const d=value as Record<string,unknown>;
  const key=typeof d.id==='string'?d.id:'';
  if(!key||seen.has(key)||pairs.get(key)!==d.passageId)
   throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_SOURCE_MISMATCH');
  seen.add(key);
  if(!['supported','insufficient','contradicted'].includes(String(d.status))
   ||!['cause','observation','condition','none'].includes(String(d.verifiedRelation))
   ||typeof d.originalSpan!=='string'||d.originalSpan.length<12
   ||typeof d.reason!=='string'||!d.reason.trim()
   ||typeof d.questionRelevance!=='boolean')
   throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_REQUIRED_FIELDS');
  const axes=d.supportAxes;
  if(!axes||typeof axes!=='object'||Array.isArray(axes)
   ||!['subject','condition','relation','conclusion'].every(k=>
    typeof (axes as Record<string,unknown>)[k]==='boolean'))
   throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_REQUIRED_AXES');
  const proof=d.taskEffectProof;
  if(!proof||typeof proof!=='object'||Array.isArray(proof))
   throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_MISSING_TASK_PROOF');
  const t=proof as Record<string,unknown>;
  if(!['direct','specific_function','generic_background','unrelated']
    .includes(String(t.relation))
   ||typeof t.questionFocusQuote!=='string'
   ||typeof t.originalEffectQuote!=='string')
   throw Error('AQUA_G3_KIMI_REVIEW_ENVELOPE_TASK_PROOF_INVALID');
 }
 return JSON.stringify({decisions:shape});
};

export type AquaKimiRequestMetrics=Readonly<{
 httpStatus:number;durationMs:number;promptTokens:number|null;
 completionTokens:number|null;reasoningTokens:number|null;
 contentChars:number;reasoningChars:number;
 finishReason:string|null;reviewEffort:'low'|null;}>;

export async function callAquaBailianKimiK3(
 messages:Msg[],signal?:AbortSignal,
 options?:Readonly<{reviewEffort?:'low';
  onMetrics?:(metrics:AquaKimiRequestMetrics)=>void}>,
):Promise<string>{
 const c=buildAquariumQaNetworkProviderConfig();
 if(resolveAquaG3Model()!=='kimi-k3'||!c.apiKey||!c.baseUrl)
  throw Error('AQUA_G3_BAILIAN_KIMI_K3_NOT_CONFIGURED');
 const base=new URL(c.baseUrl);
 // Do not silently send a local pilot or its evidence to other providers.
 if(base.protocol!=='https:'||!base.hostname.endsWith('.maas.aliyuncs.com')
   ||!base.pathname.endsWith('/compatible-mode/v1'))
  throw Error('AQUA_G3_BAILIAN_KIMI_K3_HOST_NOT_APPROVED');
 if(!messages.length||messages[0]?.role!=='system')
  throw Error('AQUA_G3_KIMI_K3_INVALID_MESSAGES');
 const requested:Msg[]=[{...messages[0],
  content:messages[0].content+'\n输出须是合法 JSON 对象；不要添加 Markdown 包裹。'},
  ...messages.slice(1)];
 const isReviewer=messages[0].content.includes('AQUA_G3_DOC_REVIEW');
 if(options?.reviewEffort&&!isReviewer)
  throw Error('AQUA_G3_KIMI_EFFORT_ONLY_FOR_INDEPENDENT_REVIEW');
 const reviewEffort=isReviewer&&options?.reviewEffort==='low'?'low':null;
 const started=Date.now();
 const res=await fetch(c.baseUrl+'/chat/completions',{
  method:'POST',
  headers:{'content-type':'application/json',authorization:'Bearer '+c.apiKey},
  body:JSON.stringify({
   model:'kimi-k3',messages:requested,stream:false,
   // Reviewer LOW keeps thinking on and does not remove any NLI axes.
   // Kimi-K3 supports reasoning_effort; it does NOT support thinking_budget.
   ...(reviewEffort?{reasoning_effort:reviewEffort,enable_thinking:true}:{}),
   response_format:{type:'json_object'},
   max_tokens:tokenBudget(messages[0].content),
  }),
  signal:signal?AbortSignal.any([signal,AbortSignal.timeout(70000)])
   :AbortSignal.timeout(70000)
 });
 const payload:unknown=await res.json().catch(()=>null);
 const v=payload&&typeof payload==='object'
  ?payload as {
    choices?:Array<{message?:{content?:string|null;
     reasoning_content?:string|null};finish_reason?:string|null}>;
   usage?:{prompt_tokens?:number;completion_tokens?:number;
    completion_tokens_details?:{reasoning_tokens?:number}};
   error?:{code?:string}}:{};
 const numeric=(n:unknown)=>typeof n==='number'&&Number.isFinite(n)?n:null;
 options?.onMetrics?.({
  httpStatus:res.status,durationMs:Date.now()-started,
  promptTokens:numeric(v.usage?.prompt_tokens),
  completionTokens:numeric(v.usage?.completion_tokens),
  reasoningTokens:numeric(v.usage?.completion_tokens_details?.reasoning_tokens),
   contentChars:v.choices?.[0]?.message?.content?.length??0,
   reasoningChars:v.choices?.[0]?.message?.reasoning_content?.length??0,
   finishReason:v.choices?.[0]?.finish_reason??null,reviewEffort
 });
 if(!res.ok)throw Error('AQUA_G3_BAILIAN_KIMI_K3_HTTP_'+res.status
  +(typeof v.error?.code==='string'?'_'+v.error.code.slice(0,48):''));
 const result=v.choices?.[0]?.message?.content?.trim();
 if(!result)throw Error('AQUA_G3_BAILIAN_KIMI_K3_EMPTY_RESPONSE');
 if(v.choices?.[0]?.finish_reason==='length')
  throw Error('AQUA_G3_BAILIAN_KIMI_K3_TRUNCATED_OUTPUT');
 // JSON syntax is not publisher authority: independently check four axes
 // and verbatim English spans for every claim later in the reviewer.
  const decoded:unknown=JSON.parse(result);
  if(isReviewer&&reviewEffort==='low'
    &&(Array.isArray(decoded)||typeof decoded==='string')){
   const request=JSON.parse(messages.at(-1)?.content??'{}') as {
    claims?:Array<{id?:string;passageId?:string}>};
   const expected=(request.claims??[]).filter(x=>
    typeof x.id==='string'&&typeof x.passageId==='string')
    .map(x=>({id:x.id!,passageId:x.passageId!}));
   return normalizeAquaKimiReviewerDecisions(result,expected);
  }
  if(!decoded||typeof decoded!=='object'||Array.isArray(decoded))
   throw Error('AQUA_G3_BAILIAN_KIMI_K3_INVALID_JSON_OBJECT');
  return result;
}
