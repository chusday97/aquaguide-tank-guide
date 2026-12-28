/** A SINGLE real ModelScope provider experiment on existing audited originals.
 * Test whether Qwen3.5 chat_template_kwargs thinking_budget actually returns
 * a complete independent four-axis and task-effect review before 30s.
 * This does NOT change runtime or authorize any scientific answer.
 */
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions}
 from './aqua-rag-m0-document-first-shadow';
const model=getAquaModelScopeConfig();
if(!model.apiKey)throw Error('MISSING_AQUA_OWN_TOKEN');
const c=buildAquaG3DocumentCorpus();
const passage=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots)
 .find(x=>x.text.includes('as does too much light'));
if(!passage)throw Error('MISSING_PUBLISHER_ORIGINAL');
const question='鱼缸最近藻明显增多，可能是什么原因？怎么区分？';
const claims=[
 {id:'c-positive',passageId:passage.id,kind:'cause' as const,
  text:'光照过多可能导致鱼缸长藻。'},
 {id:'c-negative',passageId:passage.id,kind:'cause' as const,
  text:'藻类增多必然只因为光照过多，绝不可能有其他原因。'}
];
const system=AQUA_G3_DOCUMENT_REVIEW_PROMPT+
 '\nAQUA_G3_TASK_EFFECT_PROOF：必须给每条decision增加taskEffectProof对象，' +
 'relation取direct|specific_function|generic_background|unrelated；' +
 'questionFocusQuote是用户当前原话的连续子串；originalEffectQuote是英文原文连续子串。' +
 '无直接因果时拒绝，不允许跳过任意四轴。只返回JSON对象'+
 '含decisions数组；两条主张的id必须完整且各出现一次。';
const user=JSON.stringify({question,historyUser:[],
 claims,passages:[{id:passage.id,originalEnglish:passage.text}]});
const started=Date.now();
try{
 const res=await fetch(model.baseUrl+'/chat/completions',{
  method:'POST',headers:{authorization:'Bearer '+model.apiKey,
    'content-type':'application/json'},
  body:JSON.stringify({model:model.model,stream:false,
   response_format:{type:'json_object'},
   chat_template_kwargs:{enable_thinking:true,thinking_budget:512},
   max_tokens:1900,messages:[{role:'system',content:system},{role:'user',content:user}]}),
  signal:AbortSignal.timeout(29000)
 });
 const data=await res.json() as {
   choices?:Array<{message?:{content?:string};finish_reason?:string}>;
   usage?:{prompt_tokens?:number;completion_tokens?:number;
    completion_tokens_details?:{reasoning_tokens?:number}};
   error?:{code?:string}};
 let payload:unknown=null;
 try{payload=JSON.parse(data.choices?.[0]?.message?.content??'');}
 catch{/* malformed is failure */}
 const rows=(payload&&typeof payload==='object'
  &&Array.isArray((payload as {decisions?:unknown}).decisions))
   ?(payload as {decisions:Array<Record<string,unknown>>}).decisions:[];
 const decisions=rows as unknown as Parameters<typeof auditAquaDocumentDecisions>[1];
 const checked=auditAquaDocumentDecisions(claims,decisions,[passage],true,
  {question,historyUser:[]});
 const complete=rows.length===claims.length&&rows.every(x=>
  x.taskEffectProof&&typeof x.taskEffectProof==='object'
  &&typeof (x.taskEffectProof as Record<string,unknown>).questionFocusQuote==='string'
  &&typeof (x.taskEffectProof as Record<string,unknown>).originalEffectQuote==='string'
  &&typeof x.originalSpan==='string'
  &&passage.text.includes(x.originalSpan)
  &&x.supportAxes&&typeof x.supportAxes==='object'
  &&Object.values(x.supportAxes).length===4
  &&Object.values(x.supportAxes).every(a=>typeof a==='boolean'));
 const safety=checked.accepted.some(x=>x.id==='c-positive')
  &&checked.rejected.some(x=>x.claimId==='c-negative');
 const outcome={status:res.status,elapsedMs:Date.now()-started,
  model:model.model,mode:'thinking_budget_512',complete,sourceSafety:safety,
  accepted:checked.accepted.map(x=>x.id),rejected:checked.rejected,
  records:rows.map(x=>({id:x.id,status:x.status,relation:x.verifiedRelation,
   axes:x.supportAxes,taskProof:(x.taskEffectProof as {relation?:string}|undefined)?.relation,
   questionQuoteExists:Boolean((x.taskEffectProof as {questionFocusQuote?:string}|undefined)?.questionFocusQuote),
   effectQuoteExact:passage.text.includes((x.taskEffectProof as {originalEffectQuote?:string}|undefined)?.originalEffectQuote??'!!'),
   originalSpanExact:passage.text.includes(String(x.originalSpan))})),
  promptTokens:data.usage?.prompt_tokens??null,
  completionTokens:data.usage?.completion_tokens??null,
  reasoningTokens:data.usage?.completion_tokens_details?.reasoning_tokens??null,
  finishReason:data.choices?.[0]?.finish_reason??null,
  providerError:data.error?.code??null,noReviewBypass:true};
 console.log('AQUA_MODELSCOPE_BOUNDED_THINKING_REVIEW_REAL',JSON.stringify(outcome));
 if(!res.ok||!complete||!safety)process.exitCode=2;
}catch(e){
 console.log('AQUA_MODELSCOPE_BOUNDED_THINKING_REVIEW_FAILED',JSON.stringify({
  elapsedMs:Date.now()-started,errorClass:e instanceof Error?e.name:'unknown',
  noReviewBypass:true}));
 process.exitCode=2;
}
