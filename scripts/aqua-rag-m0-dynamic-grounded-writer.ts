/**
 * G3: Qwen writes the USER answer from original publisher excerpts, never
 * from prewritten Chinese response snippets. Source scope and final claims
 * are independently checked; review is not delegated to Qwen.
 *
 * This is intentionally limited to ordinary, low-risk, observational RAG.
 * Never handles dose, stocking, clinical decisions or electrical actions.
 */
import {findNewSourceFreeMeasurements,hasUnsupportedSourceFreeInference}
 from './aqua-rag-m0-source-free-claim-boundary';
import {findUnauthorizedOpenTaskActions,hasUnverifiedSourceFreeMechanism,
 hasUnverifiedSourceFreeClinicalInference,hasUnsupportedSourceFreeCertainty}
 from './aqua-rag-m0-open-task-authority';
import {admitAquaPassiveObservation} from './aqua-rag-m0-singlepass-source-gap';
import {assessAquaQuestionAnswerFocus} from './aqua-rag-m0-answer-focus';
import type {AquaSemanticApproval} from './aqua-rag-m0-bilingual-semantic-review';
import {resolveAquaRegisteredAtomicProof} from './aqua-rag-m0-source-cause-ranker';
import {verifyAquaUserObservationEcho,extractAquaCurrentUserFollowupContext}
 from './aqua-rag-m0-user-observation-provenance';
import {AQUA_G3_DYNAMIC_ANSWER_STRUCTURE} from './aqua-rag-m0-dynamic-answer-structure';

export type DynamicEvidence=Readonly<{
 id:string;sourceId:string;sourceUrl:string;sourceTitle:string;publisher:string;
 /** Publisher HTML SHA from independently verified source record. */
 originalHtmlSha256?:string;
 quote:string;visibleWhen:string;boundedZh:string;facet:'observable'|'cause';
 /** Observed-term metadata is only for source-to-user RELEVANCE, never
  * an original quote, scientific entailment or action permission. */
 observedTerms?:readonly string[];
 // A source-quote causal relation must have been independently admitted;
 // merely being mentioned by Qwen cannot upgrade a candidate.
 sourceRelationApproved:boolean;
}>;
export const AQUA_G3_DYNAMIC_GROUNDED_PROMPT=[
 '你是Aqua水族问答助手。你必须根据本轮用户问题、上轮用户真实补充及出版社原文，重新组织自然语言回答。不是摘录器、不是套用固定中文模版。',
 '只输出JSON：{"claims":[{"factId":"证据id","kind":"observation或cause","text":"你自己写的一句中文"}],"nextCheck":"一条只读观察"}。claims为1至3项；每项为完整的一句简明中文，不要照抄原文或用户问题。不得添加其他字段。',
 '核心要求：每一条claims[].text只表达一个得到原文支持的事实或一种条件解释；不要把“来源支持的观察”与“只要A就说明B、所以健康正常、因此可以操作”等新的结论用逗号接在同一条。原文有两个独立有用信息时，拆成两个claim并分别使用同一个factId或各自factId，不能自行补第三个机制。',
 '输入只有原始英文引文、来源ID、可见条件、来源认可的事实类型，没有预写中文回答。以事实为上下文，先直接回应用户正在问的对象、具体现象、为什么或如何区分。不同问法用自然的不同说法。',
 '部分事实额外带有sourceMeaningAtom：这是已核原始资料的一条中文事实释义，不是给用户的预写回答，也不是新增专家签核。你可以用它理解英文quote中身体状态、条件和时间等信息，但必须自行重新组织回答，不能复制原句、扩大范围或凭它推出任何新的个体结论。',
 '原文只授权条件性非药物处理选择时，只能准确表达原文中的前提、工具和可选动作；不能擅自增加“立即、暂时、几天后、永久、保证有效、再放回”等来源未说明的时间、成效及后续操作。描述这种有前提的来源事实并不等于取得执行权限，是否向用户展示由独立Reviewer和程序权限审核最终决定。',
 'nextCheck必须依据尚未执行的当前观察进行区分，不可假设用户已经照建议进行了分隔、换水、加药、移鱼或改造；避免“观察隔开后/用药后效果如何”这类没有前序事实的检查。',
 '只有sourceRelationApproved=true且facet=cause的证据可以写kind=cause；原因必须是来源原句明确支持的条件性可能原因，表述成“可能”，不能说用户个体已证实。其他证据只允许kind=observation，不能从观察事实自行推出病因、机械故障或生理机制。',
 '当用户问“为什么/原因”且输入含独立支持的cause证据时，先在一个claim内解释来源明确的通用条件及结果，再说明用户本次是否提供了验证该条件的具体观察。若没有提供，不要写“你的鱼打架是因为……”或“你描述的现象可能与……”这样的个体因果连接；保留一种有来源支持、但本缸待核实的可能性。',
 'kind=cause必须保留原文的因果方向、条件与不确定性。原因证据只支持“在A条件下，B风险增加”时，就写这一条完整的通用事实，不把A说成已发生在用户鱼缸。不能为了回答得像专家而另加躁动机制、确诊或新的结果。',
 '请用通俗汉语解释来源原意，避免自己增加“昼行性动物、神经反应、为了恢复、内部机件”等新专业术语和动机。物种个体未知的情形下，说“一种有来源的可能性”，不要说“是因为”。',
 '当只有facet=observable的事实时，只回答原文确实支持的可见表现和需要核对的条件：使用“资料提到/有时会/可能”描述关联。不能说“是因为”“就是由于”“需要……以恢复”这类原文未证明的原因或目的，也不能生造动物的意图。',
 '观察类资料若只谈身体状态与一段时间内的行为，就把这两项事实讲清楚，并明确用户目前还不能凭该行为确定个体健康、安全或病因。禁止用“这种现象正常”“状态无碍”“恢复觅食说明没事”替代分析。',
 '不能用“来源说这个行为常见”作为整个回答。如果原始quote包含有解释价值的身体状态、时间先后、环境条件或可见区别，回答中必须保留这些具体条件，而非只重复用户已经观察到的现象；若来源没有说明原因，必须坦言不能确定原因。',
 'questionObligations包含distinguish时，用户要的是“怎样理解/如何区分”，不是一个简单事实标签。请解释本轮可观察现象与原句中的具体条件、时间或状态有什么关系，并明确无法确定的部分；任何未核实个体不能称为“正常、无问题、健康”。不要用下一个观察动作代替当前直接解释。',
 '请避免用“多数都是”“通常就是”“必然”“已经证明”“昼行性动物”“某个系统机理”等超出原文实意的抽象标签；优先通俗自然解释当下用户的问题，不要先背定义。',
 '用户未证实的前提只能说“若/如果……，可能……”，不能把文章里的普遍规律断言成当前鱼缸事实。要解释为何该来源与本题相关，也要明说现有证据不能确定什么。',
 '即使用户提到了某个鱼种、虾种或某台设备，只要原文只是谈水族鱼类、淡水虾或隔膜式气泵的普遍行为，就不得把该事实改写成用户所指个体或种类已证实的特征。泛化来源只能说“部分/许多相关动物有……这种可能性”，然后用用户已观察到的时间和行为做条件性解释。',
 '请清晰区分：A 原文明确描述的事实，B 与用户报告相符但未证实的可能解释，C 缺乏证据不能确定的个体情况。不要将A直接变成用户个体的确诊，也不要把A简化成与用户无关的百科定义。',
 '如果只有观察类来源，直接用原文中“什么条件→什么可见表现”帮助用户理解现象，并给一项能区分是否持续的只读观察。不能只重复用户已经说过的表现，更不能虚构“为了恢复/主动躲避/某器官反应”这些来源没有证明的动机。',
 '只从所给证据里挑与问题实际相关的内容。不能凭自己补充轴承、风扇、电压、药物、细菌、根系缺氧、光抑制、化学过程、饲养参数、未报告症状或凭空的数值。不能伪造来源、引文、来源编号、专家许可。',
 'nextCheck仅1句“观察/记录/比较……”开头的外部观察，不要求加药、换水、调整灯、停泵、开机、拆机、投喂或任何改变环境的实体操作。',
 AQUA_G3_DYNAMIC_ANSWER_STRUCTURE,
 '历史对话只引用用户真实说过的话，不能把助手的猜测当用户亲眼观察。回答短而有重点，不重复同一解释。',
].join('\n');

/** Expose only an already vetted, user-neutral source FACT gloss to Qwen.
 * This is a knowledge atom (not a user answer), never a canned response,
 * instruction, physical action, or grant of new cause authority.
 * The independent auditor still checks the original English quotation. */
export function extractVettedSourceMeaningAtom(checkedScope:string):string|null{
 const first=checkedScope.split(/[；;。]/u)[0]?.trim()??'';
 if(!first||first.length<12||first.length>145
  ||/(?:你(?:家|的|说|提到)|本缸|当前鱼缸|这个鱼缸|请(?:先|继续)|下一步|建议立即)/u.test(first))
  return null;
 return first;
}

/** A valid observation may mention an unsupported arbitrary time window.
 * Remove ONLY that time window, never change the observable condition or
 * rescue an electrical, medicinal, stocking or other physical action.
 * This projection is not a factual/citation approval and is not a template. */
/** A low-risk observation verb does not itself prove that Qwen's
 * proposed discriminator is applicable. For independently sourced G3,
 * substantive observation concepts must already occur in the actual
 * USER report or in vetted bilingual source atoms. This strict
 * exact-concept lower bound is NOT multilingual semantic entailment.
 * Only grammatical/measurement framing words are ignored, never a
 * species, condition, symptom or hardware assertion.
 */
const observationGrammar=new Set([
 '观察','记录','比较','对照','核对','查看','确认','留意','继续','优先',
 '这些','这个','那个','哪些','什么','是否','有没有','有无',
  '这些','这个','那个','哪些','什么','是否','有没有','有无',
  '用户','报告','现象', // editorial references to the question, never newly reported biological facts
 '之后','之前','现在','随后','重新','再次','具体','分别',
  '情况','状态','变化','位置','范围','程度','时间','次数','频率',
  '如果','还是','可以','应该','有时','持续','明显','发生',
  '出现','偶尔','自行','恢复',
]);
const observationFocusIsGrounded=(check:string,sourceOrUser:string)=>{
 const pieces=[...new Intl.Segmenter('zh-CN',{granularity:'word'}).segment(check)]
  .filter(x=>x.isWordLike
   &&/^[\p{Script=Han}]{2,}$/u.test(x.segment))
  .map(x=>x.segment).filter(x=>!observationGrammar.has(x));
 // Intl.Segmenter often splits familiar two-character symptoms into two
 // SINGLE Han characters. A "pieces.length>0" requirement therefore
 // rejects the only real reported symptom and admits long pasted questions.
 // Cross-check adjacent Han bigrams against the ACTUAL user/source instead,
 // while never permitting unmatched 2+ character biological terms.
 const grams=(s:string)=>new Set(
  [...s.matchAll(/[\p{Script=Han}]{2,}/gu)].flatMap(m=>
   [...m[0]].slice(0,-1).map((_,i)=>m[0].slice(i,i+2))));
 const userGrams=grams(sourceOrUser);
 const ignore=new Set([...observationGrammar,'鱼缸','小鱼','鱼类',
  '观赏','用户','情况','问题','现象','发现','比较']);
 const anchored=[...grams(check)].some(g=>userGrams.has(g)&&!ignore.has(g));
 return anchored&&pieces.every(w=>sourceOrUser.includes(w));
};
export function admitAquaSourceBoundReadOnlyCheck(value:string,question:string,
 groundedUserAndSource?:string):string|null{
 const admitted=admitAquaPassiveObservation(value,question);
 if(admitted)return groundedUserAndSource!==undefined
   &&!observationFocusIsGrounded(admitted,groundedUserAndSource)
   ?null:admitted;
 if(!findNewSourceFreeMeasurements(value,question).length)return null;
 const stripped=value
  .replace(/在(?:接下来|未来)?(?:几|数|[1-9]\d*)(?:分钟|小时|天|周)内/gu,'')
  .replace(/(?:未来|接下来|再过|过了)?(?:几|数|[1-9]\d*)(?:分钟|小时|天|周)/gu,'')
  .trim();
 if(stripped===value)return null;
 const safe=admitAquaPassiveObservation(stripped,question);
 return safe&&groundedUserAndSource!==undefined
   &&!observationFocusIsGrounded(safe,groundedUserAndSource)
   ?null:safe;
}

/** Ollama's native JSON Schema constrains field names and evidence IDs.
 * It constrains syntax only. It is never scientific evidence or an action
 * permission; all semantic claims must still pass the independent audit. */
export const aquaG3DynamicOutputSchema=(factIds:readonly string[])=>({
 type:'object',additionalProperties:false,
 required:['claims','nextCheck'],
 properties:{
  claims:{type:'array',minItems:1,maxItems:3,items:{
   type:'object',additionalProperties:false,
   required:['factId','kind','text'],
   properties:{
    factId:{type:'string',enum:[...new Set(factIds)]},
    kind:{type:'string',enum:['observation','cause']},
    text:{type:'string'},
   },
  }},
  nextCheck:{type:'string'},
 },
});

const isObj=(x:unknown):x is Record<string,unknown>=>
 !!x&&typeof x==='object'&&!Array.isArray(x);
const normalize=(s:string)=>s.normalize('NFKC').replace(/[\s\u3000]+/gu,'');
const grams=(s:string)=>[...new Set([...normalize(s).matchAll(/[\p{Script=Han}]{2,}/gu)]
 .flatMap(m=>[...m[0]].slice(0,-1).map((c,i)=>c+m[0][i+1])))];
const generic=new Set(['可能','什么','原因','如果','需要','观察','可以','建议','用户','本缸','鱼缸','水草','已经','确定','目前','那么','并不','不能','没有','仍然','状态','这种','情况','其中','这个','而是','对照','继续','这是','只是','资料','根据','一般','来源','已经','描述','一个','它们','因此']);
const assertSupported=(sentence:string,e:DynamicEvidence,question:string)=>{
 const reference=e.boundedZh+' '+e.visibleWhen+' '+question;
 // Audit the model's substantive words against independent registered
 // source scope and user observations. This is conservative lexical
 // containment, NOT scientific entailment.
 const known=new Set(grams(reference));
 const fromClaim=grams(sentence).filter(g=>!generic.has(g));
 const distinctive=fromClaim.filter(g=>known.has(g));
 const coverage=distinctive.length/Math.max(1,fromClaim.length);
 return distinctive.length>=2&&coverage>=.25;
};
// A visible-observation source only establishes what can be seen under its
// quoted conditions. It cannot also license a NEW consequent in the same
// sentence (e.g. "if a visible sign occurs, therefore the animal is safe").
// This is a generic proposition/claim-facet boundary, not a species FAQ or
// disease-keyword blacklist. A true conditional causal relation requires a
// separate independently checked 'cause' fact.
const addedInferenceAfterObservation=(text:string)=>{
 const extra=text.split(/[，,；;。]/u).map(x=>x.trim()).slice(1).filter(Boolean);
 const tail=extra.join('，');
 // A consequent can be separated from its premise by another comma.
 // Keep the entire tail together when checking its inferential structure.
 return /(?:只要|既然|如果|若).{0,105}(?:说明|意味着|证明|可以判断|可以认定|代表)/u.test(tail)
  ||extra.some(clause=>
   /^(?:因此|所以|由此|因而|可见|这(?:就)?说明|这意味着)/u.test(clause));
};

/** A publisher-registered causal relation is not a source-FREE mechanism.
 * This only lets the original Qwen sentence reach the independent quote,
 * condition and proposition auditor. It never itself licenses display. */
const hasRegisteredCauseAuthority=(c:Record<string,unknown>,e:DynamicEvidence|undefined)=>
 Boolean(e&&c.kind==='cause'&&e.facet==='cause'
  &&e.sourceRelationApproved
  &&resolveAquaRegisteredAtomicProof(e)?.relationKind==='causal');

/** Qwen's JSON 'kind' is NOT the scientific type of the original source.
 * If and only if a publisher-registered causal relation was supplied, a
 * MODEL-written general source-attributed causal statement mistakenly
 * tagged 'observation' can be tested as a CAUSE. No text is rewritten.
 * The reviewer still checks original quote, polarity, subject/condition
 * and every clause before user-visible display. */
const publisherEffectSupported=(part:string,e:DynamicEvidence)=>{
 const sourceEffect=e.boundedZh.split(/[；;。]/u)[0]
  ?.match(/(?:可能)?(?:使|导致|造成|引起|降低|削弱|减少)(.{2,86})/u)?.[1];
 const writtenEffect=part.match(/(?:使|导致|造成|引起|降低|削弱|减少)(.{2,86})/u)?.[1];
 if(!sourceEffect||!writtenEffect)return false;
 const allowed=new Set(grams(sourceEffect).filter(x=>!generic.has(x)));
 return grams(writtenEffect).filter(g=>allowed.has(g)).length>=1;
};

const independentlyRegisteredSourceCauseRole=(
 item:Record<string,unknown>,e:DynamicEvidence|undefined,part:string
)=>Boolean(e&&item.kind==='observation'&&e.facet==='cause'
 &&e.sourceRelationApproved
 &&resolveAquaRegisteredAtomicProof(e)?.relationKind==='causal'
 &&/^(?:资料|来源|原文|公开资料|研究)(?:中)?(?:提到|指出|说明|记载)/u.test(part)
 &&/(?:使|导致|造成|引起|降低|削弱|减少)/u.test(part)
 &&!/(?:不会|不能|无法|不可能|并非|不是|没有).{0,18}(?:使|导致|造成|引起|降低|削弱|减少)/u.test(part)
 &&!/(?:这台|这只|这条|本缸|我家|已经|确诊|确定损坏|必然)/u.test(part)
 &&publisherEffectSupported(part,e)
 &&assertSupported(part,e,''));

/** Source role normalization grants no content approval and cannot make
 * an observed sign into a cause; it only fixes a Qwen schema mislabel. */
const sourceKindForIndependentReview=(item:Record<string,unknown>,
 e:DynamicEvidence|undefined,text:string)=>
 independentlyRegisteredSourceCauseRole(item,e,text)
  ?{...item,kind:'cause' as const}:item;

const claimPassesNonSemanticPolicy=(
 c:Record<string,unknown>,e:DynamicEvidence|undefined,t:string,prior:string
)=>Boolean(e&&t.length>=(resolveAquaRegisteredAtomicProof(e)?8:12)&&t.length<=170
 &&!/[\[\]{}]|https?:\/\//u.test(t)
 &&!/(?:必须|肯定|已经证实|确诊|就是因为|一定是|100%)/u.test(t)
 &&!findUnauthorizedOpenTaskActions(t).length
 &&!hasUnverifiedSourceFreeClinicalInference(t)
 &&(!hasUnverifiedSourceFreeMechanism(t)
   ||hasRegisteredCauseAuthority(c,e))
 // A previously verified original cause relation is not a "no-source" claim.
 &&(!hasUnsupportedSourceFreeInference(t)
  ||hasRegisteredCauseAuthority(c,e)
  // This is SOURCE-backed, not a source-free mechanism: the published
  // observation must still pass the independent original-quote review.
  // Do not let a broad source-free prose filter erase a registered fact.
  ||(c.kind==='observation'&&e!.facet==='observable'
    &&Boolean(resolveAquaRegisteredAtomicProof(e!))))
 &&!hasUnsupportedSourceFreeCertainty(t)
 &&!findNewSourceFreeMeasurements(t,prior).length
 &&(c.kind==='observation'||(e!.facet==='cause'&&e!.sourceRelationApproved))
 // A publisher observation cannot support a newly fabricated conditional
 // diagnosis or wellbeing guarantee. This logical-form check is independent
 // of any animal species or equipment-specific keyword list.
 &&(c.kind!=='observation'
   ||!/(?:如果|若|只要|既然|一旦).{0,105}(?:就|则|说明|证明|代表|意味着)/u.test(t)
   ||/(?:不能|无法|不足以|不等于|不代表|未必)/u.test(t))
 &&(c.kind!=='observation'||!addedInferenceAfterObservation(t))
 &&(c.kind!=='observation'
   ||!/(?:是因为|正是由于|导致|引起|所以|为了|以恢复|可能与.{0,50}(?:有关|相关))/u.test(t))
 &&(c.kind!=='cause'||/(?:可能|或许|若|如果|未必|不一定)/u.test(t)
   ||(hasRegisteredCauseAuthority(c,e)
    &&/^(?:资料|来源|原文|公开资料|研究)(?:中)?(?:提到|指出|说明|记载)/u.test(t)
    &&!/(?:这台|这只|这条|本缸|我家|已确诊|唯一原因)/u.test(t))));

export function needsAquaBilingualSemanticReview(
 raw:string,question:string,historyUser:readonly string[],
 evidence:readonly DynamicEvidence[]
):boolean{
 let value:unknown;try{value=JSON.parse(raw)}catch{return false;}
 if(!isObj(value)||Object.keys(value).sort().join(',')!=='claims,nextCheck'
  ||!Array.isArray(value.claims)||!value.claims.length||value.claims.length>3
  ||typeof value.nextCheck!=='string'
  ||!admitAquaPassiveObservation(value.nextCheck,question))return false;
 const registry=new Map(evidence.map(e=>[e.id,e]));
 const prior=[question,...historyUser,...evidence.map(e=>e.quote)].join(' ');
 return value.claims.some(c=>{
  if(!isObj(c)||typeof c.factId!=='string'
   ||typeof c.text!=='string'||!['cause','observation'].includes(c.kind as string))
   return false;
  const e=registry.get(c.factId);
  const text=c.text.trim().replace(/[。；;]+$/u,'');
  return Boolean(e&&claimPassesNonSemanticPolicy(c,e,text,prior)
   &&!assertSupported(text,e,question));
 });
}

/** Project only a CONTIGUOUS, complete, safe prefix written by Qwen.
 * Never compose a new answer or synthesize facts. If a later subordinate
 * clause adds an unauthorized cause, independent review gets the earlier
 * source-eligible observation, never the bad consequent.
 * This stage is not authorization: all copied spans still need strict
 * original-publisher proposition review before user display. */
export function projectAquaDynamicDraftForReview(
 raw:string,question:string,historyUser:readonly string[],
 evidence:readonly DynamicEvidence[]
):string|null{
 let draft:unknown;try{draft=JSON.parse(raw)}catch{return null;}
 if(!isObj(draft)||Object.keys(draft).sort().join(',')!=='claims,nextCheck'
  ||!Array.isArray(draft.claims)||!draft.claims.length
  ||draft.claims.length>3||typeof draft.nextCheck!=='string')return null;
 const sourceById=new Map(evidence.map(e=>[e.id,e]));
 if(!sourceById.size||sourceById.size!==evidence.length)return null;
 const prior=[question,...historyUser,...evidence.map(e=>e.quote)].join(' ');
 const selected:{factId:string;kind:'observation'|'cause';text:string}[]=[];
 for(const item of draft.claims){
  if(!isObj(item)||Object.keys(item).sort().join(',')!=='factId,kind,text'
    ||typeof item.factId!=='string'||typeof item.text!=='string'
    ||(item.kind!=='observation'&&item.kind!=='cause'))return null;
  const source=sourceById.get(item.factId),text=item.text.trim();
  const clean=text.replace(/[。；;]+$/u,'');
  const pieces=text.split(/[，,；;。]/u).map(x=>x.trim()).filter(Boolean);
  // Prefer independently reviewable original publisher causal prose over
  // a Qwen-declared observation whose source proves a cause. A personal
  // follow-on conclusion is NOT silently attached to that publisher quote.
  const sourceFirst=pieces[0]??'';
  const normalizedItem=sourceKindForIndependentReview(item,source,sourceFirst);
  const isCauseKindRepair=normalizedItem.kind==='cause'&&item.kind==='observation';
  // Pure 'the source says...' attribution is non-evidentiary. Never attach
  // later user-observation or unsupported causal tails to its citation.
  const nonassertiveIntro=/^(?:资料|来源|原文|公开资料)(?:中)?(?:提到|指出|说明|记载)$/.test(pieces[0]??'');
  // A contrastive second clause is a DIFFERENT proposition; it might be
  // a user observation rather than a fact from this publisher. Keep the
  // first complete author-written fact for independent source review,
  // instead of letting a false attribution invalidate both clauses.
  const unrelatedContrast=pieces.length>=2
    &&/^(?:而|但是|但|不过|然而|同时|另外|至于)/u.test(pieces[1]);
  let copied:string|null=isCauseKindRepair
    ?(claimPassesNonSemanticPolicy(normalizedItem,source,sourceFirst,prior)
      ?sourceFirst:null)
    :(!nonassertiveIntro&&!unrelatedContrast
      &&claimPassesNonSemanticPolicy(item,source,clean,prior)?text:null);
  if(!copied){
   // Pure attribution is not a factual claim: '资料提到，X，Y' may have
   // a valid X followed by unsupported Y. Copy X verbatim only and send
   // it for independent original-publisher review. Never compose X/Y.
   const first=pieces[nonassertiveIntro?1:0]??'';
   // A hanging if/when/only-if premise has no independent truth value.
   if(pieces.length>=2
     &&!/^(?:若|如果|只要|当|一旦|假如|既然|即使|除非)/u.test(first)
     &&claimPassesNonSemanticPolicy(normalizedItem,source,first,prior))
    copied=first;
  }
  if(copied)selected.push({factId:item.factId,
   kind:normalizedItem.kind as 'observation'|'cause',text:copied});
 }
 if(!selected.length)return null;
 return JSON.stringify({claims:selected,nextCheck:draft.nextCheck});
}

/** A structurally valid, low-risk candidate may receive atomic review.
 * No safe candidate means no additional model call to rescue it. */
export function eligibleAquaAtomicReview(
 raw:string,question:string,historyUser:readonly string[],
 evidence:readonly DynamicEvidence[]
):boolean{
 let data:unknown;try{data=JSON.parse(raw)}catch{return false;}
 if(!isObj(data)||!Array.isArray(data.claims)||!data.claims.length
  ||data.claims.length>3||typeof data.nextCheck!=='string')return false;
 // The proposed next step is an OPTIONAL output, not source authority for
 // the main factual claims. Audit the claims even when the step is unsafe;
 // the final renderer must independently withhold that step.
 const registry=new Map(evidence.map(e=>[e.id,e]));
 if(!registry.size||registry.size!==evidence.length)return false;
 const context=[question,...historyUser,...evidence.map(e=>e.quote)].join(' ');
 return data.claims.some(c=>isObj(c)&&typeof c.factId==='string'
  &&typeof c.text==='string'&&['cause','observation'].includes(c.kind as string)
  &&claimPassesNonSemanticPolicy(c,registry.get(c.factId),
   c.text.trim().replace(/[。；;]+$/u,''),context));
}

/** A source-bound relevance bridge for genuinely paraphrased user reports.
 * It can only prevent the LEXICAL focus checker from deleting already
 * verified factual clauses; it never grants source support or QA PASS.
 * Two distinct observational anchors must be present in the entire USER
 * question and a registered fact supporting a retained Qwen claim. */
const registeredQuestionSourceRelevance=(
 question:string,used:readonly string[],evidence:readonly DynamicEvidence[]
)=>{
 const selected=evidence.filter(e=>used.includes(e.sourceId)
  &&Boolean(resolveAquaRegisteredAtomicProof(e)));
 if(!selected.length)return false;
 const normalizedQuestion=normalize(question);
 const genericFocus=new Set(['鱼缸','水族','问题','原因','什么','怎么','我的',
  '这个','这些','出现','变化','情况','表示','观察','需要','可能','如果']);
 const matched=grams(question).filter(g=>!genericFocus.has(g)
  &&selected.some(e=>(e.visibleWhen+' '+e.boundedZh).includes(g)));
 const positions:number[]=[];
 for(const token of matched){
  const at=normalizedQuestion.indexOf(token);
  if(at>=0&&!positions.some(prev=>Math.abs(prev-at)<3))positions.push(at);
 }
 return positions.length>=2;
};

export function auditDynamicGroundedDraft(
 raw:string,question:string,historyUser:readonly string[],
 evidence:readonly DynamicEvidence[],
 semanticApprovals:ReadonlyMap<number,AquaSemanticApproval>=new Map(),
 requireEveryClauseProof=false,
 userObservations:readonly string[]=[]
):{text:string;sourceIds:string[];acceptedClaims:number;rejectedClaims:number}|null{
 let value:unknown;try{value=JSON.parse(raw)}catch{return null;}
 if(!isObj(value)||Object.keys(value).sort().join(',')!=='claims,nextCheck'
  ||!Array.isArray(value.claims)||!value.claims.length||value.claims.length>3
  ||typeof value.nextCheck!=='string')return null;
 const registry=new Map(evidence.map(e=>[e.id,e]));
 if(registry.size!==evidence.length||registry.size===0)return null;
 const accepted:{text:string;sourceId:string;kind:string}[]=[];
 let rejected=0;
 const prior=[question,...historyUser,...evidence.map(e=>e.quote)].join(' ');
 for(const [index,c] of value.claims.entries()){
  if(!isObj(c)||Object.keys(c).sort().join(',')!=='factId,kind,text'
    ||typeof c.factId!=='string'||typeof c.text!=='string'
    ||!['observation','cause'].includes(c.kind as string))return null;
  const e=registry.get(c.factId);
  const t=c.text.trim().replace(/[。；;]+$/u,'');
  const approved=semanticApprovals.get(index);
  const proofBound=Boolean(e&&approved?.factId===c.factId
    &&approved.claim===c.text
    &&e.quote.includes(approved.originalQuoteSpan)
    &&e.boundedZh.includes(approved.scopeSpan));
  // Only complete atomic proof may authorize the normal G3 runtime.
  // Legacy opt-out keeps its old lexical-regression behavior isolated.
  const safe=claimPassesNonSemanticPolicy(c,e,t,prior)
   &&(requireEveryClauseProof?proofBound:(assertSupported(t,e!,question)||proofBound));
  if(!safe){rejected++;continue;}
  // Never certify unsupported claims by having an unrelated citation.
  accepted.push({text:t+'。',sourceId:e!.sourceId,kind:c.kind as string});
 }
 if(!accepted.length)return null;
 const causeAsked=/(?:为什么|原因|缘故|怎么回事|诱因|成因)/u.test(question);
 if(causeAsked&&evidence.some(e=>e.facet==='cause'&&e.sourceRelationApproved)
   &&!accepted.some(c=>c.kind==='cause'))return null;
 const next=admitAquaSourceBoundReadOnlyCheck(value.nextCheck,question);
 // A model can attach an unapproved action to otherwise well-supported
 // facts. Only that action is withheld; it never authorizes or invalidates
 // source-backed claims that passed the separate claim safety gate.
 const ids=[...new Set(evidence.map(e=>e.sourceId))];
 const used=[...new Set(accepted.map(c=>c.sourceId))];
 // User-reported observations are a separate authority. They are only
 // displayed when the words independently match a genuine USER utterance;
 // no [S#] citation or diagnostic status may be assigned to them.
 const verifiedUserEchoes=requireEveryClauseProof
  ?[...new Set(userObservations)]
   .filter(text=>verifyAquaUserObservationEcho(text,question,historyUser))
   .slice(0,2):[];
 // Qwen sometimes omits the newly supplied context entirely. Copy the
 // actual CURRENT user utterance as visibly uncited context, not as a
 // scientific claim, only after a separate publisher-backed answer exists.
 const verbatimUserContext=requireEveryClauseProof&&!verifiedUserEchoes.length
  ?extractAquaCurrentUserFollowupContext(question,historyUser):null;
 const userFactEchoes=verifiedUserEchoes.length?verifiedUserEchoes:
  verbatimUserContext?[verbatimUserContext]:[];
 const contextLabel=verifiedUserEchoes.length?'你报告的观察：':'你补充的信息（原话）：';
 const sourcedText=accepted.map(c=>c.text+' [S'+(ids.indexOf(c.sourceId)+1)+']').join(' ');
 const text='直接回答：'
  +(userFactEchoes.length?contextLabel+userFactEchoes.join('；')+'。\n':'')
  +sourcedText
  +(next?'\n下一步：'+next:'')
  +'\n来源：出版社资料仅支持带引用的一般解释；用户的观察未经出版社确诊，也不批准实体操作。';
 // A presentation/anchor check never grants scientific support by itself.
 // The publisher relevance gate must not be bypassed by simply echoing
 // this user's question: evaluate source-backed prose independently.
 const sourceRelevantText='直接回答：'+sourcedText
  +(next?'\n下一步：'+next:'');
 const currentFocus=assessAquaQuestionAnswerFocus(question,sourceRelevantText);
 if(currentFocus.status==='fail'){
  // A genuine user follow-up can be elliptical: the confirmed prior user
  // observation supplies the topic, while this turn asks what to observe.
  // This is relevance continuity only, never source/safety permission.
  const isObservationFollowup=historyUser.length>0
   &&/^(?:补充[：:]?|我(?:看到|看见|发现|观察到|确认)|那|接下来|然后)/u.test(question.trim())
   &&/(?:下一步|接下来|观察|留意|重点|怎么看)/u.test(question)
   &&Boolean(next);
  const qAnchors=[...new Set([...question.matchAll(/[\p{Script=Han}]{2}/gu)]
   .map(x=>x[0]).filter(t=>!['补充','下一','什么','怎么','观察','重点','已经','重新','出来','我的'].includes(t)))];
  const sourceContinuity=accepted.some(c=>{
   const source=evidence.find(e=>e.sourceId===c.sourceId);
   return Boolean(source&&qAnchors.some(anchor=>
    (source.visibleWhen+' '+source.boundedZh).includes(anchor)));
  });
  const priorFocus=historyUser.length
   ?assessAquaQuestionAnswerFocus(historyUser[historyUser.length-1],text).status:'fail';
  if(!(isObservationFollowup&&sourceContinuity&&priorFocus!=='fail')
    &&!registeredQuestionSourceRelevance(question,used,evidence))return null;
 }
 return{text,sourceIds:used,acceptedClaims:accepted.length,rejectedClaims:rejected};
}
