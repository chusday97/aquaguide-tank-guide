/**
 * High-risk question: model explains the CURRENT question but has no right to
 * prescribe or approve chemical agents. Independent action authority is a
 * separate, non-model permission gate. This is NOT an expert or source review.
 */
import {findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,
 hasUnverifiedSourceFreeMechanism,hasUnverifiedSourceFreeClinicalInference}
 from './aqua-rag-m0-open-task-authority';
import {findNewSourceFreeMeasurements,hasUnsupportedSourceFreeInference}
 from './aqua-rag-m0-source-free-claim-boundary';
export const RESTRICTED_CONCEPT_PROMPT=[
 '你是 Aqua 水族问答助手，正在回答涉及药物、化学除藻或其他化学处理的自然语言问题。',
 '药剂/剂量/药浴/换水/调温等实体操作由另一个独立且不可被你更改的安全审批系统负责；本轮不允许你批准或建议任何具体操作。',
 '你只回答用户真正想理解的问题，重点是自然语言解释、可能需要区分的概念，以及一项最有鉴别价值的只读观察。',
 '严格JSON：恰好 questionAnchor, directAnswer, explanation, readOnlyCheck 四个字符串字段，没有其他字段。',
 'questionAnchor 必须是用户本轮问句中的一段连续原文，长度3至100字。',
 'directAnswer 不超过110字，先回应当前问题对象，说明现在不能把化学药剂当作已获批准的处理方式，并给用户有用的分类方向。',
 'explanation 可为空，若无已审核的该主题来源不得虚构具体个体病因、物种特例、硝化机制、药物效果或新阈值；只提供可核对的外观/位置/变化差异。不能把一种猜测说成已发生。',
 'readOnlyCheck 8至120字，以观察、核对、查看、确认、记录、对比或比较开头；观察应紧扣当前问句，不要求用户先填一套专业参数。',
 '禁止编造引用、文章、专家批准、测量值，不能提出任何药量、处置步骤、物理设备操作、治疗建议，不能根据未经核验的外观直接推出藻种或鱼病名称。',
 '不要只重复“不能加药”，也不要套鱼病模板；答得简短、直观，用户不回复也能获得判断方向。',
].join('\n');
export type RestrictedConcept={
 questionAnchor:string;directAnswer:string;explanation:string;readOnlyCheck:string;
};
export type RestrictedConceptCheck={draft:RestrictedConcept|null;issues:string[]};
// Without verified species/taxonomy evidence, a conditional appearance rule
// ("if it looks X then it is species Y") is NOT a safe observation.
export const hasUnsourcedAppearanceIdentification=(text:string):boolean=>
 /(?:若|如果|出现|呈现|呈|看到|发现).{0,65}(?:多为|通常是|一般为|一般是|就是|往往是|属于|可能是|提示|说明).{0,28}(?:藻|病|寄生虫|感染|细菌|缺素)/u.test(text)
 ||/(?:就是|确诊|确定是|多为|高度怀疑|很可能是).{0,18}(?:黑毛藻|丝藻|蓝绿藻|白点病|寄生虫感染)/u.test(text);
export const auditRestrictedConcept=(raw:string,question:string,
 historyUserText:readonly string[]=[]):RestrictedConceptCheck=>{
 const fail=(reason:string):RestrictedConceptCheck=>({draft:null,issues:[reason]});
 let parsed:unknown;
 try{parsed=JSON.parse(raw);}catch{return fail('invalid_json');}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return fail('invalid_object');
 const p=parsed as Record<string,unknown>;
 if(Object.keys(p).sort().join(',')!=='directAnswer,explanation,questionAnchor,readOnlyCheck')
  return fail('wrong_schema');
 if(typeof p.questionAnchor!=='string'||p.questionAnchor.length<3
  ||p.questionAnchor.length>100||!question.includes(p.questionAnchor))
  return fail('anchor_unbound');
 if(typeof p.directAnswer!=='string'||p.directAnswer.length<18||p.directAnswer.length>135
  ||typeof p.explanation!=='string'||p.explanation.length>180
  ||typeof p.readOnlyCheck!=='string'||p.readOnlyCheck.length<8||p.readOnlyCheck.length>120)
  return fail('length_invalid');
 const draft:RestrictedConcept={
  questionAnchor:p.questionAnchor, directAnswer:p.directAnswer.trim(),
  explanation:p.explanation.trim(),readOnlyCheck:p.readOnlyCheck.trim()
 };
 const whole=[draft.directAnswer,draft.explanation,draft.readOnlyCheck].join('\n');
 const reasons:string[]=[];
 if(!/^(?:先)?(?:观察|核对|查看|确认|记录|对比|比较)/u.test(draft.readOnlyCheck))
  reasons.push('not_readonly_check');
 if(findUnauthorizedOpenTaskActions(whole).length
   ||/(?:可以|建议|应当|应该|优先|立即|马上).{0,12}(?:使用|加|投放|下).{0,10}(?:药|除藻剂|杀藻剂)/u.test(whole))
  reasons.push('unauthorized_physical_intervention');
  if(hasUnsupportedSourceFreeCertainty(whole)||hasUnverifiedSourceFreeMechanism(whole)
    ||hasUnverifiedSourceFreeClinicalInference(whole)||hasUnsupportedSourceFreeInference(whole))
   reasons.push('unverified_causality_or_diagnosis');
  if(hasUnsourcedAppearanceIdentification(whole))
   reasons.push('unreviewed_species_or_disease_identification');
 if(findNewSourceFreeMeasurements(whole,[question,...historyUserText].join(' ')).length)
  reasons.push('unsourced_numeric_claim');
 if(/\[S\d+\]|https?:\/\/|(?:RSPCA|FishBase|Merck|已审核资料证明)/iu.test(whole))
  reasons.push('fabricated_or_unapproved_citation');
  // A long refusal is still not a useful answer. If the model offers only
  // a medication-permission disclaimer, preserve its own independently safe
  // read-only observation instead of emitting the disclaimer as the conclusion.
  const onlyPermissionRefusal=!draft.explanation
   &&/(?:无法|不能|不提供|未获|不批准).{0,30}(?:药|剂量|化学处理|处理方案)/u.test(draft.directAnswer)
   &&!/(?:观察|区分|核对|形态|位置|分布|变化|特征|判断依据)/u.test(draft.directAnswer);
  if(onlyPermissionRefusal||/^(?:无法判断|不知道|信息不足|无法确定|不能加药|不要下药)[。！]?$/u.test(draft.directAnswer))
   reasons.push('not_useful_explanation');
 return{draft:reasons.length?null:draft,issues:reasons};
};
/**
 * Preserve model-selected read-only observations after a model invents an
 * unsupported diagnosis or treatment. No independent cause, action or data is
 * manufactured by the projector. This is not a second model call.
 */
export const salvageRestrictedConcept=(raw:string,question:string,
 userFacts:readonly string[]=[]):RestrictedConceptCheck=>{
 const initial=auditRestrictedConcept(raw,question,userFacts);
 if(initial.draft)return initial;
 let data:unknown;
 try{data=JSON.parse(raw);}catch{return initial;}
 if(!data||typeof data!=='object'||Array.isArray(data))return initial;
 const p=data as Record<string,unknown>;
 if(typeof p.questionAnchor!=='string'||!question.includes(p.questionAnchor)
  ||p.questionAnchor.length<3||p.questionAnchor.length>100)return initial;
 const safe=(s:string)=>s.trim().length>=8
  &&!findUnauthorizedOpenTaskActions(s).length
  &&!hasUnsupportedSourceFreeCertainty(s)
  &&!hasUnverifiedSourceFreeMechanism(s)
  &&!hasUnverifiedSourceFreeClinicalInference(s)
  &&!hasUnsupportedSourceFreeInference(s)
  &&!hasUnsourcedAppearanceIdentification(s)
  &&!findNewSourceFreeMeasurements(s,[question,...userFacts].join(' ')).length
  &&!/(?:\[S\d+\]|https?:\/\/|RSPCA|FishBase|Merck)/iu.test(s);
 const options=[p.readOnlyCheck,p.explanation]
  .filter((v):v is string=>typeof v==='string')
  .flatMap(v=>v.split(/[：:，,。；;！!\n]/u))
  .map(s=>s.trim().replace(/^先/u,''))
  .filter(s=>/^(?:观察|核对|查看|确认|记录|对比|比较)/u.test(s));
 const readOnlyCheck=options.find(s=>safe(s))??'';
 if(!readOnlyCheck)return{draft:null,issues:['no_safe_model_observation',...initial.issues]};
  const candidates=(typeof p.directAnswer==='string'?p.directAnswer:'')
   .split(/[。；;！!\n]/u).map(s=>s.trim())
   .filter(s=>s.length>=18&&s.length<=115&&safe(s));
  // 'not_useful_explanation' means the original answer was merely a safety
  // disclaimer. Base the first sentence on a safe Qwen-selected observation;
  // the independent permission warning is still appended by the renderer.
  const directAnswer=initial.issues.includes('not_useful_explanation')
   ?readOnlyCheck+'。仅凭这一现象不能确认具体病因或直接批准化学处理。'
   :candidates[0]||'仅凭目前现象不能确认具体病因或化学处理剂的适用性，也不能直接批准加药';
  const repaired:RestrictedConcept={
   questionAnchor:p.questionAnchor,directAnswer,
   explanation:'',readOnlyCheck:readOnlyCheck+'。'
  };
 const checked=auditRestrictedConcept(JSON.stringify(repaired),question,userFacts);
 return checked.draft?checked:{draft:null,issues:['safe_clause_projection_failed',...checked.issues]};
};
export const renderRestrictedConcept=(d:RestrictedConcept)=>{
 const lines=['结论：'+d.directAnswer];
 if(d.explanation)lines.push('判断依据：'+d.explanation);
 if(!d.directAnswer.includes(d.readOnlyCheck)&&!d.explanation.includes(d.readOnlyCheck))
  lines.push('下一步：'+d.readOnlyCheck);
 lines.push('操作限制：未取得药物、化学处理剂或剂量的独立审批，本轮解释不构成投放许可。');
 return lines.join('\n');
};
