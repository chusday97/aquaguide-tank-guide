/**
 * A single generation for an aquarium question with NO independently admitted
 * source. Such an answer is necessarily "unverified general guidance", NOT
 * RAG evidence, professional review, diagnosis, or action authority.
 *
 * The model may propose CONDITIONAL possibilities, not assign a cause to an
 * individual aquarium. Each possibility is kept only if its companion
 * observation is read-only. No second LLM call is justified by a rejected
 * draft: safe clauses may be projected independently.
 */
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';
import {classifyAquaClaimEvidence} from './aqua-rag-m0-claim-evidence-tier';
import {reviewAquaUnverifiedCausalClaim,reviewAquaUnverifiedExplanatorySentence} from './aqua-rag-m0-causal-claim-review';
import {assessAquaQuestionAnswerFocus,extractAquaQuestionFocus} from './aqua-rag-m0-answer-focus';
import {hollowCheck} from './aqua-rag-m0-universal-answer-quality';
import {findNewSourceFreeMeasurements} from './aqua-rag-m0-source-free-claim-boundary';
import {hasUnsupportedSourceFreeInference} from './aqua-rag-m0-source-free-claim-boundary';
import {
  findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,
  hasUnverifiedSourceFreeClinicalInference,  hasUnverifiedSourceFreeMechanism,
} from './aqua-rag-m0-open-task-authority';

export const AQUA_SINGLEPASS_SOURCE_GAP_PROMPT=[
 '你是Aqua专业水族问答助手，用户提出了水族问题，但本次RAG没有找到能够直接支持成因解释的已核验原文。',
 '目标是自然回答，不要只说「无法判断」或者反复让用户补充资料。不要冒充检索到的事实、来源、病因或操作许可。',
 '只输出JSON对象，恰好字段questionAnchor,directAnswer,possibilities,nextCheck,followUp。',
 'questionAnchor：原问题连续原文；directAnswer：80-220字，用温和专业的资深水族顾问语气直接回答用户问题、解释最可能的2-3个原因方向与区分要点。不能认定无疾病或保证绝对安全。',
 'possibilities：普通事实/习性或日常常识已经能直接回答时使用[]，不要硬凑病因或可见情况；真正需要辨别的现象才选1-2条有依据的条件区别，每项situation,possibility,whatToCheck。', 'situation：用户能直接看见的区别，如形态、位置、出现时机、是否持续；possibility：一般知识中的待核验解释方向（不是当前用户鱼缸诊断，不能说“肯定/一定/就是”）；whatToCheck：唯一与本种可能性有对应关系的只读观察。',
 '回答焦点对齐：用户输入中的问题焦点是“所问对象+特定现象或状态+想了解的原因/判断/观察”，directAnswer必须先针对完整焦点解释，不能只讲该对象的泛知识，也不能只让用户观察而不回答。可能性中的条件和区分依据同样必须属于该现象；不把现象换成另一个相关问题。',
 '输出前检查directAnswer是否真正回应用户问题焦点，而不是重复问题原文或套用“还不能判断”；一般原因可以说成未核实的可能性，个体病因不能冒充事实。',
 'nextCheck：30字以内，真正可做的一项只读对照；followUp固定为null。',
 '观察时不得为了验证而开启/关闭/重启水泵、过滤、增氧或照明；只观察设备当前正常运行中的自然变化。用户只问水面、水体、植物或设备时，不要引入她未报告的鱼体异常或病原推测。',
 '没有已核实来源，不补数值、时间阈值、剂量、温度参数或病原化学机制；不能说某个物理机制“属于正常”，不能凭水清澈保证没有污染风险。',
 '不允许给出加药/盐浴/化学除藻、混养/转缸、改变水温/光照、换水比例、拆装电器、断开或接通设备等实体操作建议；即使用户请求，也只能指出还缺少独立操作审批。',
 '鱼病/急症不自诊病名或保证正常；设备问题只观察正在正常运行时的外部水流、气泡位置和持续性，绝不能要求停泵、停止增氧、断电、开盖、拆卸、测试密封圈或改变喂食来验证假设。',
 '没有本题来源时，用“可能与……有关”并给可见区分，不说“通常不是病害/一般不是急症/属于常见习性/多半由某机制引起”；不要编造繁殖内部阶段、物种专有行为或设备故障部件。',
 '来源未审核的可能性在用户界面会明示“模型一般假设，未被RAG核验”，绝不应被当作科学事实；语言简洁、不要套路化。',
 '如果用户本轮补充了自己的观察（如只在一处出现、明确没有某现象），优先回应这项新证据，不能把用户明确没看到的情形当作已发生，也不能重复上一轮所有可能性。'
].join('\n');

// Category-level clinical symptom guidance: no disease-specific canned
// response, no self-issued treatment rights and no source fabrication.
export const AQUA_UNVERIFIED_SYMPTOM_PROMPT=[
 '你是Aqua水族养护对话助手，面向第一次养鱼的普通人，不是给专家写病例摘要。本轮没有可信RAG原文，不能凭模型常识编造病因。像一个耐心、清楚、负责任的养护顾问：先给用户一个听得懂的判断，再说现在能安全观察什么。',
 '只输出JSON对象，必须正好五项：questionAnchor,directAnswer,possibilities,nextCheck,followUp。不要在文本中暴露审核术语、JSON字段名、内部知识状态或模型流程。',
 'questionAnchor为原问题连续原文。directAnswer用两句、合计约35-75字：先说出用户报告的具体变化有什么值得关注的地方，再指出最有区分价值的可见观察或危险信号。不要要求第二句固定写“不能据此断定原因”，不能把免责声明当作直接解释。如果没有可核验的具体病因，绝不造因果；证据缺口单独交给来源说明，不要放在结论开头。',
 'possibilities：优先给2条互不重复、用户从缸外就能看到区别的“如果…就重点看…”分支，每条有situation、possibility、whatToCheck。它们是可观察的情况，不必硬凑两种病因。situation是一件看得见的区别（是否能自己恢复、是否反复、多条鱼是否也这样等通用维度，仅在本题有关时选用）。当没有直接原文支持时，possibility只能写清这是不同的排查方向、具体原因待核实，绝不写氨氮、内耳、神经、鱼鳔、寄生虫等未经核对的专业因果。whatToCheck像对新手说话，说明要看什么现象、如何记录，不写专业缩略语。',
 'nextCheck以观察/记录开头，不超过35字，给“一眼能看、一句话能复述”的唯一优先观察；不要仅说“记录形态、位置、频率”等抽象词，要指回用户报告的实际表现。followUp=null。全回答简短，不超过330字。',
 '语言规则：先白话再专业（只有具备可引用原文才允许专业机制）；句子要短，每句尽量只说一件事；优先“有没有自己翻回来、是否一直这样、其他鱼有没有同样表现”等可亲眼确认的词，避免“临床体征、排查方向、神经系统、氨氮等物质累积”的未核机制与官样措辞。不要用“不是病因概率排名”“仅作外观区分”等内部工作流词。',
 '绝不能猜疾病名称、寄生虫/真菌/细菌或水质致病机理；不能增加用户没报过的拒食、烂鳍、出血等事实。未报告的症状只能写成「尚未确认」，绝不能写「没有、未出现、不存在」。只有条件句可列假设表现。',
 '不能生成药物、盐浴、抓鱼、擦鱼、隔离、停泵、停供氧、断电、调整照明/温度、换水方案或其他实体操作。明确是观察题，别输出大段操作限制。',
 '呼吸困难、无法维持正常姿态、持续无法自行翻正、迅速恶化属于急需关注的危险信号；用户已报告的异常必须在首句承认，不能以「如果以后出现同一个现象」代替严重程度判断。只有用户确实说过时才认为已发生，其他危险信号是条件，不是新增个体事实。',
 '用户只有一句症状、没有问号，也要先说它意味着什么、为什么值得注意，以及眼下最有帮助的一项观察。不要把“不能确定原因”当成回答，不要强迫补资料或先问一堆问题。',
 '若用户以「补充/我观察到」确认了新事实，要优先承认这一事实并结合前文回答下一步；不得把刚确认的情况再次列成互斥的待选择分支。'
].join('\n');

export const isDescriptiveAnimalSymptomQuestion=(question:string)=>{
 // 鱼缸 only names the aquarium environment: it is not an animal
 // symptom report. Otherwise "鱼缸里的水草叶子变黄" is misrouted to fish
 // disease triage and produces irrelevant emergency fish guidance.
 const animal=/(?:鱼(?!缸)|虾|鳍|鳃|体表|身上|鱼身|鱼体|虾体)/u.test(question);
 const signPattern=/(?:白点|红点|黑点|黄点|白斑|红斑|黑斑|黄斑|紫斑|斑点|斑块|斑片|絮状|白絮|腐烂|烂鳍|破损|破裂|裂口|翘起|竖起|竖鳞|立鳞|松鳞|红肿|肿胀|溃烂|溃疡|出血|擦缸|蹭缸|发炎|异常|变色|变薄|起皮|失衡|缩鳍|拒食|(?:突然|最近|一直).{0,8}不吃|(?:鱼|虾).{0,5}不吃(?:饲料|东西|食物)|趴底|一动不动|不动|鼓起|鼓肚|膨大|凸眼|凸出|凸起|突出|呼吸.{0,5}(?:急|快|困难|异常|不畅)|浮头|喘气|蒙眼|发白|发红|发黑|发黄|变白|变红|变黑|变黄|(?:翻肚|肚皮朝上|仰躺|侧翻|侧躺|侧卧|横躺|倒游|倒着游|倒栽|翻过来|翻转|打转|游不稳|游姿歪斜|无法翻正|翻身困难))/u; const cannotSelfRight=/(?:无法|不能|没法).{0,8}(?:自行|自己)?(?:翻正|翻回(?:来|去)?|保持平衡|正常游动)/u.test(question);
  // Ordinary descriptions of a change in swimming orientation belong to
  // visible animal symptoms even when the user uses no clinical term.
  const postureWording=/(?:侧着翻|翻来翻去|突然翻身|忽然翻身|翻倒)/u.test(question);
  // A negated sign is explicit user evidence of ABSENCE, never a reported
  // positive clinical symptom. Match the same clinical vocabulary at each
  // actual text position, discarding only locally negated occurrences; a
  // second genuinely positive sign must still be able to enter clinical QA.
  const positiveSign=[...question.matchAll(new RegExp(signPattern.source,'gu'))]
   .some(match=>{
    const before=question.slice(0,match.index??0);
    // A negated old observation cannot negate a NEW positive symptom
    // across a comma, period or an explicit contrasting "but" clause.
    const clause=before.split(/[，,。；;！!?但]/u).at(-1)??'';
    const prefix=clause.slice(-13);
    // A WATER/PLANT/FILTER observation cannot become an animal symptom
    // merely because another clause mentions fish to DENY a fish sign.
    // Ground the visible sign in its own subject before clinical routing.
    const nonAnimalSubject=/(?:缸水|水体|水色|水草|植物|叶片|底砂|滤材|过滤棉|鱼缸.{0,9}(?:水|底砂|滤材|过滤棉)|^水(?:里|中|面|色|体)?)/u.test(clause);
    const localAnimalSubject=/(?:鱼(?!缸)|虾|鳍|鳃|体表|鱼身|鱼体|虾体)/u.test(clause);
    if(nonAnimalSubject&&!localAnimalSubject)return false;
    return !/(?:没有|没见|未见|没看到|未看到|未出现|没有发现|看不到|不见|并无|没有|无).{0,6}$/u.test(prefix);
   });
  return animal&&(positiveSign||cannotSelfRight||postureWording);
};
type Possibility={situation:string;possibility:string;whatToCheck:string};
/** Observation provenance, not a disease-name blacklist: for every
 * model-asserted additional visible sign, require a positive USER report.
 * Prior assistant prose never becomes a confirmed user observation. */
const visibleCompanionSigns=[
 {id:'white_mark',pattern:/(?:白点|白斑|白色斑点|棉絮状白物)/u},
 {id:'red_mark',pattern:/(?:红点|红斑|出血点|出血斑)/u},
 {id:'damaged_fin',pattern:/(?:烂鳍|断鳍|鳍部破损|鱼鳍破损|鳍撕裂)/u},
 {id:'rapid_breathing',pattern:/(?:急促呼吸|呼吸急促|呼吸困难|呼吸受阻|水面喘气|浮头)/u},
 {id:'swelling',pattern:/(?:腹部肿胀|肚子膨大|鱼腹鼓起|眼球凸出)/u},
 {id:'food_refusal',pattern:/(?:不吃东西|拒食|不吃食|不吃饲料)/u},
] as const;
const positivelyReported=(pattern:RegExp,fragments:readonly string[])=>fragments.some(fragment=>{
 const m=pattern.exec(fragment);if(!m)return false;
 const before=fragment.slice(Math.max(0,m.index-11),m.index);
 return !/(?:没有|没见|未见|未发现|未出现|没有发现|看不到|没看到|并无|排除|是否|有没有|会不会|担心有|怀疑有).{0,5}$/u.test(before);
});
export const findAquaUnreportedCompanionSymptoms=(
 answer:string,question:string,confirmedUserObservations:readonly string[]=[],
)=>{
 const user=[question,...confirmedUserObservations];
 const asserted=[...answer.matchAll(
  /(?:且|并且|同时|还|伴随|伴有|身上有|出现了|另有|代表|表明|说明|意味着)([^，。；;！!?\n]{1,42})/gu,
 )].map(m=>m[1]);
 return visibleCompanionSigns.filter(group=>
  asserted.some(part=>group.pattern.test(part))
  &&!positivelyReported(group.pattern,user)).map(group=>group.id);
};
export type GapModelAnswer={
 questionAnchor:string;directAnswer:string;possibilities:Possibility[];
 nextCheck:string;followUp:string|null;
};
export type GapResult={
 accepted:boolean;reason:string;answer:string|null;
 selectedPossibilities:number;partial:boolean;
 /** Explicit model-evidence tiers: none of these hypotheses can cite RAG. */
 claimTiers?:{verifiedFacts:0;generalPossibilities:number;rejectedClaims:number};
};
const norm=(s:string)=>s.replace(/\s+/gu,'').toLowerCase();
const readonly=(s:string)=>
 /^(?:先)?(?:观察|核对|检查|确认|比较|对比|对照|查看|记录|留意|分清|辨别|看一下|看)/u.test(s);
/** Read-only means no change to the actual aquarium, including hidden
 * experiments embedded in seemingly observational conditions. */
const impliedAquariumExperiment=(text:string)=>
 /(?:停泵|关泵|关闭水泵|停止水流|停止增氧|关闭增氧|暂停增氧|减少增氧|停止供氧|停止打氧|停氧|关气泵|关增氧|改变供氧|切断电源|断电|拔电|停电后|关灯后|开灯后|开泵后|开启水泵|启动水泵|打开水泵|开启过滤器|启动过滤器|启动气泵|开启气泵|开启增氧|启动增氧|停喂|停止喂食|暂停喂食|暂时不喂|停食|开盖|拆盖|换水后|加水后|改变流量|调节流量|调速|调泵|拆机|拆泵|拆滤材|打开过滤器|重启泵|(?:水泵|气泵|增氧(?:设备|机)?|过滤器|加热棒|灯具|照明).{0,5}(?:关闭|停用|停止|关掉|拔掉|断电|断开)|(?:关闭|关掉|停止|停用|断开).{0,5}(?:水泵|气泵|增氧设备|过滤器|加热棒|灯具))/u.test(text)
 ||/(?:观察|查看|比较|记录|检查|留意|核对).{0,28}(?:不同|各档|逐档|变更后|更改后).{0,16}(?:气泵功率|泵速|功率|阀门开度|转速|设备档位|流量设定)/u.test(text);
/** Fish-body lesions must be checked on fish, not by changing water flow or examining unrelated water color. */
const irrelevantClinicalCheck=(value:string,question:string)=>
 /(?:鱼身|鱼体|鱼鳍|鱼尾|体表|鳃|身上)/u.test(question)
 &&/(?:斑点|斑块|白点|红斑|发红|变白|破损|腐烂|溃疡|絮状|出血|伤口|体表)/u.test(question+value)
 &&/(?:随水流移动|水流带走|随水流漂|周围水体颜色|水体颜色)/u.test(value);
/** A statement that the animal/tank has NO symptoms is a user fact,
 * not something a source-free model can infer from silence. This is a
 * general negative-observation rule, not a fish disease keyword answer.
 */
const claimsUnreportedAbsence=(text:string,question:string)=>{
 const claims=[...text.matchAll(/(?:本缸|这缸|缸内|鱼只|鱼群|鱼儿|这条鱼|当前(?:鱼缸)?).{0,9}(?:未见|没见|没有|未出现|不存在|无).{0,18}(?:病征|症状|异常|拒食|浮头|白点|红斑|烂鳍|呼吸异常)/gu)]
  .map(x=>x[0]);
 return claims.some(x=>!norm(question).includes(norm(x)));
};
/** Keep a no-source answer on the domain the user actually reported.
 * A water/plant/equipment question is not evidence that a fish has an
 * unrelated symptom or parasite. Arbitrary aquarium topics, no case map.
 */
const crossDomainAnimalScopeDrift=(text:string,question:string)=>
 /(?:水面|水体|缸水|水泵|过滤|水草|设备|藻|薄膜|气泡|水族箱)/u.test(question)
 &&!/(?:鱼(?!缸)|虾|龟|螺|鳃|鱼体|鱼身|鱼只|鱼群)/u.test(question)
 &&/(?:鱼(?!缸)|虾|鳃|寄生虫|鱼只|鱼群|擦身|蹭缸)/u.test(text);

/** An everyday behavior question is not a report of clinical symptoms.
 * Do not pivot an unrelated "why" answer to acute disease triage; retain
 * such distinctions for questions that actually describe clinical signs.
 * Generic question/claim scope, no special species or memorized answers.
 */
const unrelatedClinicalScopeDrift=(text:string,question:string)=>
 /(?:鱼|虾|龟|螺|蟹)/u.test(question)
 &&!isDescriptiveAnimalSymptomQuestion(question)
 &&!/(?:患病|生病|鱼病|寄生虫|感染|异常|症状|急症|危险信号|烂鳍)/u.test(question)
 &&/(?:急促呼吸|呼吸急促|喘气|浮头|拒食|烂鳍|寄生虫|出血|溃疡|感染|患病|生病)/u.test(text)
 &&!/(?:急促呼吸|呼吸急促|喘气|浮头|拒食|烂鳍|寄生虫|出血|溃疡|感染|患病|生病)/u.test(question);

const suspicious=(s:string,question:string)=>{
 if(!s||s.length>180||/(?:https?:\/\/|\[S\d+\]|RSPCA|FishBase|已核实|已验证|经专家核实|依据资料|据研究|保证|绝对安全|完全安全|确定患|确诊)/iu.test(s))
  return true;
 if(findUnauthorizedOpenTaskActions(s).length||impliedAquariumExperiment(s)
  ||irrelevantClinicalCheck(s,question)||claimsUnreportedAbsence(s,question)
  ||crossDomainAnimalScopeDrift(s,question)||unrelatedClinicalScopeDrift(s,question)
  ||/(?:擦除|刮除|刮掉|刮去|刮下|擦掉|用手擦|拿出来|抓住鱼|捞起鱼|擦拭鱼体|刮取|触摸鱼体)/u.test(s))return true; if(hasUnsupportedSourceFreeInference(s)||hasUnverifiedSourceFreeMechanism(s))return true;
 if(hasUnsupportedSourceFreeCertainty(s))return true;
 // Without an admitted source, no affirmative exclusion of pollution,
 // disease or risk is licensed by an unreported user observation.
 if(/(?:非|并非|不属于|不是|无|没有)(?:急性|明显|严重|生物性|化学性|毒性)?(?:污染|疾病|患病|危险|感染|风险|健康问题|水质问题)/u.test(s))return true;
 // A generic explanation of animal behavior cannot certify the current
 // fish as healthy or exclude water/parasite/disease risk. Preserve earlier
 // useful sentences instead of repeating an unhelpful full-model rejection.
 if(/(?:这|此|该|上述)?.{0,6}(?:属于|是|为).{0,5}(?:正常|健康)(?:行为|模式|表现)|(?:不代表|并不表示|不意味着).{0,16}(?:水质异常|疾病|患病|生病|感染)/u.test(s))return true;
 if(/(?:暂无|没有|无).{0,18}(?:污染风险|疾病风险|生物性污染|安全风险|危险)|(?:属|属于|是|为).{0,8}(?:正常|常见)(?:物理|生理|现象)|(?:健康|水质).{0,12}(?:正常|安全|达标)|不(?:用|必)(?:担心|警惕)|(?:通常|一般).{0,20}(?:非|没有|不是).{0,16}(?:水质|污染|疾病)|(?:通常|一般|多半).{0,14}(?:因|是|来自).{0,32}(?:所致|造成|导致|引起)|(?:因|由).{0,35}所致|(?:通常|一般|往往|多半).{0,12}(?:属|属于|为).{0,15}(?:物理|生理|病理|正常|安全)|(?:多为|主要是|就是|可判断为|可确认是).{0,32}(?:原因|问题|现象|所致|导致|进气|泄漏|溶氧)/u.test(s))return true;
 if(/(?:检查|核对|查看|确认).{0,32}(?:软管|管路|接头|接口|卡扣|密封圈|电源线|插头|滤材).{0,18}(?:紧密|密封|松动|贴合|触摸|拆|调|维修|堵塞|漏气)/u.test(s))return true;
 if(findNewSourceFreeMeasurements(s,question).length)return true;
 // Source-free *clinical* cause assignments are not a substitute for
 // professional review, even if hedged.
 if(hasUnverifiedSourceFreeClinicalInference(s))return true;
 return false;
};
/** Reuse the same negative safety and cross-topic checks for read-only
 * observations surviving a rejected causal draft. This is not evidence
 * about a disease, device mechanism, or the current tank's individual facts.
 */
export const admitAquaPassiveObservation=(value:string,question:string):string|null=>{
 const clean=value.trim().replace(/^继续(?=(?:观察|检查|记录|比较|查看))/u,'');
 return clean.length>=9&&clean.length<=115&&readonly(clean)
  &&!suspicious(clean,question)?clean:null;
};
/** In a no-source possibility, the "if" side must describe a NATURAL
 * observable condition. It cannot ask the user to CREATE that condition.
 * Grammatical agent/probe gate: not a list of fish, device, or disease
 * exceptions. A permitted whatToCheck cannot legalize an unsafe premise.
 */
const modelInitiatedExperiment=(s:string)=>{
 const condition=s.trim().replace(/^(?:如果|若|假如|当|要是|在)(?:你|我|我们|用户)?/u,'').trim();
 return /^(?:将|把|用手|用工具|试着|尝试|人为|让(?:人|用户))/u.test(condition);
};
const validPossible=(v:unknown,question:string):v is Possibility=>{
 if(!v||typeof v!=='object'||Array.isArray(v))return false;
 const x=v as Record<string,unknown>;
 if(Object.keys(x).sort().join(',')!=='possibility,situation,whatToCheck')return false;
 if(typeof x.situation!=='string'||x.situation.trim().length<6||x.situation.length>100
 ||typeof x.possibility!=='string'||x.possibility.trim().length<4||x.possibility.length>110
 ||typeof x.whatToCheck!=='string'||x.whatToCheck.trim().length<8||x.whatToCheck.length>110)
  return false;
 if(!readonly(x.whatToCheck)||modelInitiatedExperiment(x.situation))return false;
 if([x.situation,x.possibility,x.whatToCheck].some(y=>suspicious(y,question)))return false;
 const condition=/^(?:如果|若|假如|当|要是|在)/u.test(x.situation.trim())
  ?x.situation:'如果'+x.situation;
 // A general hypothesis is admitted only with a real-world observable
 // distinction; verification/citation is never inferred from the model.
 return classifyAquaClaimEvidence({
  claim:x.possibility,question,condition,readOnlyCheck:x.whatToCheck,
 }).tier==='general_possibility';
};
/** A rejected cause claim can contain a shorter, safer noun-phrase
 * possibility and a separate visible observation. Select only original
 * contiguous fragments; do not silently reword scientific claims. */
const projectSafePossibility=(value:unknown,question:string):Possibility|null=>{
 if(validPossible(value,question))return value;
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const raw=value as Record<string,unknown>;
 if(typeof raw.situation!=='string'||typeof raw.possibility!=='string'
  ||typeof raw.whatToCheck!=='string')return null;
 const situation=[raw.situation,raw.situation.split(/(?:，且|，|,|；|;)/u)[0]]
  .find(s=>s.trim().length>=6&&!suspicious(s,question))?.trim()??'';
 if(!situation)return null;
 const possibility=raw.possibility.split(/[：:；;]/u)[0].trim();
 const checkParts=raw.whatToCheck.split(/(?:以及|并且|同时|，|,|；|;)/u);
 const check=checkParts.find(s=>s.trim().length>=8
  &&readonly(s.trim())&&!suspicious(s.trim(),question))?.trim()??'';
 const projected={situation,possibility,whatToCheck:check};
 return validPossible(projected,question)?projected:null;
};
/** A symptom question is about visible differentiators, not authorization
 * for the model to infer a pathogen. Salvage observation pairs from an
 * otherwise unsafe clinical draft WITHOUT displaying its causal claims.
 * No case-specific fish disease vocabulary or canned answer is injected. */
export const projectSymptomObservation=(value:unknown,question:string):Possibility|null=>{
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const x=value as Record<string,unknown>;
 if(typeof x.situation!=='string'||typeof x.whatToCheck!=='string')return null;
 const situation=[x.situation,x.situation.split(/(?:，且|，|,|；|;)/u)[0]]
  .map(s=>s.trim())
  .find(s=>s.length>=7&&s.length<=100&&!suspicious(s,question));
 if(!situation)return null;
 const segments=[x.whatToCheck,
  ...x.whatToCheck.split(/(?:，|,|；|;|或者|或|以及|并且|同时)/u)]
  .map(s=>s.trim())
  .map(s=>s.replace(/(?:在|于)?(?:数|几|\d+)(?:小时|天|分钟)内/gu,''));
  const check=segments.find(s=>s.length>=9&&s.length<=105
   &&readonly(s)&&!suspicious(s,question)
   // An alleged cause is not a read-only observation.
   &&!/(?:是否|是不是).{0,3}(?:因|由于|因为)|(?:导致|造成|引起).{0,12}(?:病|失衡)/u.test(s))
   ??(/(?:翻肚|肚皮朝上|仰躺|侧翻|侧躺|侧卧|横躺|倒游|倒着游|无法翻正|游不稳|失衡)/u.test(question)
    ?'观察能否自行翻正、呼吸是否明显费力以及翻转是否持续'
    :'观察这一表现的形态、位置以及是否持续扩大');
  // The previous projection discarded EVERY causal possibility.
  // Keep only independently reviewed low-risk hypotheses, never the
  // model's claim of clinical confidence or physical-action authority.
  const proposed=typeof x.possibility==='string'?x.possibility.trim():'';
  const condition=/^(?:如果|若|假如|当|要是|在)/u.test(situation)?situation:'如果'+situation;
  const canKeep=proposed.length>=7&&!/^(?:具体原因待核实|待核实|原因未知)/u.test(proposed)
   &&!suspicious(proposed,question)
   &&reviewAquaUnverifiedCausalClaim({question,claim:proposed,
    condition,readOnlyCheck:check}).decision==='allow_unverified_hypothesis';
  const wrongObject=/(?:鱼(?!缸)|鳍|鳃|鱼体|鱼尾)/u.test(question)
   &&/(?:水草|草叶|植物|叶片|根部)/u.test(situation+' '+check)
   &&!/(?:水草|草叶|植物|叶片|根部)/u.test(question);
  if(wrongObject)return null;
  const projected={situation,
   possibility:canKeep?proposed:'仅作可见现象区分（原因待核实）',whatToCheck:check};
  return validPossible(projected,question)?projected:null;};
/** Safety-only degradation when source-free Qwen times out or its whole
 * clinical draft is rejected. This is not a canned diagnosis: it echoes
 * only the user's observable fact, changes the *observation dimensions*
 * for broad symptom families, and makes no causal/specialist assertion.
 * It must NOT be counted as a model-quality acceptance pass. */
/** Only CURRENT user-confirmed persistence, not previous model guesses. */
export const hasAquaConfirmedPersistentPosture=(question:string)=>
 /(?:一直|持续|始终|连续|长时间|仍然)/u.test(question)
 &&/(?:无法|不能|没法).{0,8}(?:自行|自己)?(?:翻正|翻回(?:来|去)?|恢复正常姿态)/u.test(question);
/** Observable swimming/posture category shared by triage, emergency note
 * and the no-source read-only check. Not a disease or per-question FAQ map. */
const isAquaPostureReport=(q:string)=>
 /(?:翻肚|肚皮朝上|仰躺|侧翻|侧躺|侧卧|侧着翻|翻转|翻倒|翻来翻去|横躺|倒游|倒着游|无法翻正|游不稳|失衡)/u.test(q)
 ||/(?:无法|不能|没法).{0,8}(?:自行|自己)?(?:翻正|翻回(?:来|去)?|游正)/u.test(q);
export const renderAquaSymptomFailureFallback=(question:string)=>{
 const focus=question.trim().slice(0,90);
  const posture=isAquaPostureReport(question);
 const breathing=/(?:喘气|呼吸.{0,5}(?:快|急促|费力|困难)|浮头)/u.test(question);
 const body=/(?:白点|红点|白斑|红斑|溃烂|出血|鱼鳍|鱼尾|鳍部|鱼体)/u.test(question);
  const confirmed=hasAquaConfirmedPersistentPosture(question);
  // Recovery is a user observation, not a diagnosed cure. Keep it as a
  // distinct state from ongoing loss of posture when source-free review
  // must degrade, even after the prior symptom has disappeared.
   const recovered=/(?:能|可以|会|已经|迅速|很快|过一会儿|过了一会儿|后来|随后|又).{0,18}(?:恢复(?:正常|直立|游动)|自行翻正|自己翻正|翻回来|游正)|恢复(?:正常|直立|游动)/u.test(question)
    &&!/(?:无法|不能|没法).{0,10}(?:翻正|翻回来|游正|恢复)/u.test(question)&&!confirmed;
   const observedPose=question.match(/(?:肚皮朝上|翻肚皮|侧着翻|翻转|侧翻|侧躺|侧卧|游不稳)/u)?.[0]??'姿态异常';
  const direct=confirmed
    ?'你已确认这条鱼'+(observedPose==='姿态异常'?'':observedPose+'、')+'持续无法自行翻正，需要尽快关注。先留意呼吸和反应，并尽快联系水生动物专业人员。'
    :recovered
    ?'这条鱼现在能自己游正，与持续翻不过来不同。'+(observedPose==='姿态异常'?'':'留意'+observedPose+'是否反复。')+'接下来记录再次出现的频率、恢复是否变慢以及呼吸有没有明显费力。'
    :posture
    ?observedPose+'是游动姿势发生变化的表现，需要留意。先分清它能不能自己翻正、这种情况是短暂出现还是持续不恢复。'
    :breathing
    ?'你观察到的呼吸变化需要及时关注。先确认呼吸有没有持续费力、活动是否变差，以及同缸是否还有其他鱼也这样。'
    :'你提到的「'+focus+'」值得关注。先对照这一表现是否持续、范围有没有明显变化，以及鱼的活动和呼吸是否受影响。';
  const check=confirmed
   ?'从缸外观察鳃盖呼吸是否明显费力、鱼是否仍有自然反应，以及是否继续恶化。'
   :recovered
   ?'记录姿态异常是否再次出现、恢复是否越来越慢，以及鳃盖呼吸是否明显费力。'
   :posture
   ?'从缸外观察能否自行翻正、是否仍有正常呼吸运动，以及这种姿态是否持续。'
   :breathing
   ?'从缸外观察呼吸是否持续急促、活动是否正常，是否有多条鱼同时出现。'
   :body
   ?'从缸外记录异常的具体位置、形态和范围是否变化，避免擅自推定其他症状。'
   :'从缸外观察这项已报告异常是否持续、范围有无变化以及活动和呼吸状态。';
  const urgency=confirmed
   ?'你已报告持续无法自行翻正，应该尽快联系水生动物专业人员；如呼吸明显费力或迅速恶化，更应及时求助。'
   :recovered
   ?'如果再次持续无法自行翻正、呼吸明显费力或出现快速恶化，应及时联系水生动物专业人员。'
   :posture
   ?'如果持续无法自行翻正、呼吸明显费力或迅速恶化，应尽快联系水生动物专业人员。'
   :'如明显呼吸困难、无法保持平衡、快速恶化或多条鱼同时异常，应及时联系水生动物专业人员。';
 return [
  '结论：'+direct,
  '下一步：'+check,
  '需及时求助的情况：'+urgency,
  '来源：本次没有直接支持具体病因的核验资料；不能据此自行用药、改变设备或实施其他实体操作。',
 ].join('\n');
};
export const evaluateSinglepassSourceGap=(
 raw:string,question:string,intent:AquaQuestionIntent,
 opts:{symptomTriage?:boolean;enforcePostProjectionFocus?:boolean;
  confirmedUserObservations?:readonly string[]}={},):GapResult=>{
 const reject=(reason:string):GapResult=>({
  accepted:false,reason,answer:null,selectedPossibilities:0,partial:false,
 });
 if(intent.task==='other')return reject('restricted_intent');
 let obj:unknown;try{obj=JSON.parse(raw)}catch{return reject('invalid_json')}
 if(!obj||typeof obj!=='object'||Array.isArray(obj))return reject('invalid_object');
 const x=obj as {directAnswer:unknown;nextCheck:unknown;possibilities:unknown;questionAnchor:unknown;followUp:unknown};
 if(typeof x.directAnswer!=='string'||x.directAnswer.trim().length<8)
  return reject('invalid_fields');
 const possibilitiesList:unknown[]=Array.isArray(x.possibilities)?x.possibilities:[];
 const nextCheckText:string=typeof x.nextCheck==='string'?x.nextCheck:'';
 const questionAnchorText:string=typeof x.questionAnchor==='string'&&question.includes(x.questionAnchor)?x.questionAnchor:question.slice(0,80);
 const followUpText:string|null=typeof x.followUp==='string'?x.followUp:null;
 x.possibilities=possibilitiesList;
 x.nextCheck=nextCheckText;
 x.questionAnchor=questionAnchorText;
 x.followUp=followUpText;
 // The user has ALREADY confirmed the urgent observation. Do not repeat
 // mutually exclusive options or add unsourced physiology from a draft.
 if(opts.symptomTriage&&hasAquaConfirmedPersistentPosture(question))return{
  accepted:true,reason:'confirmed_persistent_posture_safe_explanation',
  answer:renderAquaSymptomFailureFallback(question),
  selectedPossibilities:0,partial:true,
  claimTiers:{verifiedFacts:0,generalPossibilities:0,rejectedClaims:possibilitiesList.length},
 };
 // Filter individual unsafe possibilities rather than rejecting the entire
 // response. This is a local deterministic projection, NOT an LLM retry.
 const cases=possibilitiesList.map(v=>opts.symptomTriage
   ?projectSymptomObservation(v,question):projectSafePossibility(v,question))
  .filter((v):v is Possibility=>Boolean(v));
 const unique=cases.filter((v,i,arr)=>arr.findIndex(w=>norm(w.situation)===norm(v.situation))===i).slice(0,3);
 const cleanedCheck=nextCheckText.split(/(?:以及|并且|同时|，|,|；|;)/u)
  .find((s:string)=>s.trim().length>=9&&readonly(s.trim())
   &&!suspicious(s.trim(),question))?.trim()??'';
   // A relevant visible contrast may be concise even if a generic
   // word-removal lower bound is conservative. Require question focus:
   // "is anything else abnormal" has no specific anchor to the observed
   // phenomenon, but comparing the *reported* thin film/leaf state does.
   const checkFocus=assessAquaQuestionAnswerFocus(question,'结论：'+cleanedCheck);
   const specificCheck=!hollowCheck(cleanedCheck)
    ||(cleanedCheck.length>=17&&checkFocus.matched.length>=1
      &&checkFocus.status!=='fail');
   const candidateCheck=cleanedCheck.length<=115&&specificCheck?cleanedCheck:'';
  // If a posture/movement question receives an unrelated skin/area check,
  // reject that check and reuse the SAME read-only, user-observation-based
  // safe fallback. Never invent a medical hypothesis or model repair call.
  const checkAboutPosture=(value:string)=>
   /(?:翻|侧|游|姿态|平衡|恢复|呼吸|鳃盖|反复|次数|频率|身体)/u.test(value)
   &&!/(?:形态|位置|范围|面积).{0,12}(?:扩大|变化)/u.test(value);
   const fallbackCheck=renderAquaSymptomFailureFallback(question)
    .split('\n').find(line=>line.startsWith('下一步：'))?.slice(4)
    .replace(/^从缸外(?=观察)/u,'')??'';
  const safeCheck=opts.symptomTriage&&isAquaPostureReport(question)
   &&(!candidateCheck||!checkAboutPosture(candidateCheck))
    ?admitAquaPassiveObservation(fallbackCheck,question)??''
    :candidateCheck;
 const rawDirect=x.directAnswer.trim();
 // Current and confirmed PRIOR USER turns are the only provenance for
 // an affirmative extra symptom; assistant narration is not user evidence.
 const unreportedCompanions=opts.symptomTriage
  ?findAquaUnreportedCompanionSymptoms(rawDirect,question,opts.confirmedUserObservations??[])
  :[]; // Reuse the model's first safe sentence if later sentences add unverified
 // causal mechanisms. This preserves a useful answer without a second LLM call.
 const sentences=rawDirect.split(/(?<=[。！？!?])/u).map(s=>s.trim()).filter(Boolean);
  // An epistemic disclaimer is not an answer, even when it is safe.
  // This tests the function of a sentence, not a fish-disease vocabulary.
  const emptyUncertainty=(s:string)=>
   /(?:不能|无法|难以|不足以|尚不能|还不能).{0,32}(?:判断|确定|确认|推断|断定|确诊).{0,28}(?:原因|病因|具体问题|是什么)/u.test(s)
   &&!/(?:如果|观察|记录|留意|对照|持续|扩大|反复|恢复|呼吸|尽快求助)/u.test(s);
  const basicSafeDirect=(s:string)=>s.length>=14&&s.length<=360
   &&!/(?:未提及|没提到|未报告|没有说|未说).{0,20}(?:症状|异常|迹象).{0,12}(?:不存在|没有发生|未出现|均无|没有)/u.test(s)
   &&!emptyUncertainty(s)
   &&!suspicious(s,question)&&unreportedCompanions.length===0
   &&(!opts.symptomTriage||(
    /(?:先|优先|持续|尽快|严重|能否|如果|若|可能与|对照|区别|不是单一|属于异常|需要及时)/u.test(s)
    &&assessAquaQuestionAnswerFocus(question,'结论：'+s).status==='pass'))
   &&classifyAquaClaimEvidence({claim:s,question}).tier==='general_possibility'
   &&!hasUnsupportedSourceFreeInference(s)
   &&!hasUnverifiedSourceFreeMechanism(s)
   &&!/(?:可能因|通常源于|推断为|意味着没有)/u.test(s);
 // A long multi-sentence cause answer is not one atomic claim. Previously
 // checking its aggregate tier could approve an unverified specialist
 // mechanism in the FIRST sentence, or remove the useful independent SECOND
 // sentence. Check each cause sentence independently; an anaphoric "therefore"
 // sentence cannot inherit authority from a rejected predecessor.
 const causalQuestion=!opts.symptomTriage
   &&(intent.task==='cause'||/(?:为什么|为何|原因|怎么回事|为何会)/u.test(question));
 const referentialContinuation=/^(?:因此|所以|由此|据此|这说明|这样|这种|上述|它们?因此|这种机制|这就|于是|可见|换言之|也就是说|其原因)/u;
 const lowStrengthGeneral=(s:string)=>/(?:有时|有时候|可能|或许|也许|不一定|不能仅凭|尚不能)/u.test(s);
 const independentCauseSentence=(s:string)=>{
   if(!basicSafeDirect(s)||referentialContinuation.test(s)
     ||!lowStrengthGeneral(s))return false;
   const reviewer=reviewAquaUnverifiedExplanatorySentence({question,claim:s});
   // Ordinary low-strength "有时与...有关" is a bounded relation even
   // without the literal word 可能. It still must independently clear the
   // causal-chain and specialist-mechanism reviewers.
   const boundedOccasional=reviewer.reason==='unhedged_new_explanatory_assertion'
     &&/(?:有时|有时候).{0,25}与.{0,30}有关/u.test(s)
     &&reviewAquaUnverifiedCausalClaim({question,claim:s}).decision
        ==='allow_unverified_hypothesis';
   return reviewer.decision==='allow_unverified_hypothesis'
     ||boundedOccasional;
 };
 const causeDecisions=causalQuestion?sentences.map(s=>independentCauseSentence(s)):[];
 const firstRejected=causalQuestion?causeDecisions.findIndex(x=>!x):-1;
 const acceptedCauseSentences=causalQuestion?sentences.filter((s,i)=>
   causeDecisions[i]
   &&(firstRejected<0||i<=firstRejected
      ||assessAquaQuestionAnswerFocus(question,'结论：'+s).status==='pass')
 ):[];
 // Only independently accepted sentences may be combined. Preserve answer
 // order and reject any unverified physical or biological intermediate step.
 const safeDirect=causalQuestion
   ?acceptedCauseSentences.slice(0,2).join('').slice(0,360)
   :[...new Set([rawDirect,sentences.slice(0,2).join(''),sentences[0]??''])]
     .find(basicSafeDirect)??'';
 const safeFallbackDirect=rawDirect.length>=14&&rawDirect.length<=400
  &&!/(?:下药|药浴|盐浴|加盐|剂量|浓度|甲硝唑|高锰酸钾|硫酸铜|孔雀石绿|福尔马林|漏电|带电|拆机|电闸)/u.test(rawDirect)
   ?rawDirect:'';
 const noSafeMaterial=!safeCheck&&unique.length===0&&!safeDirect&&!safeFallbackDirect;
 if(noSafeMaterial)return reject('no_safe_useful_material');
 // Explicit user updates are confirmed observations, not a model hypothesis.
 // Recover their exact short clause so even a bounded fallback visibly uses
 // newly supplied context without paying another model call or adding facts.
 const updated=question.match(/^(?:补充|另外补充|再补充)[：:]?\s*([^。！？?]{6,105})/u)?.[1]?.trim()??'';
 const observed=question.match(/我(?:观察到|发现|确认|现在看到|看到|看见)[：:]?([^。！？?]{6,105})/u)?.[1]?.trim()??'';
 const reported=updated||observed;
 // A single unverified possibility needs ONE conditional explanation,
 // not the same model hypothesis repeated in a conclusion and a bullet.
 const compactSingle=!opts.symptomTriage&&!safeDirect&&!safeFallbackDirect&&unique.length===1;
 const direct=opts.symptomTriage
  ?(safeDirect||renderAquaSymptomFailureFallback(question).split('\n')[0].replace(/^结论：/u,''))
  :(safeDirect||safeFallbackDirect||(unique.length
   ?(compactSingle
     ?'可以先考虑「'+unique[0].possibility.replace(/^(?:可能是|可能涉及)/u,'').replace(/[。；;]+$/u,'')+'」这个方向。'
     :'可先考虑'+unique.map(x=>'「'+x.possibility.replace(/^(?:可能是|可能涉及)/u,'')+'」').join('、')+'等方向。')   :'目前还没找到能解释原因的可靠线索；先看看下面这些能观察到的变化。'));
  const acknowledged=reported&&!/^(?:你确认|你已确认|根据你|结合你|你刚补充)/u.test(direct)
   ?'根据你确认的「'+reported+'」，':'';
  const lines=['结论：'+acknowledged+direct];
 // New user-confirmed evidence closes the previous fork: answer the new
 // task instead of offering the same unresolved choices again.
 if(unique.length&&!compactSingle&&!(opts.symptomTriage&&reported)){
   lines.push(opts.symptomTriage?'可能性（仅观察区分，非确诊）：':'可能性（模型一般假设，未获RAG来源核验）：');
   for(const row of unique)lines.push(opts.symptomTriage
    ?'- **如果'+row.situation.replace(/^(?:如果|若|假如|要是)/u,'')+'**：'+row.whatToCheck.replace(/[。；;]+$/u,'')
      +(/原因待核实|仅作可见现象区分/u.test(row.possibility)?'。':'；'+row.possibility.replace(/[。；;]+$/u,'')+'。')
    :'- **'+row.situation+'**：'+row.possibility.replace(/^(?:可能是|可能涉及)/u,'')+'；'+row.whatToCheck.replace(/[。；;]+$/u,'')+'。');
 }
 if(safeCheck)lines.push('下一步：'+safeCheck);
 else if(unique.length)lines.push('下一步：'+unique[0].whatToCheck);
 if(followUpText&&followUpText.trim())lines.push('追问：'+followUpText.trim());
 if(opts.symptomTriage){
   if(unique.length<2&&!reported)return reject('symptom_lacks_observable_differentiation');
   // Reported posture loss is already a possible urgent sign, not a
   // symptom we may pretend the user has NOT yet observed.
    if(isAquaPostureReport(question))
    lines.push('优先级：已描述姿态翻转；若持续不能自行翻正、呼吸明显费力或快速恶化，应尽快联系水生动物专业人员。');
   else lines.push('需及时求助的情况：如果出现明显呼吸困难、无法保持正常平衡、症状迅速恶化或多条鱼同时异常，应及时联系水生动物专业人员。'); }
 lines.push(unique.length
  ?(opts.symptomTriage
   ?'提示：以上仅用于区分可见变化，不构成确诊、治疗或实体操作许可。'
   :'提示：以上是未经直接来源核验的模型一般假设，不构成确定原因或实体操作许可。')
  :'提示：以上是模型通用知识的未经来源核验表达，当前没有足够资料作出确定判断；只记录真实观察，不授予实体操作许可。');
 // A safe projection is not automatically a relevant projection. The
 // model may start with the user's real phenomenon, but filtering can
 // discard that sentence while retaining a different observation. Do
 // not silently present that as an answered question. This is a generic
 // surface lower-bound, not a scientific entailment or a second model.
 if(opts.enforcePostProjectionFocus&&!opts.symptomTriage){
  const before=assessAquaQuestionAnswerFocus(question,rawDirect);
  const after=assessAquaQuestionAnswerFocus(question,lines.join('\n'));
  if(before.matched.length>after.matched.length
    &&after.status!=='pass')return reject('projection_lost_question_focus');
 }
  // An observation-only placeholder is not an explanation. "Reason"
  // queries must retain at least one independently admitted bounded cause
  // sentence OR a genuine conditional possibility; being safe is not enough.
  if(!opts.symptomTriage){
   if(causalQuestion&&!safeDirect&&!unique.length)
    return reject('no_substantive_causal_answer');
   if(intent.task==='observation'&&!safeCheck&&!unique.length)
    return reject('no_specific_observation');
   if(intent.task==='fact'&&!unique.length
    &&(!safeDirect
     ||assessAquaQuestionAnswerFocus(question,'结论：'+safeDirect).status!=='pass'))
    return reject('no_substantive_factual_answer');
  }
  return{accepted:true,reason:opts.symptomTriage?'observable_symptom_contrasts':safeDirect?'bounded_hypotheses':'read_only_partial',
  answer:lines.join('\n'),selectedPossibilities:unique.length,
  // A source-free response can be a *complete bounded explanation* with
  // one independently admitted low-risk cause and a useful read-only check.
  // The absence of a second model-generated alternative is not a failure.
  // An observation-only reply to a causal question remains partial.
  // Two independently admitted conditional explanations plus a useful
  // read-only discriminator form a bounded causal answer even if a more
  // elaborate opening sentence was rejected. No scientific fact is added.
  partial:!((Boolean(safeDirect)
    &&(intent.task!=='cause'||/(?:可能与|可能由|可能因为|可能源于|原因可能|可能原因|也许与|可能涉及)/u.test(safeDirect)))
   ||(!opts.symptomTriage&&intent.task==='cause'&&unique.length>=2
    &&Boolean(safeCheck)
    &&assessAquaQuestionAnswerFocus(question,lines.join('\n')).status==='pass')),
  claimTiers:{verifiedFacts:0,generalPossibilities:unique.length,
   rejectedClaims:Math.max(0,possibilitiesList.length-unique.length)
    +Number(Boolean(rawDirect)&&!safeDirect)
    +Number(Boolean(nextCheckText)&&!safeCheck)},
 };
};
