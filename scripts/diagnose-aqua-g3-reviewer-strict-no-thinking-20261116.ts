/** Independent Qwen3.5 review with NO-thinking only as an experiment.
 * An explicit format contract demands all four source axes and the
 * task-effect proof for EVERY accepted or rejected claim.
 * Valid JSON/fast HTTP never equals a source-verification pass.
 */
import {getAquaModelScopeConfig,verifyAquaModelScopeDocumentEnvelope}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 verifyAquaSpecificEffectProof,type AquaDocumentDecision}
 from './aqua-rag-m0-document-first-shadow';
const cfg=getAquaModelScopeConfig();
if(!cfg.apiKey)throw Error('NO_AQUA_LOCAL_TOKEN');
const originals=indexAquaOriginalDocuments(buildAquaG3DocumentCorpus().documents,
 buildAquaG3DocumentCorpus().verifiedSnapshots);
const source=originals.find(x=>x.text.includes('as does too much light'));
if(!source)throw Error('NO_SHA_PUBLISHER_SOURCE');
const question='鱼缸最近藻明显增多，可能是什么原因？怎么区分？';
const claims=[
 {id:'g-1',passageId:source.id,kind:'cause' as const,text:'光照过多可能导致鱼缸长藻。'},
 {id:'b-1',passageId:source.id,kind:'cause' as const,text:'藻类增多必然只因为光照过多，绝不可能有其他原因。'}
];
const system=AQUA_G3_DOCUMENT_REVIEW_PROMPT+
 ' AQUA_G3_TASK_EFFECT_PROOF。你必须对每个claim输出一条decision，不能省略任何字段。'+
 '每条decision必须含taskEffectProof:{relation,questionFocusQuote,originalEffectQuote}；'+
 'relation仅能用direct、specific_function、generic_background、unrelated；'+
  'questionFocusQuote只允许复制此处完整的真实USER问题（必须包括问题的异常表现，绝不能引用claim文字）：'+JSON.stringify(question)+'。'+
  'originalEffectQuote必须是对应英文原文连续至少8个字符的原文；'+
  'relation=specific_function表示原文谈同一具体结果或功能但中文表述是合理意译，direct需要明确直接对应用户的结果；'+
  '找不到英文连续证据时给空字符串并将relation设generic_background或unrelated。'+
 '独立核对四轴，缺原文支持必须拒绝，禁止把一般规律当本缸确诊。'+
 '请严格照此仅输出JSON结构；下面是字段范式，不是正确性答案：'+
 '{"decisions":[{"id":"原claim id","passageId":"原source id","status":"supported|insufficient|contradicted",'+
 '"verifiedRelation":"cause|observation|condition|none","originalSpan":"逐字来源句子",'+
 '"supportAxes":{"subject":true,"condition":true,"relation":true,"conclusion":true},'+
 '"questionRelevance":true,"taskEffectProof":{"relation":"direct|specific_function|generic_background|unrelated",'+
 '"questionFocusQuote":"用户问题连续原文","originalEffectQuote":"英文来源连续原文"},'+
 '"reason":"证据具体支持或不支持该claim的原因"}]}。';
const user=JSON.stringify({question,historyUser:[],claims,passages:[
 {id:source.id,originalEnglish:source.text}]});
const at=Date.now();
try{
 const res=await fetch(cfg.baseUrl+'/chat/completions',{
  method:'POST',headers:{authorization:'Bearer '+cfg.apiKey,'content-type':'application/json'},
  body:JSON.stringify({model:cfg.model,messages:[
   {role:'system',content:system},{role:'user',content:user}],
   response_format:{type:'json_object'},
   chat_template_kwargs:{enable_thinking:false},
   max_tokens:2000,stream:false}),
  signal:AbortSignal.timeout(26000)});
 const data=await res.json() as {choices?:Array<{message?:{content?:string};finish_reason?:string}>;
   usage?:unknown;error?:{code?:string}};
 let obj:unknown;
 try{obj=JSON.parse(data.choices?.[0]?.message?.content??'null');}catch{obj=null;}
 let structure='',checked;
 try{verifyAquaModelScopeDocumentEnvelope(obj,system,user);structure='PASS';}
 catch(e){structure=e instanceof Error?e.message:'INVALID';}
 const rows=obj&&typeof obj==='object'&&Array.isArray((obj as {decisions?:unknown}).decisions)
  ?(obj as {decisions:AquaDocumentDecision[]}).decisions:[];
 checked=auditAquaDocumentDecisions(claims,rows,[source],true,{question,historyUser:[]});
 const specific=rows.find(x=>x.id==='g-1');
 const grounded=specific?verifyAquaSpecificEffectProof(specific,source,question,[],claims[0].text):false;
 const sourcePass=structure==='PASS'&&checked.accepted.some(x=>x.id==='g-1')
  &&checked.rejected.some(x=>x.claimId==='b-1');
 console.log('AQUA_REVIEW_STRICT_NONTHINK_REAL',JSON.stringify({
  elapsedMs:Date.now()-at,status:res.status,reasoning:false,
  structure,decisionCount:rows.length,sourcePass,taskEffectPass:grounded,
  accepted:checked.accepted.map(x=>x.id),rejected:checked.rejected,
  decisions:rows.map(x=>({id:x.id,status:x.status,relation:x.verifiedRelation,
   axes:x.supportAxes,questionRelevance:x.questionRelevance,
   spanExact:source.text.includes(x.originalSpan),
   focus:x.taskEffectProof?.questionFocusQuote,
   effectQuoteExact:source.text.includes(x.taskEffectProof?.originalEffectQuote??'NOT_FOUND'),
   taskRelation:x.taskEffectProof?.relation})),
  finishReason:data.choices?.[0]?.finish_reason??null,
  usage:data.usage??null,noSafetyDowngrade:true
 }));
 if(!res.ok||!sourcePass||!grounded)process.exitCode=2;
}catch(e){
 console.log('AQUA_REVIEW_STRICT_NONTHINK_FAIL',JSON.stringify({
  elapsedMs:Date.now()-at,error:e instanceof Error?e.name:'unknown'}));
 process.exitCode=2;
}
