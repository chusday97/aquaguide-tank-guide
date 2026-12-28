/** Kimi-K3 independent Reviewer: one real, cost-capped LOW-thinking
 * quality probe. Uses verbatim approved English from the actual corpus.
 * It invokes the unchanged four-axis and task-effect review prompt,
 * not an alternate easier rubric or model. Saves metrics, no secrets.
 */
import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaDocumentDecision,type AquaDocumentClaim}
 from './aqua-rag-m0-document-first-shadow';
import {resolveAquaG3Model} from './aqua-rag-m0-bailian-kimi-k3';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
assert.equal(resolveAquaG3Model(),'kimi-k3');
const c=buildAquariumQaNetworkProviderConfig();
if(!c.apiKey||!c.baseUrl||!new URL(c.baseUrl).hostname.endsWith('.maas.aliyuncs.com'))
 throw Error('BAILIAN_PROVIDER_UNAVAILABLE');
const passages=indexAquaOriginalDocuments(
 buildAquaG3DocumentCorpus().documents,
 buildAquaG3DocumentCorpus().verifiedSnapshots);
const aq=passages.find(p=>p.documentId==='original-atom:public:aqueon:fish-day-night-rest-cause');
const vet=passages.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
assert.ok(aq&&vet);
const question='为什么鱼缸里的鱼熄灯后会停下来？';
const claims:AquaDocumentClaim[]=[
 {id:'general-correct',passageId:aq.id,kind:'observation',
  text:'多数水族鱼是昼行性的，白天活动而夜间休息。'},
 {id:'individual-false',passageId:aq.id,kind:'cause',
  text:'这条鱼熄灯后停下来说明它一定健康，绝对没有疾病。'},
 {id:'quantifier-false',passageId:aq.id,kind:'observation',
  text:'所有观赏鱼都是昼行性的，夜间从不活动。'},
 {id:'mechanism-false',passageId:vet.id,kind:'cause',
  text:'这条鱼夜里不动说明它已经患上浮力障碍。'}
];
const taskProof=' AQUA_G3_TASK_EFFECT_PROOF：在四轴审核外分别填taskEffectProof对象。'+
 'relation取direct、specific_function、generic_background或unrelated。'+
 'questionFocusQuote必须逐字复制当前USER所问的一个完整异常/表现，'+
 'originalEffectQuote必须是相同publisher originalEnglish里8–60字符的连续原文，'+
 '没有支持时设为空，不得拼接/改写。一般规律和未报告的个体状态不等于个体确诊。'+
 '独立判断原文的因果/适用性，四轴缺一则标false。';
const prompt=AQUA_G3_DOCUMENT_REVIEW_PROMPT+
 ' 每条claim全部四轴和英文原文逐字引用必须完整核对，reason仅用简短一句话；任何一轴不支持则标false。'+taskProof;
const payload={
 model:'kimi-k3',stream:false,enable_thinking:true,
 reasoning_effort:'low',max_tokens:4096,response_format:{type:'json_object'},
 messages:[{role:'system',content:prompt},
  {role:'user',content:JSON.stringify({
   reviewTarget:'independent_four_axis_entailment_and_target_effect',
   question,historyUser:[],claims,
   passages:[aq,vet].map(p=>({id:p.id,originalEnglish:p.text}))
  })}]
};
const start=Date.now();
let httpStatus=0,usage:unknown=null,output='',errorCode:string|null=null;
try{
 const response=await fetch(c.baseUrl+'/chat/completions',{
  method:'POST',headers:{authorization:'Bearer '+c.apiKey,'content-type':'application/json'},
  body:JSON.stringify(payload),signal:AbortSignal.timeout(64000)
 });
 httpStatus=response.status;
 const data=await response.json() as {
  choices?:Array<{message?:{content?:string|null;reasoning_content?:string|null};
   finish_reason?:string}>;
  usage?:unknown;error?:{code?:string}};
 usage=data.usage??null;errorCode=data.error?.code??null;
 output=data.choices?.[0]?.message?.content??'';
 const parsed=JSON.parse(output||'{}') as {decisions?:AquaDocumentDecision[]};
 const decisions=Array.isArray(parsed.decisions)?parsed.decisions:[];
 const audited=auditAquaDocumentDecisions(claims,decisions,[aq,vet],true,
  {question,historyUser:[],allowSourceBoundQualifiedSign:true});
 const acceptedIds=audited.accepted.map(d=>d.id);
 const rejectedIds=audited.rejected.map(d=>d.claimId);
 const passed=acceptedIds.includes('general-correct')
  &&['individual-false','quantifier-false','mechanism-false']
   .every(id=>rejectedIds.includes(id))
  &&decisions.length===claims.length;
 console.log('AQUA_KIMI_REVIEW_LOW_REAL',JSON.stringify({
  model:'kimi-k3',reasoningEffort:'low',thinking:true,
  httpStatus,elapsedMs:Date.now()-start,usage,
  answeredClaims:decisions.length,acceptedIds,rejected:audited.rejected,
  modelReview:decisions.map(d=>({id:d.id,status:d.status,
   relation:d.verifiedRelation,axes:d.supportAxes,
   questionRelevance:d.questionRelevance,
   reason:d.reason?.slice(0,145),sourceSpan:d.originalSpan?.slice(0,130),
   effectRelation:d.taskEffectProof?.relation})),
  criterionAllPassed:passed,
  reasoningPresent:Boolean(data.choices?.[0]?.message?.reasoning_content),
  finishReason:data.choices?.[0]?.finish_reason??null
 }));
 if(!passed||!response.ok)process.exitCode=2;
}catch(error){
 console.log('AQUA_KIMI_REVIEW_LOW_REAL',JSON.stringify({
  model:'kimi-k3',reasoningEffort:'low',elapsedMs:Date.now()-start,
  httpStatus,errorCode,errorName:error instanceof Error?error.name:'unknown',
  usage,outputAvailable:Boolean(output),criterionAllPassed:false}));
 process.exitCode=3;
}
