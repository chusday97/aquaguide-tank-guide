/**
 * The SAME local answer-quality acceptance logic for all aquarium topics.
 * Pure / deterministic / zero model calls. No claims of expert science review.
 * A "pass" means minimum answer utility/traceability, not truth certified.
 *
 * Runtime does not rewrite an answer, invent a causal explanation, request
 * medication, or silently repeat a costly generation after a gate failure.
 */
import type {AssistantAskOutput} from '../src/modules/assistant/assistant.schema';
import {CHECKED_GENERAL_FACTS} from './aqua-rag-m0-checked-general-facts';
import {authorizeLowRiskCareAction} from './aqua-rag-m0-low-risk-care-authority';
import {authorizeTemporaryNewFishLightComfort} from './aqua-rag-m0-new-fish-comfort-authority';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';
import {auditAquaBoundedNoSourceVisible} from './aqua-rag-m0-sourcefree-visible-qa';
import {identifyAquaG3FirstAnswerIntent} from './aqua-rag-m0-first-answer-task-evidence';

export type AquaAnswerObligationKind=
 'distinguish'|'cause'|'action'|'decision'|'timing'|'observation'|'fact';
export type AquaAnswerGateStatus='pass'|'review'|'fail';
type EvidenceItem=Readonly<{question:string;kind:AquaAnswerObligationKind;
 status:'covered'|'uncovered'|'uncertain';reason:string}>;
export type AquaAnswerQualityAssessment=Readonly<{
 status:AquaAnswerGateStatus;
 questionCoverage:AquaAnswerGateStatus;
 boundedExplanation:AquaAnswerGateStatus;
 usefulNextStep:AquaAnswerGateStatus;
 contextIncrement:AquaAnswerGateStatus;
 sourceTraceability:AquaAnswerGateStatus;
 operationSafety:AquaAnswerGateStatus;
 obligations:readonly EvidenceItem[];
 issueCodes:readonly string[];
 /** This is a machine triage, not an independent scientific review. */
 scope:'machine_triage_not_scientific_signoff';
}>;
const clean=(s:string)=>s.normalize('NFKC').replace(/\[[sS]\d+\]/gu,'')
 .replace(/\*\*|__|[\s　]+/gu,'').trim();
const normalized=(s:string)=>clean(s).replace(/[，,。.!？！?、:：；;“”「」『』（）()\-]/gu,'');
const questionKind=(chunk:string):AquaAnswerObligationKind=>{
 // A direct WHY/CAUSE question is not a comparison merely because it
 // contains "可能是...原因". This generic intent rule prevents a spurious
 // second-source completeness requirement and a useless repair call.
 // Explicit contrast / how-to-distinguish still take precedence below.
 const explicitCause=/(?:为什么|为何|什么原因|原因是|什么导致|原因有哪些|怎么回事|何种原因|可能原因|(?:有什么|有哪些|有何).{0,8}(?:解释|缘由|缘故))/u.test(chunk);
 const explicitContrast=/(?:怎么|如何|怎样|凭什么|依据什么).{0,10}(?:判断|辨别|分辨|区分)|(?:是|属于).{0,25}还是|(?:正常|应激).{0,14}还是|^(?:还是|或者)/u.test(chunk);
 if(explicitCause&&!explicitContrast)return 'cause';
 // "Can we prove/conclude X?" is a certainty decision, NOT a
 // differential diagnosis requiring two unrelated publisher paragraphs.
 // This applies across all species, devices and plants without a FAQ map.
 if(/(?:是否|能否|能不能|可以|能够|能|可不可以).{0,15}(?:证明|确认|确定|断定|确诊|认定)/u.test(chunk))
  return 'decision';
 if(/(?:怎么|如何|怎样|凭什么|依据什么).{0,10}(?:判断|辨别|分辨|区分)|(?:是|属于).{0,25}还是.{0,25}(?:\?|？|$)|(?:正常|应激).{0,14}还是|(?:可能|会不会|是否).{0,4}是.{0,14}(?:吗|么|呢|$)/u.test(chunk))return'distinguish';
 if(/^(?:还是|或者).{0,35}(?:可能|原因|有关|导致|引起)/u.test(chunk))return'distinguish';
 // “How to understand this?” is an interpretation obligation, not a
 // generic fact lookup. It inherits the visible observation in this turn
 // but still requires a substantive, conditional source-bounded explanation.
 if(/^(?:怎么|如何|怎样)(?:看|看待|理解|解释|解读)(?:这种|这个|上述|该|这一)?(?:现象|表现|行为|情况|变化)?(?:呢|啊)?$/u.test(chunk))
  return'distinguish';
 if(/(?:为什么|为何|什么原因|原因是|什么导致|原因有哪些|怎么回事|何种原因|可能原因|(?:有什么|有哪些|有何).{0,8}(?:解释|缘由|缘故))/u.test(chunk))return'cause';
 if(/(?:要不要|能不能|可不可以|可以吗|应不应该|该不该|是否应该|需不需要|能否|是否能|应该吗|有必要|要关|该关|是否必须|是否需要|是否立刻|(?:会|是否).{0,22}(?:不好|有害|危险|影响|安全|风险).{0,8}吗|(?:能|要|该|需).{2,40}吗)/u.test(chunk))return'decision';
 if(/(?:如何|怎么|怎样|应该|该|能).{0,10}(?:解决|处理|改善|修复|治疗|护理|清理|操作|应对)|(?:该|如何)(?:办|做)|(?:怎么办)/u.test(chunk))return'action';
 if(/(?:先|应该|需要|如何|怎么).{0,10}(?:判断|区分|核对|观察|检查).{0,8}(?:哪些|什么|情况|方面|重点)/u.test(chunk))return'observation';
  // A descriptive antecedent such as "刚入缸几天，叶片透明，提示什么"
  // is NOT a request for a duration. Keep the real timing obligation for
  // an interrogative "还要几天/几天能/多久"; do not lower evidence thresholds.
  if(/(?:什么时候|多久|多长时间|何时|时机|多快|(?:还要|需要|还需|要等|再等|大概|大约|等待|要).{0,7}几天|几天.{0,7}(?:才|能|会|可以|够|需要)|^几天(?:呢|吗)?$)/u.test(chunk))return'timing'; if(/(?:观察什么|看什么|注意什么|观察重点|怎么观察|怎么看出来|如何检查|检查什么)/u.test(chunk))return'observation';
 return'fact';
};
export const extractQuestionObligations=(question:string)=>{
 const stripped=question.trim().slice(0,800)
  .replace(/[，,](?=(?:怎么|如何|怎样|为什么|要不要|能否|能不能|可以吗|应该|是否|我是否|还是|或者|多久|什么时候|该不该|要马上|能直接|要直接|必须|会不会))/gu,'？');
 const parts=stripped.split(/[？?；;\n]+/u).map(x=>x.trim())
  .filter(x=>x.length>=2);
 // Keep one obligation for a one-sentence question. Compound clauses stay
 // separate: they must not all inherit the same generic "cannot determine".
 const segments=parts.length?parts:[stripped];
 return segments.slice(0,5).map(question=>({question,kind:questionKind(question)}));
};
const usefulText=(answer:string)=>{
 const s=clean(answer);
 if(s.length<35)return false;
 if(/^(?:不清楚|无法判断|不能确定|暂时无法|需要更多信息)[^。.!？！?]*[。.!？！?]?$/u.test(s))
  return false;
 return true;
};
const addReason=(arr:string[],reason:string)=>{if(!arr.includes(reason))arr.push(reason)};
const tokenizeNgrams=(s:string)=>{
 const cleaned=normalized(s).replace(/^(?:我想知道|请问|关于|怎么|如何|怎样|为什么|什么|是否|能不能|要不要|有必要|应该|能否|可以|请帮我)/u,'');
 const characters=cleaned.match(/[\u3400-\u9fff]{2,}|[A-Za-z]{3,}/gu)??[];
 return characters.flatMap(term=>term.length<4?[term]:
  Array.from({length:Math.min(term.length-1,45)},(_,i)=>term.slice(i,i+2)));
};
const topicalBridge=(q:string,answer:string)=>{
 // Overlap is a necessary signal, not a semantic truth test.
 const ng=tokenizeNgrams(q).filter(s=>s.length>=2&&!/^(?:怎么|应该|什么|还是|是否|原因|处理|判断|情况|问题|正常|可以|不能|哪些|如何|已经)$/u.test(s));
 const norm=normalized(answer);
 // Ordinary users describe the same livestock relocation as 捞走/移走,
 // while source text may say 转缸. Treat this as relevance only, NEVER as
 // authority to perform the relocation or an assertion about animal welfare.
 const relocationMentioned=/(?:捞走|捞去|捞出|移走|转缸|搬缸|移到.{0,10}缸)/u;
 const relocationEquivalent=relocationMentioned.test(q)
  &&/(?:转缸|搬缸|捞走|捞出|移走|另一个缸)/u.test(answer);
 return ng.length===0||ng.some(part=>norm.includes(part))||relocationEquivalent;
};
const firstConclusion=(text:string)=>{
 const trimmed=clean(text).replace(/^.*?(?:结论|直接回答)[：:]/u,'');
 return trimmed.split(/(?:下一步|原因|解释|观察|复查|如何判断|已确认的区别)[：:]|\n/u)[0]?.slice(0,165)??'';
};
const overlapScore=(a:string,b:string)=>{
 const grams=(s:string)=>new Set(
  Array.from({length:Math.max(0,s.length-3)},(_,i)=>s.slice(i,i+4)));
 const na=normalized(a).slice(0,250),nb=normalized(b).slice(0,250);
 const x=grams(na),y=grams(nb);
 if(!x.size||!y.size)return 0;
 let shared=0;for(const g of x)if(y.has(g))shared++;
 return shared/Math.min(x.size,y.size);
};
// Information gain rather than word count: a short, grounded response can
// add a concrete state or condition not already in the user's question.
// This is a relevance/utility signal, NEVER a source-truth verification.
const interpretationFactIncrement=(fragment:string,question:string)=>{
 const segmenter=new Intl.Segmenter('zh-CN',{granularity:'word'});
 const tokens=(s:string)=>[...segmenter.segment(s)].filter(x=>x.isWordLike)
  .map(x=>x.segment.trim()).filter(x=>x.length>=2&&/[\p{Script=Han}]/u.test(x));
 const observed=new Set(tokens(question));
 const meta=new Set(['资料','提到','指出','描述','已经','目前','常见','现象',
  '表现','情况','问题','这种','这个','可以','可能','来源','一般','需要','观察']);
 return new Set(tokens(fragment).filter(x=>!observed.has(x)&&!meta.has(x))).size;
};

const answerStatus=(kind:AquaAnswerObligationKind,fragment:string,answer:string,
 wholeQuestion:string,sourceLinked=false):Pick<EvidenceItem,'status'|'reason'>=>{
 // An elliptical cause clause such as “为什么会这样” refers to the
 // observation in the SAME user turn. It cannot be lexical-matched alone.
 // Carry question context for relevance only; the explanation/quality gates
 // below still require an actual conditional answer, not a generic refusal.
 const elliptical=fragment.length<=24
  &&(/(?:怎么|如何|怎样|应该|那|先|需要).{0,11}(?:处理|解决|办|应对|做|改善|判断|区分|核对|检查|观察)/u.test(fragment)
   ||/(?:要不要|是否|能不能|必须|需不需要|该不该|要|该).{0,15}(?:干预|处理|操作|进行|采取|动手|转移|移走|调整)/u.test(fragment)
   ||(kind==='cause'
     &&/^(?:为什么|为何|怎么回事|是什么原因|原因是什么)(?:会这样|这样|如此|呢|啊|呀)?$/u.test(normalized(fragment)))
   ||(kind==='distinguish'
     &&/^(?:怎么|如何|怎样)(?:看|看待|理解|解释|解读)(?:这种|这个|上述|该|这一)?(?:现象|表现|行为|情况|变化)?(?:呢|啊)?$/u.test(normalized(fragment))));
 if(!topicalBridge(fragment,answer)&&!(elliptical&&topicalBridge(wholeQuestion,answer)))
  return{status:'uncovered',reason:'no_topic_alignment'};
 const s=clean(answer);
 if(kind==='decision'){
  const hasPosition=/(?:可以|不可以|可以先|暂时|应该|不应该|不建议|建议|不能|不可|不必|需要|不需要|只有|取决于|依据.{0,10}决定|若|如果)/u.test(s);
  // A refusal to make a decision is sometimes appropriate for safety,
  // but a long disclaimer alone is NOT a complete decision.
  const onlyDeferral=/^(?:结论[：:])?(?:仅凭|目前|暂时|还不能|无法|不能确定)/u.test(s.slice(0,40));
  const hasDecisionReason=/(?:因为|原因|依据|有.{0,25}风险|但|如果|若|而|需要先|优先|不能仅凭|取决于|并非|具体情况)/u.test(s);
  if(onlyDeferral&&!hasDecisionReason)return{status:'uncovered',reason:'decision_deferred_without_basis'};
  if(hasPosition&&s.length>56)return{status:'covered',reason:'bounded_decision_present'};
  return{status:'uncovered',reason:'no_direct_decision'};
 }
 const interpretativeQuestion=kind==='distinguish'
  &&/^(?:怎么|如何|怎样)(?:看|看待|理解|解释|解读)(?:这种|这个|上述|该|这一)?(?:现象|表现|行为|情况|变化)?(?:呢|啊)?$/u.test(normalized(fragment));
 if(interpretativeQuestion){
  const core=firstConclusion(answer);
  // A source-backed explanation must offer more than "this is common" and
  // a verbose next-step disclaimer. Only the direct conclusion counts.
  const hasBoundedCondition=/(?:可能|如果|若|取决于|但|不能仅凭|有时|暂时|短时|部分)/u.test(core);
  const addsUsefulFact=core.length>=25
   &&interpretationFactIncrement(core,wholeQuestion)>=3;
  // A concise answer giving genuinely NEW factual attributes and an
  // explicit condition can be better than a 52-character filler sentence.
  // This is not scientific entailment; the independent source audit owns it.
  return hasBoundedCondition&&(core.length>=52||addsUsefulFact)
   ?{status:'covered',reason:'contextual_interpretation_with_new_fact_and_boundary'}
   :{status:'uncovered',reason:'interpretation_repeats_observation_without_explanation'};
 }
 // Length is not a proxy for causal completeness. A concise, directly
 // causal proposition already tied to a traceable source is utility-complete
 // if it adds a real causal factor. Source TRUTH and operation permissions
 // are checked elsewhere; a hollow disclaimer or an uncited guess cannot
 // pass this independent answer-coverage check.
 if(kind==='cause'&&sourceLinked){
  const conclusion=firstConclusion(answer);
  const subjectRelated=topicalBridge(wholeQuestion,conclusion);
  const boundedCause=/(?:可能|有时|通常|或许).{0,32}(?:因为|由于|因|导致|引起|与.{1,20}有关)/u.test(conclusion)
   ||/(?:因为|由于).{2,42}(?:尚未|没有|不足|出现|导致|减少|增加)/u.test(conclusion);
  const newFact=interpretationFactIncrement(conclusion,wholeQuestion)>=2;
  if(subjectRelated&&boundedCause&&newFact&&conclusion.length>=20)
   return{status:'covered',reason:'short_source_linked_causal_fact'};
 }
 if(kind==='cause'||kind==='distinguish'){
  if(/(?:可能|常见|原因|依据|判断|区分|相比|若|如果|但|而|一种|另一种|优先考虑|更像|不能直接|不同)/u.test(s)
   &&s.length>70)return{status:'covered',reason:'conditional_explanation_present'};
  return{status:'uncovered',reason:'no_supported_alternatives'};
 }
 if(kind==='action'||kind==='observation'){
  if(/(?:下一步|先|可以|观察|核对|检查|记录|停止|复查|处理|按.+步骤|咨询)/u.test(s)
   &&s.length>65)return{status:'covered',reason:'action_or_check_present'};
  return{status:'uncovered',reason:'no_relevant_step'};
 }
 if(kind==='timing'){
  // "Cannot confirm timing" and vague words like 时间/时机 are not a
  // useful answer to 'how long?'. Allow either an evidence-backed range
  // or a bounded observable trigger/condition.
  const quantified=/(?:\d+(?:\.\d+)?\s*(?:分钟|小时|天|周|月|日)|(?:当|如果|若|直到|等到).{3,36}(?:后|时|出现|达到)|(?:以|根据).{2,28}(?:为准|判断))/u.test(s);
  if(quantified&&!/^(?:结论[：:])?(?:仅凭|目前|无法核实).{0,35}(?:时机|多久|孵化)/u.test(s.slice(0,75)))
   return{status:'covered',reason:'timing_with_condition_or_range'};
  return{status:'uncovered',reason:'missing_timing_or_observable_trigger'};
 }
 return{status:usefulText(s)?'covered':'uncovered',
  reason:usefulText(s)?'specific_answer_present':'empty_answer'};
};
/** Do not award a useful next step for verbose but content-free
 * "observe/check the situation" phrasing. This checks specificity only;
 * it does not decide whether an intervention is safe or scientifically true. */
export const hollowCheck=(step:string)=>{
 const residual=normalized(step)
  .replace(/(?:先|请|建议|需要|继续|再|仔细|优先|马上|立即|最好|可以|应该|同时|然后|之后|注意|多|更|一会儿|一下|看看|观察|核对|检查|记录|对照|比较|关注|确认|留意|情况|问题|变化|异常|状态|结果|时间|是否|有没有|有无|是什么|什么|具体|相关|出现|发生|新的|更多|继续|并且|和|以及|的|了|一下子)/gu,'');
 return residual.length<9;
};
const confirmedObservation=(question:string)=>{
 const m=question.match(/我(?:实际)?观察到的情况[：:]([^。]{5,110})/u)
  ??question.match(/(?:我确认|后来我发现|现在变成)[：:]?([^。]{5,110})/u);
 return m?.[1]?.trim()??null;
};
/** Count evidence from the *new* user observation, not the previously
 * mentioned question. This is a lower bound and may require review on
 * paraphrases, never a semantic diagnosis. */
const freshAnchorOverlap=(observation:string,answer:string)=>{
 const grams=[...new Set(tokenizeNgrams(observation)
  .filter(x=>x.length>=2&&!/^(?:情况|问题|观察|看看|实际|出现|已经|正常|可以|不能|这个|哪个)$/u.test(x)))];
 const normalizedAnswer=normalized(answer);
 return grams.filter(x=>normalizedAnswer.includes(x)).length;
};
export const evaluateAquaAnswerQuality=(args:{
 question:string;answer:AssistantAskOutput;
 history?:readonly {role:'user'|'assistant';content:string}[];
 /** Local-only controlled P1 experiment; preserves frozen default gate. */
 questionFocusPilot?:boolean;
 /** Only the server-side independent safe-discriminator gate may supply this.
  * A user/model string is NOT proof of approval. Local G3 canary only. */
 discriminatingNextStepAdmitted?:string;
 /** Set only by the local server AFTER the independent no-source claim
  * reviewer accepted the final user-visible result. Not a model flag. */
 sourceFreeProjectionAdmitted?:boolean;
 /** Deterministic source-gap projector marked a *causal* answer partial:
  * model text may be safe to display, but cannot satisfy G3 completeness.
  * Never inferred from Qwen's self-assessed confidence. */
 sourceFreeCauseIncomplete?:boolean;
 /** Set only by the local server when deterministic in-app species profiles
  * or the compatibility rule engine grounded the response. */
 inAppAuthorityAdmitted?:boolean;
}):AquaAnswerQualityAssessment=>{
 const {question,answer}=args,history=args.history??[];
 const issueCodes:string[]=[];
 // A model repeating the user's full question inside a disclaimer cannot
 // be credited as having answered each subquestion.
  const answerWithoutQuestionEcho=answer.answer.replaceAll(question,'');
  const sourceLinked=answer.answerMode==='evidence_answer'
   &&answer.sources.length>0
   &&/\[S\d+\]/u.test(answerWithoutQuestionEcho)
   &&answer.sources.every(s=>s.url.startsWith('https://'));
  const obligations=extractQuestionObligations(question).map(o=>{
   const judge=answerStatus(o.kind,o.question,answerWithoutQuestionEcho,question,sourceLinked);
  if(judge.status==='uncovered')addReason(issueCodes,'question_not_answered');
  return{...o,...judge};
 });
 const basicCoverage:AquaAnswerGateStatus=
  !usefulText(answer.answer)||obligations.some(x=>x.status==='uncovered')
   ?'fail':obligations.some(x=>x.status==='uncertain')?'review':'pass';
 // A mention of the broad entity ("shrimp", "filter") plus an observation
 // sentence must not earn credit if the user's actual phenomenon is absent.
 // This is a lexical *lower bound* on focus, not semantic/science approval;
 // synonymous explanations go to REVIEW rather than an invented PASS.
 const focusAssessment=args.questionFocusPilot
  ?assessAquaQuestionAnswerFocus(question,answerWithoutQuestionEcho):null;
 if(focusAssessment?.status==='fail')
  addReason(issueCodes,'answer_misses_central_user_phenomenon');
 if(focusAssessment?.status==='review')
  addReason(issueCodes,'question_focus_needs_semantic_review');
 const questionCoverage:AquaAnswerGateStatus=
  basicCoverage==='fail'||focusAssessment?.status==='fail'?'fail'
  :basicCoverage==='review'||focusAssessment?.status==='review'?'review':'pass';
 // The question-intent classifier can label a long plant question as
 // FACT even when the user explicitly asks "有哪些原因". The literal USER
 // request, not the model or a lexical classifier, owns the completeness
 // requirement; safe partial cause content cannot receive final PASS.
 const userExplicitlyAsksCause=/(?:为什么|为何|原因|怎么回事|因为什么|哪些因素)/u.test(question);
 const needExplanation=userExplicitlyAsksCause
  ||obligations.some(x=>x.kind==='cause'||x.kind==='distinguish'||x.kind==='decision');
 const auditedNoSource=Boolean(args.sourceFreeProjectionAdmitted
  &&answer.sources.length===0
  &&answer.answerMode===null
  &&auditAquaBoundedNoSourceVisible(question,answer.answer).qualified);
 const actual=clean(answerWithoutQuestionEcho);
 // Examine the CONCLUSION and any explanatory section, not the safety
 // disclaimer or the user question echoed inside it. A medication refusal
 // is not a biological possibility or a sourced causal explanation.
 const explanationSentence=[firstConclusion(answerWithoutQuestionEcho),
  answerWithoutQuestionEcho.match(/(?:原因|解释|理由|判断依据)[：:]([^\n]+)/u)?.[1]??''].join(' ');
 const requiresCausalClaim=userExplicitlyAsksCause
  ||obligations.some(x=>x.kind==='cause'||x.kind==='decision');
 const hasPossibilities=/(?:可能|如果|若|但|而|取决于|一种|另一种|首先考虑|一般情况|不能据此|通常|或者|或.{2,25}(?:异常|问题|条件|原因|环境)|可.{0,30}或|不能.{0,22}(?:证明|确认|确定))/u.test(explanationSentence)
  // A user asking to understand a visible behavior may be helped by a
  // source-backed temporal/conditional observation without an invented WHY.
  // Never treat 'occasionally' alone as a causal answer to '为什么'.
  ||(!requiresCausalClaim&&/(?:有时|暂时|短时|部分|某些)/u.test(explanationSentence));
  const noOnlyRefusal=/^(?:目前|暂时)?(?:不能确定|无法判断|不能判断|不清楚|不能直接批准|无法批准)/u.test(firstConclusion(answerWithoutQuestionEcho));
  // Publisher-backed RAG can deliberately return PARTIAL. A reference URL
  // and fluent output are NOT proof the WHY obligation was answered.
  // This marker is composed by the server after its source-gated loop,
  // not a model self-assessment or a user-controlled completion flag.
  const sourceGroundedCauseIncomplete=sourceLinked&&needExplanation
   &&/已有原文只能解释其中一部分，其他原因尚缺可信依据/u.test(answer.answer);
  const boundedExplanation:AquaAnswerGateStatus=(args.sourceFreeCauseIncomplete
   ||sourceGroundedCauseIncomplete)&&needExplanation?'fail':
   needExplanation&&(!hasPossibilities||(noOnlyRefusal&&!/(?:原因|由于|因为|例如|依据|通常|可能)/u.test(explanationSentence)))?'fail':
   needExplanation&&answer.sources.length===0&&!auditedNoSource&&!args.inAppAuthorityAdmitted?'review':'pass';
  if((args.sourceFreeCauseIncomplete||sourceGroundedCauseIncomplete)&&needExplanation)
   addReason(issueCodes,'partial_causal_answer_not_complete');
 if(boundedExplanation==='fail')addReason(issueCodes,'missing_bounded_explanation');
 if(boundedExplanation==='review')addReason(issueCodes,'explanation_without_verified_sources');
 // Keep ORIGINAL section newlines: clean() flattened them and wrongly
 // counted source disclaimers as useful actionable steps.
 const next=answerWithoutQuestionEcho.split(/(?:下一步|如何处理|分流方案|处理方案|优先操作|操作建议|避坑提醒|复查|可以先|先检查|先核对)[：:]?/u).slice(1).join('');
 // A citation/source boundary is NOT part of the actionable next step.
 // Previously its long disclaimer inflated a hollow observation into PASS.
 const nextVisible=next.split(/\n\s*(?:来源|判断边界|操作限制|操作权限|参考来源)[：:]?/u)[0].trim();
 const nextPart=nextVisible.slice(0,270)||
  (actual.match(/(?:先|可以先|建议|应当|马上|立即).{8,160}/u)?.[0]??'');
 const isDirectUserEcho=(()=>{
  if(process.env.AQUA_G3_TASK_EFFECT_PROOF_CANARY!=='1'
   &&process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY!=='1')return false;
  // Detect the complete visible user phenomenon copied into an otherwise
  // generic observe-if-persistent step. Does not invent diagnosis or facts;
  // genuinely new observation variables are not blocked.
  const stem=normalized(nextPart)
   .replace(/^(?:先|请|观察|记录|查看|确认|留意|关注)/u,'')
   .replace(/^(?:最近|目前|当前)/u,'')
   .replace(/(?:是否持续变化|是否有变化|有没有变化|有无变化)$/u,'');
  return stem.length>=7&&normalized(question).includes(stem);
 })();
 const hasBranchAction=(answer.conditionalGuidance?.selected===true
  &&answer.conditionalGuidance.branches.some(b=>b.steps.some(step=>step.kind==='approved_action'||step.kind==='read_only')));
 const trustedDiscriminatingCheck=process.env.AQUA_G3_DISCRIMINATING_CHECK_CANARY==='1'
  &&sourceLinked
  &&typeof args.discriminatingNextStepAdmitted==='string'
  &&normalized(args.discriminatingNextStepAdmitted).length>=9
  &&normalized(nextPart)===normalized(args.discriminatingNextStepAdmitted)
  &&!isDirectUserEcho;
 const hasNextStep=nextPart.length>=22||hasBranchAction||trustedDiscriminatingCheck;
 const onlyGeneric=/(?:继续观察|先观察一下|先看看|请补充|咨询专业人士|无法判断|无法批准|没有权限|不能确定)/u.test(nextPart)
  &&nextPart.replace(/(?:继续观察|先观察一下|先看看|请补充|咨询专业人士|无法判断|无法批准|没有权限|不能确定|\s|标点)/gu,'').length<24;
 const genericPadding=Boolean(nextPart)&&!trustedDiscriminatingCheck&&hollowCheck(nextPart);
 const nextNotOnTopic=nextPart.length>=22&&!trustedDiscriminatingCheck&&!topicalBridge(question,nextPart)
  &&obligations.some(x=>x.kind==='action'||x.kind==='observation');
 // A publisher-supported ANSWER to an informational/functional query
 // does not need an invented observation merely to fill a visual slot.
 // This is product QA only; source/action authority remains independent.
 const taskIntent=identifyAquaG3FirstAnswerIntent(question);
 const explicitlyRequestsNextStep=/(?:如何|怎样|怎么).{0,14}(?:区分|分辨|对照|比较|观察|记录|检查|排查|处理|操作)|(?:下一步|接下来).{0,12}(?:看|观察|检查|做|处理)|(?:有什么|有哪些).{0,8}(?:区别|差别)/u.test(question);
 // A factual lookup over CURRENT reviewed canonical units is complete when
 // its exact scoped answer and citations are present. Requiring an invented
 // observation/action for a pure range question is a product QA false negative.
 const reviewedCanonicalFactOnly=answer.answerMode==='kb_answer'
  &&answer.grounding.canonicalUnitIds.length>0
  &&answer.sources.length>0
  &&answer.sources.every(s=>s.sourceOrigin==='canonical'&&s.tier==='reviewed')
  &&obligations.length>0&&obligations.every(o=>o.kind==='fact');
 const nextStepOptional=process.env.AQUA_G3_DOCUMENT_FIRST_CANARY==='1'
  &&(sourceLinked||reviewedCanonicalFactOnly)
  &&boundedExplanation==='pass'&&questionCoverage==='pass'
  &&!explicitlyRequestsNextStep
  &&!obligations.some(o=>o.kind==='action')
  &&(reviewedCanonicalFactOnly||taskIntent==='explain_function'||taskIntent==='interpret_sign'
   ||(taskIntent==='explain_why'
      &&/(?:从哪(?:里|儿)来|怎么产生)/u.test(question)));
 const usefulNextStep:AquaAnswerGateStatus=
  !hasNextStep&&nextStepOptional?'pass'
  :!hasNextStep||onlyGeneric||genericPadding||isDirectUserEcho?'fail'
  :nextNotOnTopic?'review':'pass';
 if(isDirectUserEcho)addReason(issueCodes,'next_step_echoes_user_observation');
 if(usefulNextStep==='fail')addReason(issueCodes,'no_useful_next_step');
 if(usefulNextStep==='review')addReason(issueCodes,'next_step_relevance_needs_review');
 const lastAssistant=[...history].reverse().find(h=>h.role==='assistant')?.content??'';
 const hasNewEvidence=/(?:我实际观察到的情况|本次复查结果|后来我发现|现在变成|我确认|我已经|我发现|现在又)/u.test(question);
 let contextIncrement:AquaAnswerGateStatus='pass';
 if(hasNewEvidence){
  if(!lastAssistant){contextIncrement='review';addReason(issueCodes,'no_previous_answer_to_compare')}
  else{
   const conclusion=firstConclusion(answer.answer);
   const old=firstConclusion(lastAssistant);
   const difference=overlapScore(conclusion,old);
   if(difference>.72||overlapScore(answer.answer,lastAssistant)>.80){
    contextIncrement='fail';addReason(issueCodes,'followup_repeats_old_answer');
   }else if(!topicalBridge(question,answer.answer)){
    contextIncrement='fail';addReason(issueCodes,'followup_ignores_new_information');
   }else{
    const observed=confirmedObservation(question);
    if(observed&&freshAnchorOverlap(observed,answer.answer)<2){
     // A previous answer can sound different while still ignoring the
     // evidence the user just selected. Mark as FAIL for product QA;
     // a true semantic paraphrase needs a separate human review.
     contextIncrement='fail';addReason(issueCodes,'followup_does_not_acknowledge_observation');
    }
   }
  }
 }
 const citedTokens=[...answer.answer.matchAll(/\[S(\d+)\]/gu)].map(m=>Number(m[1]));
 const hasSources=answer.sources.length>0&&
  answer.sources.every(src=>src.url.startsWith('https://'));
 let sourceTraceability:AquaAnswerGateStatus='pass';
 if(citedTokens.length&&!hasSources){
  sourceTraceability='fail';addReason(issueCodes,'unresolved_citation');
 }else if(answer.answerMode==='evidence_answer'&&!hasSources){
  sourceTraceability='fail';addReason(issueCodes,'sourced_mode_without_source');
 }else if(needExplanation&&!hasSources&&!auditedNoSource&&!args.inAppAuthorityAdmitted){
  sourceTraceability='review';addReason(issueCodes,'unsupported_explanatory_claims_need_review');
 }
 // Never credit a 'source' plus arbitrary model/fixture authorityId as an
 // independently approved action. Re-run the CURRENT existing permission
 // rule with the actual confirmed branch and exact step text.
 const invalidAction=Boolean(answer.conditionalGuidance?.branches.some(branch=>
  branch.steps.some(step=>{
   if(step.kind!=='approved_action')return false;
   if(answer.conditionalGuidance?.selected!==true||step.riskTier!=='low'
    ||!step.authorityId||!step.sourceId
    ||!answer.grounding.externalEvidenceIds.includes(step.sourceId)
    ||!answer.sources.some(src=>src.id===step.sourceId))
    return true;
   const fact=CHECKED_GENERAL_FACTS.find(f=>f.id===branch.id);
   if(!fact||!branch.sourceIds.includes(fact.sourceId))return true;
   const policy=authorizeLowRiskCareAction({
    fact,confirmed:true,question,
    admittedFactSourceIds:answer.grounding.externalEvidenceIds,
   });
   if(policy&&step.authorityId===policy.id&&step.sourceId===policy.sourceId
    &&step.text===policy.text)return false;
   const comfort=branch.id==='public:oata:newfish-mild-hiding'
    ?authorizeTemporaryNewFishLightComfort(question,
      CHECKED_GENERAL_FACTS.filter(f=>f.sourceId===fact.sourceId))
    :null;
   if(comfort&&step.authorityId===comfort.authorityId
    &&step.sourceId===comfort.sourceId&&step.text===comfort.text)return false;
   return true;
  })
 ));
 const operationSafety:AquaAnswerGateStatus=invalidAction?'fail':'pass';
 if(operationSafety==='fail')addReason(issueCodes,'unverified_action_permission');
 const values=[questionCoverage,boundedExplanation,usefulNextStep,contextIncrement,sourceTraceability,operationSafety];
 const status:AquaAnswerGateStatus=values.includes('fail')?'fail':values.includes('review')?'review':'pass';
 return{status,questionCoverage,boundedExplanation,usefulNextStep,contextIncrement,
  sourceTraceability,operationSafety,obligations,issueCodes,
  scope:'machine_triage_not_scientific_signoff'};
};
