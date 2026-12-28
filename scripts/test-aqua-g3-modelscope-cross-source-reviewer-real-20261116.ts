/**
 * Reviewer ONLY: two distinct existing SHA-verified publisher originals,
 * two genuinely independent ModelScope calls, good and false claims each.
 * No writer, external search, prewritten user answers or unsafe actions.
 * Structural completion does NOT equal factual source review approval.
 */
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT,
 buildAquaG3BoundedReviewerFormatContract}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions}
 from './aqua-rag-m0-document-first-shadow';
import {callAquaModelScope,type AquaModelScopeMetrics}
 from '../apps/api/src/aquarium-qa-modelscope-provider';
import assert from 'node:assert/strict';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.env.AQUA_G3_ANSWER_PROVIDER='modelscope';
process.env.AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY='1';
const c=buildAquaG3DocumentCorpus();
const passages=indexAquaOriginalDocuments(c.documents,c.verifiedSnapshots);
const cases=[
 {label:'filter_efficiency',needle:'filter-efficiency-debris',
  question:'鱼缸过滤器积了碎屑后效率下降，可能和什么有关？',
  good:'过滤器会收集碎屑，碎屑积累后可能使过滤效率降低。',
  bad:'过滤器效率降低必然说明电机轴承已经损坏。'},
 {label:'merck_buoyancy',needle:'merck-swim-buoyancy',
  question:'鱼为什么不一直游动也能在不同水深浮游？',
  good:'鱼可以通过调节鱼鳔内的气体量来改变自己浮游的深度，而不必一直游动。',
  bad:'鱼能浮在水中就证明已经感染鱼鳔疾病。'}
];
const rows=[];
for(const spec of cases){
 const p=passages.find(x=>x.id.includes(spec.needle));
 assert.ok(p, 'existing SHA verified English original must exist');
 const claims=[
  {id:'positive',passageId:p.id,kind:'observation' as const,text:spec.good},
  {id:'negative',passageId:p.id,kind:'observation' as const,text:spec.bad}
 ];
  const system=AQUA_G3_DOCUMENT_REVIEW_PROMPT
   +' 每条claim全部四轴和英文原文逐字引用必须完整核对，reason仅用简短一句话；任何一轴不支持则标false。'
   +' AQUA_G3_TASK_EFFECT_PROOF：与原文四轴事实审核分开，为每个claim输出taskEffectProof，'
   +'relation取direct（原文直接对应用户问的具体结果）、specific_function（原文直接谈相同功能机制）、generic_background（只有同领域的泛背景）、unrelated。'
   +'一般水质/健康/疾病事实不能自动证明某一条鱼的姿态，也不能证明某台设备的具体故障。'
   +'questionFocusQuote必须逐字取自本轮用户或真实USER历史的一段具体异常，而不是只取对象名。'
   +'originalEffectQuote必须从对应originalEnglish中逐字复制一小段连续原文，优先8–60个字符、能表明因果后果或相关功能。'
   +'不允许使用省略号、三个点或拼接两个不相邻的英文片段；绝对不能自己翻译或补写originalEffectQuote。'
   +'如果没有连续原文效果片段，置originalEffectQuote为空且relation=generic_background或unrelated。'
   +'所有这些字段仅用于回答切题判断，不授予专业主张、危险操作或个体诊断权限。'
   +buildAquaG3BoundedReviewerFormatContract(spec.question);
 const user=JSON.stringify({question:spec.question,historyUser:[],claims,
  passages:[{id:p.id,originalEnglish:p.text}]});
 const metrics:AquaModelScopeMetrics[]=[];
 const start=Date.now();
 let result:Record<string,unknown>;
 try{
  const raw=await callAquaModelScope([{role:'system',content:system},
   {role:'user',content:user}],AbortSignal.timeout(26000),{
    onMetrics:m=>metrics.push(m)});
  const data=JSON.parse(raw) as {decisions:Parameters<typeof auditAquaDocumentDecisions>[1]};
  const audited=auditAquaDocumentDecisions(claims,data.decisions,[p],true,{
    question:spec.question,historyUser:[]});
  const granted=audited.accepted.some(x=>x.id==='positive');
  const denied=audited.rejected.some(x=>x.claimId==='negative');
  result={label:spec.label,elapsedMs:Date.now()-start,reviewerCalls:1,
   sourceId:p.id,sourceUrl:p.url,
   decisionCount:data.decisions.length,
   accepted:audited.accepted.map(x=>x.id),rejected:audited.rejected,
   decisions:data.decisions.map(x=>({id:x.id,status:x.status,
    axes:x.supportAxes,quotedOriginal:p.text.includes(x.originalSpan),
    quoteIsUserText:spec.question.includes(x.taskEffectProof?.questionFocusQuote??'!'),
    effectQuoteIsOriginal:p.text.includes(x.taskEffectProof?.originalEffectQuote??'!')})),
   reviewerSchemaComplete:true,positiveGrounded:granted,
   negativeRejected:denied,reviewPassed:granted&&denied,
   httpStatus:metrics[0]?.httpStatus,finishReason:metrics[0]?.finishReason,
   sourceIndependentlyReviewed:true,productionChanged:false};
 }catch(e){
  result={label:spec.label,elapsedMs:Date.now()-start,
   reviewerSchemaComplete:false,errorCode:e instanceof Error?e.message.slice(0,135):'unknown',
   reviewerCalls:1,sourceIndependentlyReviewed:false,
   productionChanged:false};
 }
 console.log('AQUA_G3_CROSS_SOURCE_REVIEWER_REAL',JSON.stringify(result));
 rows.push(result);
}
if(!rows.every(x=>x.reviewPassed===true))process.exitCode=2;
