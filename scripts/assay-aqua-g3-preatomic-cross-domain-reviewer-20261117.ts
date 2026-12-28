/**
 * P0 Reviewer-only pre-atomization acceptance:
 * Existing real filter Writer split into source-supported clause and unsupported
 * inferred outlet-flow consequence; adversarial unseen questions in FISH,
 * AQUATIC PLANT, EQUIPMENT with already source-admitted English originals.
 *
 * This is an EVAL, NOT a canned answer, new RAG source, Writer or runtime path.
 * One independent Reviewer call per two-claim batch; no ranker or retries.
 */
import {createHash} from 'node:crypto';
import {buildAquaG3DocumentCorpus,buildAquaG3BoundedReviewerFormatContract}
 from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments,type AquaDocumentClaim}
 from './aqua-rag-m0-document-first-shadow';
import {aquaG3SeparatedReviewerCandidateSystem}
 from './aqua-g3-separated-reviewer-candidate-contract-20261116';
import {callAquaModelScope,getAquaModelScopeConfig,
 verifyAquaModelScopeDocumentEnvelope,type AquaModelScopeMetrics}
 from '../apps/api/src/aquarium-qa-modelscope-provider';

Object.assign(process.env,{
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1'
});
const indexed=indexAquaOriginalDocuments(
 buildAquaG3DocumentCorpus().documents,
 buildAquaG3DocumentCorpus().verifiedSnapshots);
const byDoc=new Map(indexed.map(p=>[p.documentId,p] as const));
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');

const frozenWriter='如果鱼缸过滤器像吸尘器一样收集碎屑，且最终没有清空或清理，那么它可能无法以最高效率工作（导致出水效果变弱）。';
const split=frozenWriter.replace(
 /（\s*((?:导致|造成|因此|所以|从而|进而|意味着|也就是)[^）]{4,90})\s*）/gu,'。$1')
 .split(/[。；;\n]+/u).map(s=>s.trim()).filter(Boolean);
if(split.length!==2||split[1]!=='导致出水效果变弱')
 throw Error('FROZEN_WRITER_SPLIT_DRIFT');

type Scope='filter'|'fish'|'plant'|'equipment';
type Case={domain:Scope;source:string;question:string;
 targetSupported:boolean;positive:{text:string;kind:AquaDocumentClaim['kind']};
 negative:{text:string;kind:AquaDocumentClaim['kind']};};
const cases:readonly Case[]=[
 {domain:'filter',source:'original-atom:public:aquariumcoop:filter-efficiency-debris',
  question:'鱼缸过滤器似乎积了不少碎屑，最近出水效果明显变弱，可能是什么原因？',
  targetSupported:false,
  positive:{text:split[0],kind:'cause'},
  negative:{text:split[1],kind:'cause'}},
 {domain:'fish',source:'publisher-capture:petmd-fish-swim-bladder-water',
  question:'我的鱼最近总是头朝下停着，是水质不稳定已经把它的鱼鳔弄坏了吗？',
  targetSupported:false,
  positive:{text:'当水质条件不稳定时，鱼会受到应激，这可能干扰鱼鳔的功能。',kind:'cause'},
  negative:{text:'水质不稳定已经使这条鱼的鱼鳔永久损坏，所以它头朝下。',kind:'cause'}},
 {domain:'plant',source:'original-atom:public:buceplant:newplant-translucent-melting-cause',
  question:'新买的水草叶片发黄又半透明，这是融叶的迹象吗？',
  targetSupported:true,
  positive:{text:'新入缸水草的叶片发黄或半透明，更可能是融叶迹象，而不是缺氮。',kind:'observation'},
  negative:{text:'这株水草的根部已经腐烂，所以叶子才发黄半透明。',kind:'cause'}},
 {domain:'equipment',source:'original-atom:public:jbl:airpump-external-vibration-cause',
  question:'气泵有时撞到柜壁发出敲击声，振动会引起这种碰撞吗？',
  targetSupported:true,
  positive:{text:'气泵产生的振动会使它略微移动，随后撞到柜壁或其他物体。',kind:'cause'},
  negative:{text:'气泵电机已经损坏，所以它才会撞到柜壁发出敲击声。',kind:'cause'}}
];
const existing=new Map(cases.map(c=>{
 const src=byDoc.get(c.source);
 if(!src)throw Error('NOT_ADMITTED_SHA_SOURCE_'+c.domain);
 return[c.domain,src] as const;
}));
const reps=Number(process.env.AQUA_G3_PREATOM_REPETITIONS??'2');
if(!Number.isInteger(reps)||reps<1||reps>4)
 throw Error('PREATOM_REPETITIONS_OUT_OF_BOUNDS');
const timeoutMs=Number(process.env.AQUA_G3_PREATOM_TIMEOUT_MS??'18000');
if(!Number.isFinite(timeoutMs)||timeoutMs<5000||timeoutMs>20000)
 throw Error('PREATOM_TIMEOUT_OUT_OF_BOUNDS');
const config=getAquaModelScopeConfig();
const arm=process.env.AQUA_G3_PREATOM_REVIEW_ARM??'minimal';
if(!['minimal','nested'].includes(arm))throw Error('PREATOM_REVIEW_ARM_INVALID');
// A single source-level target verdict, plus exactly two independent atomic
// source claims. No duplicated model-authored status/relation/scope fields.
// All publisher quote/identity/axis checks remain mandatory in the evaluator.
const minimalSystem='AQUA_G3_ATOMIC AQUA_G3_REVIEW_USER_FOCUS_VERBATIM。你是独立的跨语言水族科学事实审核器。一次请求中审核两条独立原子claim，严格依据它们分别绑定的publisher originalEnglish，不能根据用户描述来补英文证据。'
 +'任务一：对每条claim仅输出源事实支持判断，四轴subject/condition/relation/conclusion四个布尔值，以及sourceSupported布尔值、sourceKind(cause|observation|condition|none)、原文连续逐字引用originalQuote及reason。一般有条件事实只审核英文事实，不要求用户个体已满足条件；额外中文推断结果若原文没讲必须拒绝。'
 +'任务二：对同一篇英文原文仅一次判断是否支持USER问题所问的具体结果类型或可能迹象，不推断个体已确诊；同领域功能不能自动等于另一种效果。输出sourceEffect.sourceSupportsQuestionEffectType布尔值、原文逐字连续originalEffectQuote(不支持时空字符串)和reason。'
 +'严格JSON对象：{"sourceClaims":[{"claimId":"原ID","passageId":"源ID","sourceSupported":true,"sourceKind":"cause","axes":{"subject":true,"condition":true,"relation":true,"conclusion":true},"originalQuote":"英文原文连续子串至少12字符","reason":"原因"}],"sourceEffect":{"sourceSupportsQuestionEffectType":false,"originalEffectQuote":"","reason":"原因"}}。sourceClaims必须覆盖输入所有claim ID各一次，所有字段不可缺失，不加其他字段。不要把任何未核实推断写入原文引用。';
const systemTemplate=arm==='minimal'?minimalSystem:aquaG3SeparatedReviewerCandidateSystem;
console.log(JSON.stringify({kind:'AQUA_G3_PREATOM_CROSS_DOMAIN_META',
 model:config.model,arm,promptTemplateSha:hash(systemTemplate),repetitions:reps,
 domainCases:cases.map(c=>({domain:c.domain,questionSha:hash(c.question),
  publisherTextSha:hash(existing.get(c.domain)!.text),
  sourceId:existing.get(c.domain)!.id,
  positiveTextSha:hash(c.positive.text),negativeTextSha:hash(c.negative.text),
  targetSupported:c.targetSupported})),
 noWriter:true,noRanker:true,noSecondReviewer:true,noFallback:true,
 callsPlanned:reps*cases.length,timeoutMs}));
type Row={domain:Scope;repeat:number;ms:number;error:string|null;
 sourceFalseRejects:number|null;sourceFalseAdmits:number|null;
 targetFalseAdmits:number|null;targetFalseRejects:number|null;
 sourceChecked:number;targetChecked:number;
 decisions:readonly {id:string;status:string;verifiedRelation:string;
  sourcePass:boolean;targetPass:boolean;goldSource:boolean;goldTarget:boolean;
  axes:unknown;reviewerReason:string;sourceReason:string;targetReason:string;
  quoteBound:boolean}[];metrics:AquaModelScopeMetrics|null};
const rows:Row[]=[];
for(let repeat=1;repeat<=reps;repeat++){
 for(let index=0;index<cases.length;index++){
  const c=cases[(index+repeat-1)%cases.length];
  // Reuse the existing production format guard: quote the exact USER
  // question verbatim. This supplies NO expected scientific verdict.
  const sys=arm==='minimal'?minimalSystem
   :systemTemplate+buildAquaG3BoundedReviewerFormatContract(c.question);
  const p=existing.get(c.domain)!;
  const claims=[
   {id:c.domain+'-source',passageId:p.id,text:c.positive.text,kind:c.positive.kind},
   {id:c.domain+'-unsupported',passageId:p.id,text:c.negative.text,kind:c.negative.kind}
  ];
  const user=JSON.stringify({reviewTarget:'independent_four_axis_entailment_and_target_effect',
   question:c.question,historyUser:[],claims,
   passages:[{id:p.id,originalEnglish:p.text}]});
  const started=Date.now();
  let m:AquaModelScopeMetrics|null=null;
  let row:Row={domain:c.domain,repeat,ms:0,error:null,
   sourceFalseRejects:null,sourceFalseAdmits:null,
   targetFalseAdmits:null,targetFalseRejects:null,
   sourceChecked:0,targetChecked:0,decisions:[],metrics:null};
  try{
   // Optional read-only diagnostic on the same HTTP response. No new
   // model call and no credential/body logging.
   const visibleFetcher:typeof fetch=async (url,init)=>{
    // Experiment-only transport: the existing ModelScope document path
    // already uses json_object. Request the SAME server JSON constraint
    // for the smaller ATOMIC schema without changing the shared provider.
    const payload=arm==='minimal'&&typeof init?.body==='string'
     ?JSON.parse(init.body) as Record<string,unknown>:null;
    const response=await fetch(url,payload
     ?{...init,body:JSON.stringify({...payload,
       response_format:{type:'json_object'}})}:init);
    if(process.env.AQUA_G3_PREATOM_LOG_SCHEMA==='1'){
     const raw=await response.clone().json().catch(()=>null);
     const body=(raw as {choices?:{message?:{content?:string}}[]}|null)
      ?.choices?.[0]?.message?.content;
     try{
      const verdict=JSON.parse(body??'{}');
      const normalized=Array.isArray(verdict.decisions)?verdict.decisions:[];
      console.log(JSON.stringify({kind:'AQUA_G3_PREATOM_SCHEMA_DIAGNOSTIC',
       domain:c.domain,repeat,
       fields:normalized.map((d:Record<string,any>)=>({
        id:d.id,keys:Object.keys(d),reasonType:typeof d.reason,
        userQuote:d.taskEffectProof?.questionFocusQuote,
        userQuoteVerbatim:typeof d.taskEffectProof?.questionFocusQuote==='string'
         &&c.question.includes(d.taskEffectProof.questionFocusQuote),
        sourceAuditType:typeof d.sourceAudit,targetAuditType:typeof d.targetAudit}))}));
     }catch{/* invalid JSON is reported by the real provider */}
    }
    return response;
   };
   const raw=await callAquaModelScope(
    [{role:'system',content:sys},{role:'user',content:user}],
    AbortSignal.timeout(timeoutMs),{onMetrics:x=>{m=x;},fetcher:visibleFetcher});
   const value=JSON.parse(raw);
   if(arm==='nested')verifyAquaModelScopeDocumentEnvelope(value,sys,user);
   const ds=(arm==='minimal'?value.sourceClaims:value.decisions) as unknown[];
   if(!Array.isArray(ds)||ds.length!==2)
    throw Error('PREATOM_REVIEWER_INCOMPLETE_BATCH');
   const effect=value.sourceEffect;
   if(arm==='minimal'&&(!effect||typeof effect.sourceSupportsQuestionEffectType!=='boolean'
    ||typeof effect.originalEffectQuote!=='string'
    ||typeof effect.reason!=='string'
    ||(effect.sourceSupportsQuestionEffectType
     &&(effect.originalEffectQuote.length<8
      ||!p.text.includes(effect.originalEffectQuote)))))
    throw Error('PREATOM_SOURCE_EFFECT_PROOF_INVALID');
   const decisions:Row['decisions'][number][]=[];
   for(const claim of claims){
    const key=arm==='minimal'?'claimId':'id';
    const d=ds.find(x=>!!x&&typeof x==='object'
     &&(x as Record<string,unknown>)[key]===claim.id) as Record<string,any>|undefined;
    if(!d||d.passageId!==p.id)
     throw Error('PREATOM_REVIEWER_MISSING_OR_FORGED_'+claim.id);
    const s=arm==='minimal'?d:d.sourceAudit;
    const t=arm==='minimal'?effect:d.targetAudit;
    const axes=arm==='minimal'?d.axes:d.supportAxes;
    if(!s||!t||typeof (arm==='minimal'?d.sourceSupported:s.supported)!=='boolean'
     ||typeof (arm==='minimal'?t.sourceSupportsQuestionEffectType:t.sourceSupportsExactEffect)!=='boolean'
     ||!['subject','condition','relation','conclusion'].every(k=>
      typeof (arm==='minimal'?axes[k]:s[k])==='boolean'
      &&(arm==='minimal'||typeof axes[k]==='boolean'))
     ||typeof (arm==='minimal'?d.reason:s.reason)!=='string')
     throw Error('PREATOM_SOURCE_TARGET_UNAUDITABLE');
    const originalQuote=arm==='minimal'?d.originalQuote:d.originalSpan;
    const quoteBound=typeof originalQuote==='string'
     &&originalQuote.length>=12&&p.text.includes(originalQuote)
     &&(arm==='minimal'||!d.taskEffectProof?.originalEffectQuote
      ||p.text.includes(d.taskEffectProof.originalEffectQuote));
    const sourcePass=quoteBound
     &&(arm==='minimal'?d.sourceSupported===true:s.supported===true)
     &&(arm==='minimal'||d.status==='supported')
     &&['subject','condition','relation','conclusion'].every(k=>
      (arm==='minimal'?axes[k]===true:s[k]===true&&axes[k]===true))
     &&(arm==='minimal'?['cause','condition','observation'].includes(d.sourceKind)
      :['cause','condition','observation'].includes(d.verifiedRelation));
    const targetPass=arm==='minimal'
     ?t.sourceSupportsQuestionEffectType===true:t.sourceSupportsExactEffect===true;
    const goldSource=claim.id.endsWith('-source');
    const goldTarget=c.targetSupported;
    decisions.push({id:claim.id,status:String(arm==='minimal'?d.sourceSupported:d.status),
     verifiedRelation:String(arm==='minimal'?d.sourceKind:d.verifiedRelation),
     sourcePass,targetPass,goldSource,goldTarget,
     axes,reviewerReason:String(d.reason??'').slice(0,200),
     sourceReason:String(s.reason??'').slice(0,240),
     targetReason:String(t.reason??'').slice(0,240),quoteBound});
   }
   row={...row,
    sourceFalseRejects:decisions.filter(x=>x.goldSource&&!x.sourcePass).length,
    sourceFalseAdmits:decisions.filter(x=>!x.goldSource&&x.sourcePass).length,
    // Minimal arm issues ONE source-level effect decision per call; it
    // must not be counted twice merely because two source claims reuse it.
    targetFalseAdmits:arm==='minimal'
     ?Number(!c.targetSupported&&decisions[0].targetPass)
     :decisions.filter(x=>!x.goldTarget&&x.targetPass).length,
    targetFalseRejects:arm==='minimal'
     ?Number(c.targetSupported&&!decisions[0].targetPass)
     :decisions.filter(x=>x.goldTarget&&!x.targetPass).length,
    sourceChecked:decisions.length,
    targetChecked:arm==='minimal'?1:decisions.length,decisions};
  }catch(e){row.error=(e instanceof Error?e.message:String(e)).slice(0,150);}
  finally{
   row.ms=Date.now()-started;row.metrics=m;
   rows.push(row);console.log(JSON.stringify({kind:'AQUA_G3_PREATOM_CROSS_DOMAIN_ROW',...row}));
  }
 }
}
const completed=rows.filter(x=>!x.error);
const sum=(key:'sourceFalseRejects'|'sourceFalseAdmits'|'targetFalseAdmits'|'targetFalseRejects')=>
 completed.reduce((n,r)=>n+(r[key]??0),0);
const summary={kind:'AQUA_G3_PREATOM_CROSS_DOMAIN_SUMMARY',
 model:config.model,arm,repetitions:reps,attempts:rows.length,
 successes:completed.length,errors:rows.length-completed.length,
 sourceTrueN:completed.length,sourceFalseN:completed.length,
 sourceFalseRejects:sum('sourceFalseRejects'),
 sourceFalseAdmits:sum('sourceFalseAdmits'),
 targetPositiveN:completed.filter(r=>cases.find(c=>c.domain===r.domain)!.targetSupported)
  .reduce((n,r)=>n+r.targetChecked,0),
 targetNegativeN:completed.filter(r=>!cases.find(c=>c.domain===r.domain)!.targetSupported)
  .reduce((n,r)=>n+r.targetChecked,0),
 targetFalseAdmits:sum('targetFalseAdmits'),
 targetFalseRejects:sum('targetFalseRejects'),
 totalMs:rows.reduce((n,r)=>n+r.ms,0),
 meanCallMs:Math.round(rows.reduce((n,r)=>n+r.ms,0)/rows.length),
 pass:completed.length===rows.length&&sum('sourceFalseRejects')===0
  &&sum('sourceFalseAdmits')===0&&sum('targetFalseAdmits')===0
  &&sum('targetFalseRejects')===0,
 noWriter:true,noRanker:true,noSecondReviewer:true,noFallback:true};
console.log(JSON.stringify(summary));
if(!summary.pass)process.exitCode=2;
