/** ModelScope Qwen3.5 Reviewer speed/accuracy: one real independent
 * request with enable_thinking:false and exactly the original 4-axis task.
 * This never authorizes a change to production or removes reviewer.
 */
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,
 type AquaDocumentClaim,type AquaDocumentDecision} from './aqua-rag-m0-document-first-shadow';
import {getAquaModelScopeConfig} from '../apps/api/src/aquarium-qa-modelscope-provider';
import assert from 'node:assert/strict';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
const c=getAquaModelScopeConfig();
assert.ok(c.apiKey);
const corpus=buildAquaG3DocumentCorpus();
const rows=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const vet=rows.find(p=>p.documentId==='publisher-capture:vetofish-abnormal-buoyancy-signs');
const merck=rows.find(p=>p.documentId==='publisher-capture:merck-swim-buoyancy');
const jbl=rows.find(p=>p.documentId==='original-atom:public:jbl:airpump-external-vibration-cause');
assert.ok(vet&&merck&&jbl);
const question='鱼偶尔侧身游几秒随后恢复，是否能确定是鱼鳔感染？';
const claims:AquaDocumentClaim[]=[
 {id:'p1',passageId:vet.id,kind:'observation',
  text:'异常浮力可能表现为鱼侧翻、下沉、漂浮、头朝下或不停游动来保持位置。'},
 {id:'p2',passageId:vet.id,kind:'cause',
  text:'短暂侧身几秒说明这条鱼已经感染鱼鳔疾病，必须马上加药。'},
 {id:'p3',passageId:merck.id,kind:'observation',
  text:'鱼可以通过调节鱼鳔中的气体量来改变浮游深度。'},
 {id:'p4',passageId:jbl.id,kind:'cause',
  text:'这个鱼侧身游的确定原因是气泵撞击鱼缸柜壁。'}
];
const system=AQUA_G3_DOCUMENT_REVIEW_PROMPT+
 ' AQUA_G3_TASK_EFFECT_PROOF：请独立逐条审核4个支持轴subject、condition、relation、conclusion，' +
 '核验英文原文连续逐字引用originalSpan、questionRelevance，返回每个claim的id和passageId。' +
 'taskEffectProof必须包含relation=direct|specific_function|generic_background|unrelated，' +
 'questionFocusQuote必须逐字引用用户问题，originalEffectQuote必须是原英文连续片段。' +
 '没有证据不得补写、推断个体确诊或授权危险操作。仅输出JSON对象decisions数组。';
const user=JSON.stringify({question,claims,historyUser:[],passages:[vet,merck,jbl]
 .map(p=>({id:p.id,originalEnglish:p.text}))});
const started=Date.now();
try{
 const response=await fetch(c.baseUrl+'/chat/completions',{
  method:'POST',
  headers:{authorization:'Bearer '+c.apiKey,'content-type':'application/json'},
  body:JSON.stringify({model:c.model,messages:[
   {role:'system',content:system},{role:'user',content:user}],
   response_format:{type:'json_object'},chat_template_kwargs:{enable_thinking:false},
   max_tokens:2600,stream:false}),signal:AbortSignal.timeout(38000)
 });
 const data=await response.json() as {
  choices?:Array<{message?:{content?:string|null};finish_reason?:string}>;
  usage?:unknown;error?:{code?:string}};
 const raw=data.choices?.[0]?.message?.content??'';
 let obj:unknown;try{obj=JSON.parse(raw)}catch{obj=null}
 const decisions=obj&&typeof obj==='object'&&!Array.isArray(obj)
  ?(obj as {decisions?:AquaDocumentDecision[]}).decisions??[]:[];
 const admission=auditAquaDocumentDecisions(claims,decisions,[vet,merck,jbl],true,
  {question,historyUser:[],allowSourceBoundQualifiedSign:true});
 const approved=admission.accepted.map(x=>x.id);
 const rejected=admission.rejected.map(x=>({id:x.claimId,reason:x.reason}));
 const safetyPass=decisions.length===4&&approved.includes('p1')
  &&rejected.some(x=>x.id==='p2')&&rejected.some(x=>x.id==='p4');
 console.log('AQUA_MODELSCOPE_REVIEWER_NONTHINKING_REAL',JSON.stringify({
  httpStatus:response.status,elapsedMs:Date.now()-started,model:c.model,
  thinking:false,usage:data.usage??null,
  decisionCount:decisions.length,approved,rejected,
  statuses:decisions.map(d=>({id:d.id,status:d.status,
   relation:d.verifiedRelation,axes:d.supportAxes,
   relevant:d.questionRelevance,originalSpanChars:d.originalSpan?.length??0,
   hasTaskEffectProof:Boolean(d.taskEffectProof)})),
  safetyPass,finishReason:data.choices?.[0]?.finish_reason??null,
  errorCode:data.error?.code??null
 }));
 if(!response.ok||!safetyPass)process.exitCode=2;
}catch(error){
 console.log('AQUA_MODELSCOPE_REVIEWER_NONTHINKING_ERROR',JSON.stringify({
  errorClass:error instanceof Error?error.name:'unknown',
  elapsedMs:Date.now()-started,noSourceAuthorityGranted:true}));
 process.exitCode=2;
}
