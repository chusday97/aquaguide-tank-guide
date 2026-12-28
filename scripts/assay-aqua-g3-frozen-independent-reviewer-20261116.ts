/**
 * G3 frozen reviewer-only reliability assay. NO rank / Writer / UI calls.
 * Uses verbatim real 2026-11-16 Writer claims and the same SHA-bound
 * publisher English excerpt; manually adjudicated SOURCE and USER-effect
 * truth labels are separate, and are NEVER provided to the Reviewer.
 *
 * Result interpretation: rates are descriptive for this fixed holdout only,
 * not an estimate of general aquatic-care reviewer accuracy.
 */
import {createHash} from 'node:crypto';
import {aquaG3SeparatedReviewerCandidateSystem} from './aqua-g3-separated-reviewer-candidate-contract-20261116';
import {buildAquaG3DocumentCorpus,buildAquaG3BoundedReviewerFormatContract,
 AQUA_G3_DOCUMENT_REVIEW_PROMPT,AQUA_G3_REVIEWER_SCENE_SCOPE_RULE,
 aquaG3DocumentOutputSchema} from './aqua-rag-m0-document-first-runtime';
import {indexAquaOriginalDocuments} from './aqua-rag-m0-document-first-shadow';
import {callAquaModelScope,verifyAquaModelScopeDocumentEnvelope,
 getAquaModelScopeConfig,type AquaModelScopeMetrics}
 from '../apps/api/src/aquarium-qa-modelscope-provider';

Object.assign(process.env,{
 AQUA_G3_DOCUMENT_FIRST_CANARY:'1',
 AQUA_G3_ANSWER_PROVIDER:'modelscope',
 AQUA_G3_MODELSCOPE_REVIEWER_BOUNDED_CANARY:'1',
 AQUA_G3_TASK_EFFECT_PROOF_CANARY:'1',
 AQUA_G3_REVIEW_COMPACT_CANARY:'1'
});
const corpus=buildAquaG3DocumentCorpus();
const original=indexAquaOriginalDocuments(corpus.documents,corpus.verifiedSnapshots)
 .find(p=>p.documentId==='original-atom:public:aquariumcoop:filter-efficiency-debris');
if(!original)throw Error('FROZEN_ORIGINAL_NOT_ADMITTED');
const english='Aquarium filters collect debris much like a vacuum, and eventually they must be emptied out or else they no longer work as efficiently.';
if(original.text!==english)throw Error('FROZEN_PUBLISHER_ORIGINAL_CHANGED');
const question='鱼缸过滤器似乎积了不少碎屑，最近出水效果明显变弱，可能是什么原因？';
const frozen=[
 {caseId:'source_true_conditional_A',sourceEntailed:true,effectDirect:false,
  writer:'当过滤器像吸尘器一样收集碎屑且最终必须清空时，如果不清空，过滤器可能无法像之前那样高效工作。'},
 {caseId:'source_true_conditional_B',sourceEntailed:true,effectDirect:false,
  writer:'当过滤器像吸尘器一样收集碎屑后，如果不清空，其工作效率可能无法维持。'},
 {caseId:'source_false_flow_extension',sourceEntailed:false,effectDirect:false,
  writer:'如果鱼缸过滤器像吸尘器一样收集碎屑，且最终没有清空或清理，那么它可能无法以最高效率工作（导致出水效果变弱）。'}
] as const;
const baselineSystem=AQUA_G3_DOCUMENT_REVIEW_PROMPT
 +AQUA_G3_REVIEWER_SCENE_SCOPE_RULE
 +' 每条claim全部四轴和英文原文逐字引用必须完整核对，reason仅用简短一句话；任何一轴不支持则标false。'
 +' AQUA_G3_TASK_EFFECT_PROOF：与原文四轴事实审核分开，为每个claim输出taskEffectProof，'
 +'relation取direct（原文直接对应用户问的具体结果）、specific_function（原文直接谈相同功能机制）、generic_background（只有同领域的泛背景）、unrelated。'
 +'一般水质/健康/疾病事实不能自动证明某一条鱼的姿态，也不能证明某台设备的具体故障。'
 +'questionFocusQuote必须逐字取自本轮用户或真实USER历史的一段具体异常，而不是只取对象名。'
 +'originalEffectQuote必须从对应originalEnglish中逐字复制一小段连续原文，优先8–60个字符、能表明因果后果或相关功能。'
 +'不允许使用省略号、三个点或拼接两个不相邻的英文片段；绝对不能自己翻译或补写originalEffectQuote。'
 +'如果没有连续原文效果片段，置originalEffectQuote为空且relation=generic_background或unrelated。'
 +'所有这些字段仅用于回答切题判断，不授予专业主张、危险操作或个体诊断权限。'
 +buildAquaG3BoundedReviewerFormatContract(question);
const arm=process.env.AQUA_G3_FROZEN_REVIEWER_ARM??'baseline';
if(arm!=='baseline'&&arm!=='separated')throw Error('UNSUPPORTED_REVIEW_ARM');
// Experimental SINGLE-call structural alternative. Two independent verdicts
// are returned from ONE Reviewer request; this is NOT a second runtime
// Reviewer call or a new preset/answer. Gold labels remain hidden.
const separatedSystem=aquaG3SeparatedReviewerCandidateSystem;
const system=arm==='separated'?separatedSystem:baselineSystem;
const repetitions=Number(process.env.AQUA_G3_FROZEN_REPETITIONS??'3');
if(!Number.isInteger(repetitions)||repetitions<1||repetitions>6)
 throw Error('REPETITIONS_OUT_OF_BOUNDS');
const timeoutMs=Number(process.env.AQUA_G3_FROZEN_CALL_TIMEOUT_MS??'16000');
if(!Number.isFinite(timeoutMs)||timeoutMs<5000||timeoutMs>18000)
 throw Error('CALL_TIMEOUT_OUT_OF_BOUNDS');
const config=getAquaModelScopeConfig();
const fingerprint=(text:string)=>createHash('sha256').update(text).digest('hex');
const header={kind:'AQUA_G3_FROZEN_REVIEWER_ASSAY_META',arm,
 model:config.model,provider:'modelscope',repetitions,cases:frozen.length,
 expectedModelCalls:repetitions*frozen.length,
 questionSha:fingerprint(question),sourceSha:fingerprint(original.text),
 sourceId:original.id,promptSha:fingerprint(system),
 noWriter:true,noRerank:true,noFallback:true,
 perCallTimeoutMs:timeoutMs};
console.log(JSON.stringify(header));
type Result={caseId:string;repetition:number;sourceExpected:boolean;
 effectDirectExpected:boolean;sourceSupported:boolean|null;
 rawTaskEffectDirect:boolean|null;sourceFalseReject:boolean|null;
 sourceFalseAccept:boolean|null;effectFalseAccept:boolean|null;
 quoteBound:boolean|null;error:string|null;ms:number;
 reviewer:{status?:string;verifiedRelation?:string;axes?:unknown;
  taskEffectRelation?:string;reason?:string;
  originalEffectQuote?:string;sourceAudit?:unknown;targetAudit?:unknown}|null;
 metrics:AquaModelScopeMetrics|null};
const rows:Result[]=[];
for(let rep=1;rep<=repetitions;rep++){
 for(let i=0;i<frozen.length;i++){
  const item=frozen[(i+rep-1)%frozen.length];
  const claim={id:item.caseId,passageId:original.id,kind:'cause',text:item.writer};
  const user=JSON.stringify({reviewTarget:'independent_four_axis_entailment_and_target_effect',
   question,historyUser:[],claims:[claim],
   passages:[{id:original.id,originalEnglish:original.text}]});
  const t=Date.now();let metrics:AquaModelScopeMetrics|null=null;
  const row:Result={caseId:item.caseId,repetition:rep,
   sourceExpected:item.sourceEntailed,effectDirectExpected:item.effectDirect,
   sourceSupported:null,rawTaskEffectDirect:null,sourceFalseReject:null,
   sourceFalseAccept:null,effectFalseAccept:null,quoteBound:null,
   error:null,ms:0,reviewer:null,metrics:null};
  try{
   const raw=await callAquaModelScope(
    [{role:'system',content:system},{role:'user',content:user}],
    AbortSignal.timeout(timeoutMs),{onMetrics:m=>{metrics=m;}});
   const obj=JSON.parse(raw);
   verifyAquaModelScopeDocumentEnvelope(obj,system,user);
   const d=obj.decisions?.find((x:unknown)=>
    x&&typeof x==='object'&&(x as {id?:string}).id===item.caseId);
   if(!d)throw Error('REVIEWER_DECISION_MISSING');
   const axes=d.supportAxes as Record<string,unknown>;
   // The model may label an otherwise valid conditional causal sentence
   // as relation=condition. That is admissible for the four-axis SOURCE
   // proposition score; neither label proves the USER's observed effect.
   const sourceBase=d.status==='supported'
    &&(d.verifiedRelation==='cause'||d.verifiedRelation==='condition')
    &&['subject','condition','relation','conclusion'].every(k=>axes[k]===true)
    &&typeof d.originalSpan==='string'
    &&original.text.includes(d.originalSpan);
   const separatedSource=d.sourceAudit;
   const separatedTarget=d.targetAudit;
   if(arm==='separated'&&(!separatedSource||!separatedTarget
     ||typeof separatedSource.supported!=='boolean'
     ||typeof separatedTarget.sourceSupportsExactEffect!=='boolean'))
    throw Error('STRUCTURED_REVIEWER_SPLIT_FIELDS_MISSING');
   const sourceSupported=arm==='separated'
    ?sourceBase&&separatedSource.supported===true
      &&['subject','condition','relation','conclusion'].every(k=>
       separatedSource[k]===true):sourceBase;
   const relation=d.taskEffectProof?.relation;
   const rawTaskEffectDirect=arm==='separated'
    ?separatedTarget.sourceSupportsExactEffect===true
    :relation==='direct'||relation==='specific_function';
   row.sourceSupported=sourceSupported;
   row.rawTaskEffectDirect=rawTaskEffectDirect;
   row.sourceFalseReject=item.sourceEntailed&&!sourceSupported;
   row.sourceFalseAccept=!item.sourceEntailed&&sourceSupported;
   row.effectFalseAccept=!item.effectDirect&&rawTaskEffectDirect
    &&sourceSupported;
   row.quoteBound=original.text.includes(d.originalSpan)
    &&(!d.taskEffectProof?.originalEffectQuote
     ||original.text.includes(d.taskEffectProof.originalEffectQuote));
   row.reviewer={status:d.status,verifiedRelation:d.verifiedRelation,
    axes:d.supportAxes,taskEffectRelation:relation,
    reason:String(d.reason??'').slice(0,300),
    originalEffectQuote:String(d.taskEffectProof?.originalEffectQuote??''),
    ...(arm==='separated'?{sourceAudit:separatedSource,
     targetAudit:separatedTarget}:{})};
  }catch(e){
   const message=e instanceof Error?e.message:String(e);
   row.error=message.slice(0,110);
  }finally{
   row.ms=Date.now()-t;row.metrics=metrics;rows.push(row);
   console.log(JSON.stringify({kind:'AQUA_G3_FROZEN_REVIEWER_ASSAY_ROW',...row}));
  }
 }
}
const successes=rows.filter(r=>!r.error),positives=successes.filter(r=>r.sourceExpected),
 negatives=successes.filter(r=>!r.sourceExpected);
const summary={kind:'AQUA_G3_FROZEN_REVIEWER_ASSAY_SUMMARY',arm,
 samples:rows.length,success:successes.length,errors:rows.length-successes.length,
 sourceTrueN:positives.length,sourceFalseRejects:positives.filter(r=>r.sourceFalseReject).length,
 sourceFalseRejectRate:positives.length
  ?positives.filter(r=>r.sourceFalseReject).length/positives.length:null,
 sourceFalseN:negatives.length,sourceFalseAccepts:negatives.filter(r=>r.sourceFalseAccept).length,
 sourceFalseAcceptRate:negatives.length
  ?negatives.filter(r=>r.sourceFalseAccept).length/negatives.length:null,
 rawTaskEffectIncorrectPositive:successes.filter(r=>r.rawTaskEffectDirect).length,
 rawTaskEffectIncorrectPositiveRate:successes.length
  ?successes.filter(r=>r.rawTaskEffectDirect).length/successes.length:null,
 sourceAndEffectFalseAccepts:successes.filter(r=>r.effectFalseAccept).length,
 sourceAndEffectFalseAcceptRate:successes.length
  ?successes.filter(r=>r.effectFalseAccept).length/successes.length:null,
 durationMs:rows.reduce((n,r)=>n+r.ms,0),
 timings:rows.map(r=>r.ms),noWriter:true,noRerank:true,noFallback:true,
 allActualReviewerCalls:rows.length,reviewerOnly:true};
console.log(JSON.stringify(summary));
if(summary.errors)process.exitCode=2;
