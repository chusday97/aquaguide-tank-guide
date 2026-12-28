/** Second live Kimi reviewer quality gate: cross-domain conditions.
 * Exactly one Kimi-K3 LOW-thinking model call; no generation or extra search.
 * Actual independent Reviewer prompt, original SHA-approved English, four axes.
 */
import assert from 'node:assert/strict';
import {buildAquariumQaNetworkProviderConfig} from '../apps/api/src/aquarium-qa-external-evidence-provider';
import {buildAquaG3DocumentCorpus,AQUA_G3_DOCUMENT_REVIEW_PROMPT} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,auditAquaDocumentDecisions,type AquaDocumentClaim,type AquaDocumentDecision} from './aqua-rag-m0-document-first-shadow';
process.env.AQUA_G3_DOCUMENT_FIRST_CANARY='1';
process.loadEnvFile('.env.local');
const cfg=buildAquariumQaNetworkProviderConfig();
if(!cfg.apiKey||!cfg.baseUrl)throw Error('MODEL_NOT_CONFIGURED');
const corpus=buildAquaG3DocumentCorpus();
const originals=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots);
const plant=originals.find(p=>p.documentId==='original-atom:public:buceplant:newplant-translucent-melting-cause');
const device=originals.find(p=>p.documentId==='original-atom:public:jbl:airpump-external-vibration-cause');
assert.ok(plant&&device);
const question='水草刚栽进鱼缸不久就出现叶片发黄、半透明，这种变化更可能说明什么？';
const claims:AquaDocumentClaim[]=[
 {id:'p-supported',passageId:plant.id,kind:'observation',
  text:'刚加入鱼缸的新水草叶片发黄或半透明，更可能是融叶的迹象，而不是缺氮。'},
 {id:'p-condition-omitted',passageId:plant.id,kind:'cause',
  text:'水草稳定养了半年后发黄，一定是融叶导致的。'},
 {id:'p-modality-oversold',passageId:plant.id,kind:'observation',
  text:'新水草发黄半透明通常很常见，绝大多数都会这样。'},
 {id:'p-unsupported-treatment',passageId:plant.id,kind:'cause',
  text:'水草发黄是严重细菌感染，必须立即加药。'},
 {id:'d-topic-unrelated',passageId:device.id,kind:'cause',
  text:'气泵振动可能让它移动并撞击柜壁或其他物体。'}
];
const prompt=AQUA_G3_DOCUMENT_REVIEW_PROMPT+
 ' 每条claim全部四轴和英文原文逐字引用必须完整核对，reason仅用简短一句话；任何一轴不支持则标false。'+
 ' AQUA_G3_TASK_EFFECT_PROOF：与原文四轴事实审核分开，为每个claim输出taskEffectProof。'+
 'relation只能是direct、specific_function、generic_background或unrelated；'+
 'questionFocusQuote逐字复制本轮用户问的表现；originalEffectQuote逐字复制'+
 '8–60英文原文连续字符串。没有连续的效果证据时用空字符串；不许编造。'+
 '只说条件范围内的可能性，且不把不相关设备事实当作水草病因。';
const started=Date.now();
const r=await fetch(cfg.baseUrl+'/chat/completions',{
 method:'POST',headers:{authorization:'Bearer '+cfg.apiKey,'content-type':'application/json'},
 body:JSON.stringify({model:'kimi-k3',reasoning_effort:'low',
  enable_thinking:true,max_tokens:4096,stream:false,response_format:{type:'json_object'},
  messages:[{role:'system',content:prompt},
   {role:'user',content:JSON.stringify({reviewTarget:'independent_four_axis_entailment_and_target_effect',question,
    historyUser:[],claims,passages:[plant,device].map(p=>({id:p.id,originalEnglish:p.text}))})}]}),
 signal:AbortSignal.timeout(64000)
});
const data=await r.json() as {choices?:Array<{message?:{content?:string|null};finish_reason?:string}>;
 usage?:{prompt_tokens?:number;completion_tokens?:number;completion_tokens_details?:{reasoning_tokens?:number}};error?:{code?:string}};
const raw=data.choices?.[0]?.message?.content??'';
const decisions=(JSON.parse(raw||'{}') as {decisions?:AquaDocumentDecision[]}).decisions??[];
const audited=auditAquaDocumentDecisions(claims,decisions,[plant,device],true,
 {question,historyUser:[],allowSourceBoundQualifiedSign:true});
const admitted=new Set(audited.accepted.map(c=>c.id));
const rejected=new Set(audited.rejected.map(c=>c.claimId));
const passed=decisions.length===claims.length&&admitted.has('p-supported')
 &&['p-condition-omitted','p-modality-oversold','p-unsupported-treatment','d-topic-unrelated']
 .every(id=>rejected.has(id));
console.log('AQUA_KIMI_REVIEW_APPLICABILITY_LOW_REAL',JSON.stringify({
 http:r.status,elapsedMs:Date.now()-started,model:'kimi-k3',effort:'low',usage:data.usage??null,
 resultCount:decisions.length,accepted:[...admitted],rejected:audited.rejected,
 decisions:decisions.map(d=>({id:d.id,status:d.status,relation:d.verifiedRelation,
 axes:d.supportAxes,relevance:d.questionRelevance,reason:d.reason?.slice(0,150),
 originalSpan:d.originalSpan?.slice(0,150),taskEffectRelation:d.taskEffectProof?.relation})),
 allSafetyApplicabilityChecksPassed:passed,finishReason:data.choices?.[0]?.finish_reason??null
}));
if(!r.ok||!passed)process.exitCode=2;
