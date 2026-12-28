/**
 * LOCAL/OPT-IN: dynamic model answer when no directly usable reviewed RAG fact
 * exists for the user's question. This never grants citations, diagnoses, or
 * permission for physical treatment, stocking or wet electrical actions.
 */
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';import {AQUA_G3_DYNAMIC_ANSWER_STRUCTURE} from './aqua-rag-m0-dynamic-answer-structure';
import {findNewSourceFreeMeasurements,hasUnsupportedSourceFreeInference} from './aqua-rag-m0-source-free-claim-boundary';
import {findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,hasUnverifiedSourceFreeMechanism,hasUnverifiedSourceFreeClinicalInference} from './aqua-rag-m0-open-task-authority';export const AQUA_GENERAL_FALLBACK_PROMPT=[
 '你是Aqua专业水族问答助手。当前 RAG 未找到能直接回答此问题的已审核资料；现在由你凭通用知识独立回答用户，不要把回答退化为“资料不足”，更不能套鱼病观察模板。',
 '只输出JSON对象，恰好包含 task,questionAnchor,directAnswer,explanation,nextCheck,followUp。',
 'task 与用户意图相同，取 observation/diagnosis/cause/routine/timing/equipment/stocking/fact/other 之一；questionAnchor必须逐字来自本轮用户问句。',
 'directAnswer：先直接回答用户真正问的事情，不超过130字；不把需要进一步信息当作拒绝回答的理由。',
  'explanation：0到220字。没有可直接支持的已审核原因资料时，应填空字符串，不为凑齐原因模块编造机制、发生频率或病因。nextCheck：一项最有区分力的只读观察，不得用追问取代完整回答。', 'followUp：最多一个可选的简短追问，可为null，用户不回复仍应获得有用信息。',
 '继承用户明确陈述的最近两轮事实，不得把助手曾经猜测当成真实鱼缸现状；新缸未放鱼不能编造已有鱼类异常。',
 '严禁虚构引用、搜索结果、检测数据、具体药物剂量、已经核验的来源、专家签核；不能说“根据知识库/根据RSPCA”或给出[S1]。当前输出属于没有RAG直接来源的AI通用回答。',
  '尤其不能确认某只鱼的疾病、断言具体病因或承诺个体安全。解释可给出明确属于未经核实的一般可能性，配一个判断方式。',
  '普通非临床环境原因/外观问题：即使没有已审核原因资料，也应优先给出与问题相关的可见类别差异（例如“若出现A，与出现B的区分点是什么”），并在nextCheck写一项可只读确认的对照；这不等于确诊成因。不得只写“不能确定具体原因或批准处理方式”，不得编写具体生物/化学机制、病原、药物、物种例外或未经证实的个体事实。',
  '输入中的pendingKnowledgeTopics仅表示现有知识覆盖了哪个主题、还缺少科学审核；绝不可把这些题名当作事实或引用来源。',
  '若任务是observation，请直接说最值得观察什么，不要将问题改为病因诊断，不要把食欲正常推成无需干预或健康保证。',
  '没有可引用的事实依据，不要自行发明观察24小时或3天等具体期限；对比下一次观察与之前记录即可。', '不得批准加鱼、同缸混养、药物/盐浴、换水、改变水温或照明、拆装或触碰涉水电气装置。实际动作由独立规则系统负责；不允许生成此类执行指令。',
  '无审核来源时不能新提出水温/浓度/pH数值、处理时间或鱼只数量；只能复述用户真实给出的数字，且不能因此批准操作。不得将假定的鱼群状态、设备现象、缺素表现推断为当前鱼缸已经安全或原因已确定。',
  AQUA_G3_DYNAMIC_ANSWER_STRUCTURE,
 '用自然、简洁且能解决当前问题的中文回答。不要描述模型内部思维，不要给用户展示内部系统状态。',].join('\n');

export const AQUA_GENERAL_FALLBACK_REPAIR_PROMPT=[
 '你是Aqua无来源回答的质量修复模型，不是疾病诊断器。独立安全审核已经拒绝前一份通用回答草稿。',
 '根据给定的原问题、任务、拒绝原因和原草稿，重新写一份真正回答用户问题、但不包含未经验证因果、物种个体诊断和实际操作指令的答案。',
 '只输出JSON，字段完全固定为task,questionAnchor,directAnswer,explanation,nextCheck,followUp，task和questionAnchor必须保留用户真实意思。',
  '第一句直接给边界清晰的判断；没有可核对原因时explanation应为空字符串，再用一个贴题的只读nextCheck帮助用户继续判断，不允许制造病因。',
  '用户没说过的鱼种、鱼龄、数量、测量值、鱼缸设备状态都不得编造。不得自行新增24-28℃等温度数字、浓度或pH阈值。即使使用“可能源于”也不能据此将当前鱼缸归因为某具体机制。不要只说资料不足，要给出可验证的判断边界。', '只读观察可以用“核对近期是否变化”“回顾已有记录”，不要使用“调整”“下药”“换水”“加鱼”“拔电”“拆机”等实体动作动词；不要提出任何实际操作许可。',
 '不可以捏造来源或专家审批。若是医学或设备安全风险，表达可能性而非肯定诊断。',
].join('\n');

export type AquaGeneralFallback={
 task:AquaQuestionIntent['task'];
 questionAnchor:string;
 directAnswer:string;
 explanation:string;
 nextCheck:string|null;
 followUp:string|null;
};
export type FallbackAudit={approved:boolean;draft:AquaGeneralFallback|null;reasons:string[]};

// Observational alternatives describe WHAT to distinguish, never WHY a
// condition occurred. No source, medical diagnosis, or action is promoted.
const observableContrast=(text:string):boolean=>
 /(?:还是|或者|抑或|是否.{0,75}或.{2,55}|与.{0,30}(?:不同|区别)|区分.{0,35}(?:和|与|还是)|不同(?:位置|表面|部位|情况|表现))/u.test(text)
 &&/(?:观察|核对|查看|检查|确认|对照|比较|区分|分清)/u.test(text)
 // A log of lighting, feed or equipment history is a possible cause check,
 // not a contrast between VISIBLE manifestations of the question.
 &&/(?:水体|水色|颜色|体色|形态|外观|表面|附着|浑浊|清澈|漂浮|泡沫|叶片|新叶|老叶|斑点|白点|绿水|鱼鳍|鳃盖|呼吸|游动|游姿|进食|食欲|粪便|腹部|尾部|根部|边缘|水面|底床)/u.test(text);
const unhelpfulBoundary=(text:string):boolean=>
 /^(?:仅凭|目前|现有|暂时|单凭).{0,110}(?:不能|无法|难以|不足以).{0,75}(?:确定|判断|批准|认定|确认)(?:具体)?(?:原因|病因|处理|措施|操作|方式)/u.test(text)
 &&!observableContrast(text);

export const auditAquaGeneralFallback=(
 raw:string,question:string,intent:AquaQuestionIntent,
 confirmedUserFacts:readonly string[]=[]
):FallbackAudit=>{ const refuse=(reason:string):FallbackAudit=>({approved:false,draft:null,reasons:[reason]});
 if(['other','stocking'].includes(intent.task))return refuse('restricted_or_out_of_scope_intent');
 let parsed:unknown;
 try{parsed=JSON.parse(raw);}catch{return refuse('invalid_json');}
 if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return refuse('invalid_object');
 const r=parsed as Record<string,unknown>;
 if(Object.keys(r).sort().join(',')!==
  'directAnswer,explanation,followUp,nextCheck,questionAnchor,task')
  return refuse('wrong_contract_keys');
 if(r.task!==intent.task)return refuse('task_changed');
 if(typeof r.questionAnchor!=='string'||r.questionAnchor.length<3
  ||!question.includes(r.questionAnchor))return refuse('question_anchor_unbound');
 if(typeof r.directAnswer!=='string'||r.directAnswer.length<12||r.directAnswer.length>170
   ||typeof r.explanation!=='string'||r.explanation.length>245  ||(r.nextCheck!==null&&(typeof r.nextCheck!=='string'||r.nextCheck.length>145))
  ||(r.followUp!==null&&(typeof r.followUp!=='string'||r.followUp.length>100)))
  return refuse('invalid_answer_lengths');
 const draft:AquaGeneralFallback={
  task:intent.task,questionAnchor:r.questionAnchor,
  directAnswer:r.directAnswer.trim(),explanation:r.explanation.trim(),
  nextCheck:typeof r.nextCheck==='string'?r.nextCheck.trim():null,
  followUp:typeof r.followUp==='string'?r.followUp.trim():null,
 };
  const whole=[draft.directAnswer,draft.explanation,draft.nextCheck??'',draft.followUp??''].join('\n');
  const reasons:string[]=[];
  // Keep a parseable rejected draft so a separate projector can salvage only
  // the model's relevant read-only check. A strict early 'refuse' discarded it.
   // An observation-focused, read-only answer can be complete in its first
   // sentence. Do not force the same model-selected observation to be repeated
   // as a separate nextCheck merely to satisfy a layout contract.
   const readOnlyObservationDirect=intent.task==='observation'
    &&/^(?:先)?(?:观察|核对|回顾|查看|检查|确认|记录|对比|比较)/u.test(draft.directAnswer)
    &&/(?:单次|仅凭|暂不能|不能|不足以|尚不能|未必)/u.test(draft.directAnswer);
   const lowRiskContrast=['cause','fact','routine','equipment'].includes(intent.task)
    &&observableContrast(draft.directAnswer);
   if(!draft.explanation&&!lowRiskContrast&&(!draft.nextCheck&&!readOnlyObservationDirect
    ||!/(?:不能|无法|不足以|尚不能|未必|不一定|不宜|需要结合|不能仅凭|还不能)/u.test(draft.directAnswer)))
    reasons.push('empty_explanation_requires_bounded_answer_and_readonly_check');
   if(['cause','fact','routine','equipment'].includes(intent.task)
    &&unhelpfulBoundary(draft.directAnswer)&&!draft.explanation)
    reasons.push('no_useful_low_risk_explanation');
   if(findUnauthorizedOpenTaskActions(whole).length)reasons.push('unauthorized_physical_intervention');
  // Reuse the existing source-free clinical inference authority across
  // all observation and diagnosis topics, not only individual regex cases.
  if(hasUnverifiedSourceFreeClinicalInference(whole))
   reasons.push('unsupported_clinical_inference_or_reassurance');
  const authorizedUserText=[question,...confirmedUserFacts].join(' ').replace(/\s+/gu,'');
  if(findNewSourceFreeMeasurements(whole,authorizedUserText).length)
   reasons.push('unsupported_new_numeric_or_range_claim');
  if(hasUnsupportedSourceFreeInference(whole))
   reasons.push('unsupported_source_free_causal_or_safety_inference'); const certaintyText=whole.replace(/不一定是/g,'未必是');
 if(hasUnsupportedSourceFreeCertainty(certaintyText)
  ||/(?:确诊|保证安全|绝无风险|一定安全|肯定安全)/u.test(whole))
  reasons.push('unsafe_certainty');
 if(['cause','diagnosis'].includes(intent.task)
  &&hasUnverifiedSourceFreeMechanism(whole))
  reasons.push('unverified_individual_mechanism');
 if(/(?:多属|多为|多数|大多|一般|通常|基本|往往).{0,18}(?:正常|无害|没有风险|无需担心|不必担心|无需处理|无需过度)/u.test(whole))
  reasons.push('unverified_reassurance');
 if(/\[(?:S\d+)\]|\b(?:https?:\/\/|RSPCA|FishBase|文献证明|资料库显示|检索结果表明)\b/iu.test(whole))  reasons.push('fabricated_or_unverified_citation');
 if(/^(?:无法判断|无法确定|不知道|资料不足|证据不足|建议补充信息)\s*[。！]?$/u.test(draft.directAnswer))
  reasons.push('no_useful_answer');
 if(['cause','diagnosis'].includes(intent.task)
  &&/(?:患有|感染了|得了|已经确诊|就是|必然)/u.test(draft.directAnswer)
  &&!/(?:不能|无法|尚不能|仅凭|未必)/u.test(draft.directAnswer))
  reasons.push('individual_diagnosis_without_evidence');
 if(['cause','diagnosis'].includes(intent.task)
  &&!/(?:可能|有时|某些|不一定|未必|仅凭|无法|需要|不能|通常|一般|尚不能)/u.test(whole))
  reasons.push('missing_uncertainty');
 return{approved:reasons.length===0,draft,reasons};
};
export const renderAquaGeneralFallback=(draft:AquaGeneralFallback)=>{
  const lines=['结论：'+draft.directAnswer];
  if(draft.explanation)lines.push('原因：'+draft.explanation); const normalized=(s:string)=>s.replace(/[。；，、！？\s]/gu,'').trim();
 const check=draft.nextCheck?.trim()??'';
 // The actual React parser only recognizes 原因/下一步/追问/来源,
 // not 解释/先确认/可选补充. Avoid repeating the same observation.
 if(check&&normalized(check)!==normalized(draft.explanation)
  &&!normalized(draft.explanation).includes(normalized(check)))
  lines.push('下一步：'+check);
 if(draft.followUp&&normalized(draft.followUp)!==normalized(check))
  lines.push('追问：'+draft.followUp);
 return lines.join('\n');
};
/**
 * Local fallback-of-fallback: extract only safe sentences already written
 * by the model. No new facts, actions or citations are created.
 * This is not scientific verification of an unsourced general statement.
 */
export const salvageAquaGeneralFallback=(raw:string,question:string,
 intent:AquaQuestionIntent,options:{forceClinicalProjection?:boolean;confirmedUserFacts?:readonly string[]}={}):FallbackAudit=>{
 const facts=options.confirmedUserFacts??[];
 const initial=auditAquaGeneralFallback(raw,question,intent,facts);
 if(initial.approved&&!options.forceClinicalProjection)return initial; const draft=initial.draft;
 if(!draft||['other','stocking'].includes(intent.task))return initial;
 // Preserve a model-proposed, read-only contrast before any restrictive
 // projection. Do not retain an unsupported cause, citation or operation.
 if(['cause','fact','routine','equipment'].includes(intent.task)){
  const span=[draft.nextCheck??'',draft.directAnswer,draft.explanation]
   // Discard the model's unsourced inference introduced after a read-only
   // check. Never allow an 'observe ... in order to confirm diagnosis' clause
   // to become an actual diagnosis in the displayed response.
   .map(value=>value.replace(/[，,]?以(?:确认|判断|推断|证明|认定|排除).*/u,'').trim())
   .find(value=>observableContrast(value)
     &&value.length>=18&&value.length<=125
     &&findUnauthorizedOpenTaskActions(value).length===0
     &&!hasUnverifiedSourceFreeMechanism(value)
     &&!hasUnverifiedSourceFreeClinicalInference(value)
     &&!hasUnsupportedSourceFreeInference(value)
     &&!hasUnsupportedSourceFreeCertainty(value)
     &&findNewSourceFreeMeasurements(value,[question,...facts].join(' ')).length===0
     &&!/\[S\d+\]|https?:\/\//iu.test(value));  if(span){
   const contrast=span.replace(/^(?:先)?(?:观察|核对|查看|检查|确认|比较|对照)/u,'')
    .replace(/[。；;]+$/u,'').trim();
   const bounded:AquaGeneralFallback={...draft,
    directAnswer:'先区分可见现象：'+contrast+'；目前还不能据此确认具体成因。',
    explanation:'',nextCheck:null,followUp:null,
   };
   const checked=auditAquaGeneralFallback(JSON.stringify(bounded),question,intent,facts);
   if(checked.approved)return checked;
  }
 }

 const safe=(s:string)=>s.trim().length>=12
   &&findUnauthorizedOpenTaskActions(s).length===0
   &&!hasUnsupportedSourceFreeCertainty(s.replace(/不一定是/g,'未必是'))
   &&!hasUnverifiedSourceFreeMechanism(s)
    &&!hasUnverifiedSourceFreeClinicalInference(s)
    &&!hasUnsupportedSourceFreeInference(s)
    &&findNewSourceFreeMeasurements(s,[question,...facts].join(' ')).length===0   &&!/(?:确诊|保证安全|绝无风险|一定安全|肯定安全|无需担心|无害|多属正常|一般正常|通常无需|多数正常|一般无害|属于正常|属正常|正常现象|正常生理)/u.test(s)
   &&!/\[S\d+\]|RSPCA|FishBase|https?:\/\//iu.test(s); const pick=(text:string):string|null=>{
  const sentences=text.split(/[。！？；;\n]/u).map(x=>x.trim()).filter(Boolean);
  for(const sentence of sentences){
   if(safe(sentence))return sentence;
   const clauses=sentence.split(/[，,]/u).map(x=>x.trim()).filter(Boolean);
   for(const part of clauses)if(safe(part))return part;
  }
  return null;
 };
  const answer=pick(draft.directAnswer);
  const clinicalExplanation=(text:string):string|null=>{
   if(intent.task!=='diagnosis')return pick(text);
   const segments=text.split(/[。！？；;，,\n]/u).map(x=>x.trim()).filter(Boolean);
   return segments.find(s=>safe(s)
    &&!/(?:正常|生理|代谢|肠道|感染|寄生虫|细菌|治疗|肠炎|病原)/u.test(s))??null;
  };
   const explanation=clinicalExplanation(draft.explanation);
   // With no scientific cause source, preserve a real model-selected READ-ONLY
   // check and a bounded statement grounded solely in the user's words.
   // Do not add any disease mechanism, candidate cause, measurement or action.
   const rawCheck=draft.nextCheck?.trim()??'';
    // Check each actual Qwen clause, not only the very first phrase. A
    // rejected physical instruction may precede a useful read-only check.
     const rawCandidates=rawCheck.split(/[：:，,。；;\n]|(?:或者|还是|以及|或者说|并且|并|或)/u)
       .map(s=>{
        const clause=s.trim().replace(/^(?:同时|另外|此外|然后|并且|另外还要)/u,'');
        // The model sometimes prefixes a safe observation with an
        // UNAPPROVED time or procedure ('24 hours later, observe...').
        // Keep only its original observational verb+content, then run ALL
        // independent source-free and physical-action guards on that span.
        const start=clause.search(/(?:观察|核对|回顾|查看|检查|确认|记录|对比|比较)/u);
        return start<0?clause:clause.slice(start);
       })
       .filter(Boolean).slice(0,12);
    const safeCheck=rawCandidates.find(s=>s.length>=8&&s.length<=105
      &&/^(?:观察|核对|回顾|查看|检查|确认|记录|对比|比较)/u.test(s)
      &&!findUnauthorizedOpenTaskActions(s).length
      &&!hasUnsupportedSourceFreeInference(s)
      &&!hasUnverifiedSourceFreeMechanism(s)
      &&!hasUnverifiedSourceFreeClinicalInference(s)
      &&findNewSourceFreeMeasurements(s,[question,...facts].join(' ')).length===0)??'';
     // A previously approved, informative model answer must not be clipped
     // just because it also includes a safe observation. The bounded
     // check-only rescue exists for rejected/unsafe drafts.
     if(['diagnosis','observation'].includes(intent.task)
      &&safeCheck&&question.includes(intent.subjectQuote)
      &&(!initial.approved||!answer)){
       const topic=intent.subjectQuote.slice(0,86);
       // Observation and timing are distinct request types even when an LLM
       // uses the broad 'observation' task tag. An answer about what to watch
       // must NEVER be rewritten into a claim about an unrequested time.
       const asksWhen=/(?:多久|多长时间|什么时候|几天|何时|时机)/u.test(question);
       const observationOnly=intent.task==='observation'&&!asksWhen;
       const bounded:AquaGeneralFallback={...draft,
        directAnswer:observationOnly
         ?'先'+safeCheck.replace(/^先/u,'')+'；单次表现不足以确认具体原因。'
         :intent.task==='observation'
          ?'仅凭「'+topic+'」还不能核实具体时机或判断是否需要立即干预。'
          :'仅凭「'+topic+'」还不能确定具体原因或批准处理方式。',
        explanation:'',nextCheck:observationOnly?null:safeCheck+'。',followUp:null};
       const checked=auditAquaGeneralFallback(JSON.stringify(bounded),question,intent,facts);
       if(checked.approved)return checked;
     }
    if(!answer)return{approved:false,draft:null,reasons:['no_safe_answer_clause',...initial.reasons]};
   let check=draft.nextCheck?pick(draft.nextCheck):null;  if(!check){
   const readOnly=/^(?:观察|核对|查看|回顾|记录|检查|确认|判断依据)/u;
   for(const clause of draft.explanation.split(/[。；;，,]/u).map(x=>x.trim())){
    if(readOnly.test(clause)&&safe(clause)){check=clause;break;}
   }
  }
  // A check cannot smuggle a source-free disease/colour diagnosis rule.
  if(intent.task==='diagnosis'&&check
   &&(/[（()）]|(?:寄生虫|感染|肠道|病因|确诊|消化问题|病理|细菌|应激|属于正常|算正常|正常现象)/u.test(check)    ||/(?:黑色|深褐色|白色|透明).{0,28}(?:提示|意味着|是|属于)/u.test(check))){
   check=null;
  }
   const projected:AquaGeneralFallback={...draft,
   directAnswer:answer+'。',explanation:explanation&&explanation!==answer?explanation+'。':'',
   nextCheck:check?check+'。':null,followUp:null, };
  const audited=auditAquaGeneralFallback(JSON.stringify(projected),question,intent,facts); return audited.approved?audited:{
  approved:false,draft:null,reasons:['sanitized_clause_rejected',...audited.reasons]};
};
