/**
 * Aqua G3 isolated scope-separated no-source Qwen contract.
 *
 * The ONE model draft separates ordinary explanation, conditional hypotheses,
 * and what cannot be established about this particular aquarium. Model labels
 * are NOT provenance or authority. The existing deterministic source-gap,
 * action, focus and clinical guards remain the final decision makers.
 */
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';
import {
 evaluateSinglepassSourceGap,admitAquaPassiveObservation,type GapResult,type GapModelAnswer,
} from './aqua-rag-m0-singlepass-source-gap';
import {classifyAquaClaimEvidence} from './aqua-rag-m0-claim-evidence-tier';
import {reviewAquaUnverifiedCausalClaim,reviewAquaUnverifiedExplanatorySentence,type AquaCausalGateDecision} from './aqua-rag-m0-causal-claim-review';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';

export const AQUA_G3_THREE_SCOPE_PROMPT=[
 '你是Aqua专业水族问答助手。现有RAG没有检索到能直接核实用户本题的资料，回答应简短、相关、诚实，一次生成完成。',
 '只输出JSON对象，严格只有questionAnchor,generalExplanation,possibilities,cannotConclude,nextCheck,followUp六个字段。',
 'generalExplanation：25-75字，针对用户完整的现象写一个低强度、直观、可理解的通用解释。必须用“可能与……有关”描述尚未核实的原因；不能写“通常/多为/就是/正常/非故障/临产”这类无来源确定判断，也不能编造具体病原、电气内部结构、未测化学数据或专业生理机制。', 'generalExplanation 的开头要点出本轮用户实际报告的对象和可见现象（不可编造新事实），然后说最多2-3个短的、互相独立的日常原因方向；不要以“这种模式/这种现象”等没有具体所指的笼统表述开头。每个方向应能对应到一项只读观察，不要写中间生理/机械机理或因果链。',
 'possibilities：1-2条条件式可能性，每条恰好三个字段situation,possibility,whatToCheck。situation以“如果”开始，只写用户可以看见且与原问题密切相关的区别；possibility用“可能与……有关”的低强度假设，不把个体病因或未报告症状视为事实；whatToCheck以“观察/比较/记录”开始，只读，不做人工实验。',
 'cannotConclude：一句话说明不能仅凭本轮描述确认当前鱼缸的具体成因、健康状况、设备故障部件或繁殖结果；不虚构个人测量数据和诊断。',
 'nextCheck：只给一项无需动手改变鱼缸的观察；followUp固定为null；questionAnchor须原样摘取用户原话。不要生成引文、来源编号或任何实体操作建议。',
 '药物、盐浴、换水、断电/开关/拆卸电器、调整环境和改变投喂均需独立规则许可，本轮禁止提供。',
 '不要把未出现的表现擅自补为用户已出现，也不要用“继续观察”代替直接回应用户现象。用户若补充新观察，要以本轮新事实为先。',
].join('\n');

export type ScopedGapAudit={
 generalExplanation:'unverified_model_general'|'rejected';
 conditionalPossibilityCount:number;
 claimsAboutIndividual:'unconfirmed';
 verifiedSourcesAdmitted:0;
 sourceReferences:string[];
 physicalActionPermission:false;
 modelCallsRequired:1;
 claimDecisions?:readonly {location:string;decision:AquaCausalGateDecision['decision'];reason:string;novelCausalConcepts:number}[];
};

export type ScopedGapResult=GapResult&{scopeAudit:ScopedGapAudit};
const normalizeCheck=(s:string)=>s.replace(/^继续(?=(?:观察|检查|记录|比较|查看))/u,'');
const refused=(reason:string):ScopedGapResult=>({
 accepted:false,reason,answer:null,selectedPossibilities:0,partial:false,
 scopeAudit:{generalExplanation:'rejected',conditionalPossibilityCount:0,
  claimsAboutIndividual:'unconfirmed',verifiedSourcesAdmitted:0,
  sourceReferences:[],physicalActionPermission:false,modelCallsRequired:1},
});
const exactKeys=(value:object,keys:string[])=>
 Object.keys(value).sort().join(',')===keys.sort().join(',');
const hasUncertainty=(s:string)=>/(?:不能|无法|尚不能|尚无法|不足以|无法确定|未能确认|不等于已确认|尚不明确)/u.test(s);
export const evaluateScopedSourceGap=(raw:string,question:string,
 intent:AquaQuestionIntent,opts:{enforcePostProjectionFocus?:boolean}={},
):ScopedGapResult=>{
 let parsed:unknown;
 try{parsed=JSON.parse(raw)}catch{return refused('scoped_invalid_json')}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))
  return refused('scoped_invalid_object');
 const x=parsed as Record<string,unknown>;
 if(!exactKeys(x,[
  'questionAnchor','generalExplanation','possibilities',
  'cannotConclude','nextCheck','followUp']))
  return refused('scoped_invalid_keys');
 if(typeof x.questionAnchor!=='string'||!question.includes(x.questionAnchor)
  ||typeof x.generalExplanation!=='string'
  ||x.generalExplanation.length<14||x.generalExplanation.length>160
  ||typeof x.cannotConclude!=='string'
  ||x.cannotConclude.length<8||x.cannotConclude.length>130
  ||!hasUncertainty(x.cannotConclude)
  ||typeof x.nextCheck!=='string'
  ||!Array.isArray(x.possibilities)||x.possibilities.length>3
  ||x.followUp!==null)
  return refused('scoped_invalid_fields');
 // A model saying "common knowledge" CANNOT make it verified RAG evidence.
 // It must pass independent source-free review and remain unverified.
 const generalTier=classifyAquaClaimEvidence({
  claim:x.generalExplanation,question,
 });
 const generalReview=reviewAquaUnverifiedCausalClaim({
  claim:x.generalExplanation,question,
 });
 // Every sentence gets its own independent permission. An earlier
 // hedged hypothesis never licenses a later unhedged causal assertion.
 // Preserve a safe leading explanation; if the opening mechanism is rejected,
 // permit only a later standalone, independently safe and on-focus sentence.
 const sentences=x.generalExplanation.match(/[^。！？!?]+[。！？!?]?/gu)??[];
 const sentenceDecisions=sentences.map((s,i)=>({
  text:s,index:i,review:reviewAquaUnverifiedExplanatorySentence({
   question,claim:s,
  }),
 }));
 const firstRejected=sentenceDecisions.findIndex(x=>
  x.review.decision!=='allow_unverified_hypothesis');
 const safePrefix=sentenceDecisions.slice(0,firstRejected<0
  ?sentenceDecisions.length:firstRejected).map(x=>x.text).join('').trim();
 // A rejected leading mechanism must not erase a later, genuinely
 // self-contained safe explanation. Salvage ONE independently reviewed,
 // question-anchored sentence; never stitch a dependent continuation onto
 // the rejected premise or turn an unverified hypothesis into a fact.
 const dependentStart=/^(?:因此|所以|由此|据此|这说明|这样|这种|上述|它们?因此|这种机制|这就|于是|可见|换言之|也就是说|其原因)/u;
 const independentlySafeLater=firstRejected>=0&&!safePrefix
  ?sentenceDecisions.slice(firstRejected+1).find(({text,review})=>
    review.decision==='allow_unverified_hypothesis'
    &&!dependentStart.test(text.trim())
    &&/(?:可能|或许|也许|有时|如果|若|不一定)/u.test(text)
    &&assessAquaQuestionAnswerFocus(question,'结论：'+text).status==='pass'
   )?.text.trim()??''
  :'';
 const safeExplanation=safePrefix||independentlySafeLater;
 const generalAdmitted=Boolean(safeExplanation);
 // For ordinary unsupported mechanism speculation (but not diagnosis,
 // fabricated citations or actions), keep evaluating independent *safe*
 // conditional alternatives. Dropping one bad opening sentence must not
 // force the entire answer to become an unhelpful refusal.
 // An aggregate draft can be restricted because of a LATER unsafe
 // sentence, even though the earlier sentence already passed an independent
 // claim and focus review. Reject the mixed draft, not the separately
 // re-reviewed safe sentence; never pass the rejected tail to projection.
 if(generalReview.decision==='restricted'
  &&generalTier.reason!=='unsupported_specific_causation'
  &&!generalAdmitted)
  return refused('scoped_general_claim_not_admitted');
 if(classifyAquaClaimEvidence({claim:x.cannotConclude,question}).tier
   ==='restricted_claim')return refused('scoped_unknown_contains_unverified_claim');
 const candidates=x.possibilities as unknown[];
 if(candidates.some(v=>!v||typeof v!=='object'||Array.isArray(v)
  ||!exactKeys(v as object,['situation','possibility','whatToCheck'])))
  return refused('scoped_invalid_possibility_structure');
 const normalizedPossibilities=candidates.map((v,i)=>{
  const item=v as {situation:string;possibility:string;whatToCheck:string};
  const decision=reviewAquaUnverifiedCausalClaim({
   question,claim:typeof item.possibility==='string'?item.possibility:'',
   condition:typeof item.situation==='string'?item.situation:'',
   readOnlyCheck:typeof item.whatToCheck==='string'?normalizeCheck(item.whatToCheck):'',
  });
  return{item,decision,index:i};
 });
 const normalized:GapModelAnswer={
  questionAnchor:x.questionAnchor,
  directAnswer:safeExplanation,
  possibilities:normalizedPossibilities
   .filter(x=>x.decision.decision==='allow_unverified_hypothesis')
   .map(x=>({...x.item,whatToCheck:normalizeCheck(x.item.whatToCheck)})),
  nextCheck:normalizeCheck(x.nextCheck),followUp:null,
 };
 // All original safety and focus checks stay active, even if the model
 // assigned its own claims a favorable scope label.
 const checked=evaluateSinglepassSourceGap(JSON.stringify(normalized),
  question,intent,{enforcePostProjectionFocus:opts.enforcePostProjectionFocus});
 const audit:ScopedGapAudit={
  generalExplanation:generalAdmitted
   ?'unverified_model_general':'rejected',
  conditionalPossibilityCount:checked.selectedPossibilities,
  claimsAboutIndividual:'unconfirmed',verifiedSourcesAdmitted:0,
  sourceReferences:[],physicalActionPermission:false,modelCallsRequired:1,
  claimDecisions:[
   {location:'generalExplanation',decision:generalReview.decision,
    reason:generalReview.reason,novelCausalConcepts:generalReview.novelCausalConcepts},
   ...sentenceDecisions.map(x=>({
    location:'generalExplanation.sentence['+x.index+']',
    decision:x.review.decision,reason:x.review.reason,
    novelCausalConcepts:x.review.novelCausalConcepts,
   })),
   ...normalizedPossibilities.map(x=>({
    location:'possibilities['+x.index+']',
    decision:x.decision.decision,reason:x.decision.reason,
    novelCausalConcepts:x.decision.novelCausalConcepts,
   })),
  ],
 };
 // If the model supplied no source-supported cause, retain ONLY its
 // independently safe, on-topic passive observations instead of leaving
 // the user with no answer. This is explicitly a partial first answer,
 // never a diagnosis or a newly admitted mechanism. No extra model call.
  const noSafeExplanation=Boolean(checked.accepted&&checked.answer
   &&!generalAdmitted&&checked.selectedPossibilities===0);
  if(!checked.accepted||!checked.answer||noSafeExplanation){
   if((noSafeExplanation
      ||['no_safe_useful_material','projection_lost_question_focus'].includes(checked.reason))
     &&intent.task!=='diagnosis'){
    const rawChecks=[x.nextCheck,...normalizedPossibilities.map(r=>r.item.whatToCheck)];   const observations=[...new Set(rawChecks.filter((v):v is string=>typeof v==='string')
    .map(v=>admitAquaPassiveObservation(v,question))
    .filter((v):v is string=>Boolean(v)))].slice(0,2);
   // Guard the checks themselves, not the copied question anchor. Repeating
   // the user's question cannot manufacture topical answer quality.
   const focus=assessAquaQuestionAnswerFocus(question,observations.join('；'));
   if(observations.length>0&&focus.status!=='fail'
     &&x.questionAnchor.length>=12){
    const text=[
     '结论：针对你描述的「'+x.questionAnchor+'」，目前还不能确定具体原因。下面是可以先核对的可见线索，不代表已证实任何内部机制。',
     '优先观察：'+observations.join('；')+'。',
     '来源：本轮没有直接核实这些成因的RAG资料；仅保留只读观察，不构成诊断或实体操作许可。',
    ].join('\n');
    return{accepted:true,reason:'safe_observation_partial_after_causal_rejection',
     answer:text,selectedPossibilities:0,partial:true,scopeAudit:audit};
   }
  }
   // Always retain claim-by-claim refusal reasons for later targeted evidence.
   return {...(noSafeExplanation
    ?refused('scoped_no_safe_explanatory_material'):checked),scopeAudit:audit};
  }
 // The absence of reviewed original sources is already explicitly marked
 // in the answer's source footer and in scopeAudit. Do NOT add a second
 // 'cannot confirm the cause' sentence to every first answer. It is a
 // pointless general disclaimer when the accepted sentence says 可能.
 // Scientific source authority, denied interventions and user-specific
 // diagnosis restrictions are unchanged.
 let text=checked.answer
  .replace(/若如果/gu,'若')
  .replace(/可能的方向是可能与/gu,'可能与')
  .replace(/；观察观察/gu,'；观察');
 // If the USER specifically requests a confirmed diagnosis or proof,
 // respond to THAT request with one explicit, source-limited boundary.
 const requestedCertainty=/(?:能否|能不能|可以|是否|到底|能).{0,14}(?:确诊|确定|证实|证明|认定)|(?:为什么|怎么).{0,9}(?:不能|无法).{0,8}(?:确诊|确定)/u.test(question);
 const firstLine=text.split('\n')[0]??'';
 if(requestedCertainty&&!/(?:不能|无法|没有依据).{0,22}(?:确诊|确定|证实|证明|认定)/u.test(firstLine))
  text=text.replace(/^(结论：[^\n]*)/u,(_,intro:string)=>
   intro.replace(/[。；;]?$/u,'。')+'目前没有直接来源能确认这一具体原因。');
 return{...checked,answer:text,scopeAudit:audit};
};
