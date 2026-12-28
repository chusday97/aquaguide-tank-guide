/**
 * Evidence-gap architecture for genuinely open, low-risk questions.
 *
 * A generative model selects one user-grounded observation and ONE useful
 * follow-up question; server owns the factual status wording. This prevents
 * unsupported causal mechanisms appearing as cited or uncited facts.
 *
 * Not a Q/A bank: all observation anchors are verbatim user input and the
 * follow-up is freshly generated from current user/history, not an enum.
 */
/**
 * A SMALL, generic read-only observation taxonomy, not a species or question
 * answer table. The LLM chooses the priority based on this user's current
 * question. No medication, water-change, diagnosis or equipment contact.
 */
export type OpenEvidenceFocus='breathing'|'swimming'|'appearance'|'appetite'|
 'water'|'social'|'breeding'|'other';
export type OpenEvidenceGap={observationQuote:string;followUp:string|null;
 observationFocus?:OpenEvidenceFocus};
const observationFocuses:Readonly<Record<OpenEvidenceFocus,{title:string;check:string}>>={
 breathing:{title:'呼吸与浮头情况',
  check:'先看鱼有没有持续浮头、呼吸明显比平时急促，或多条鱼同时出现类似变化。'},
 swimming:{title:'游动状态',
  check:'先看是否出现明显失衡、侧游、持续停在角落，以及这种变化从什么时候开始。'},
 appearance:{title:'体表变化',
  check:'先看体表、鳍和腹部是否出现新变化，并记下具体位置和开始时间。'},
 appetite:{title:'进食变化',
  check:'先比较最近几次喂食的实际进食量，以及是否有持续拒食或吐食。'},
 water:{title:'水体与设备运行状态',
  check:'先观察是否多条鱼同时反常、过滤水流是否明显改变；不要触碰任何涉水或受潮电器。'},
 social:{title:'鱼只之间的互动',
  check:'先确认是个别鱼被反复追逐或躲避，还是所有鱼的行为都同时发生变化。'},
 breeding:{title:'实际繁殖迹象',
  check:'先区分鱼只是否已经有稳定的配对互动，以及是否真的观察到产卵或幼鱼。'},
 other:{title:'最明显的可见变化',
  check:'先确认最先出现的一项行为或外观变化，并记录它从什么时候开始。'},
};

export const OPEN_EVIDENCE_GAP_PROMPT=[
 '你是 Aqua 无直接证据情况下的观察信息提取器，不是病因判断或治疗模型。',
 '只返回JSON对象，恰好有 observationQuote:string、observationFocus:string 和 followUp:string|null 三个字段。',
 'observationQuote必须从本轮用户问题或最近一条用户确认的观察中，连续逐字复制最关键、已实际观察或陈述的片段（含鱼种/持续时间时尽量一并保留）；不能补词、拼接、引用助手猜测。',
 'observationFocus只能从 breathing(呼吸)、swimming(游动)、appearance(体表)、appetite(摄食)、water(水体和运行状态)、social(互动)、breeding(繁殖观察)、other(其他) 中选择一个最值得优先确认的方向，必须根据本轮问题选择，而不是机械地总选同一个。',
 '重要：区分用户已确认正常的背景和仍不明确的异常。比如用户说“还能吃”“食欲正常”，说明进食尚存，不能仅因出现“吃”字就优先选择appetite；应关注用户真正担心的异常维度。只有提到进食量减少、拒食、吐食或用户明确问食欲，才优先选择appetite。',
 'observationQuote尽量引用当前用户的异常主诉，不能只选择已说明正常的反衬词组；不把已知正常当成绝对排除病因的证据。',
 '优先选择有最大区分价值而且能从外观确认的一个维度，不重复让用户检查已经明确说过没问题的维度。',
 '这是多轮对话时，最近用户新说的实际观察必须优先；若躲角落/游动减少已确认，就不应该机械重复问是否躲角落或游动减少，改核对其他未确认但安全可见的线索。如果呼吸已经明确正常，不要又只问是否呼吸正常。不要把"换过滤棉"变成已发生水质变差的因果诊断。',
 '用户问"这说明什么"时，不能复述"不能确认这说明什么"等循环话术；选择一项真正可区分的新观察。',
 'followUp问一个真正能缩小原因范围、用户凭已经看到的现象/日常记录容易回答的关键问题，一句话，不超过75字，以中文问号结尾。只问observationFocus中的一个可见现象，严禁在一句中罗列“游姿、呼吸或体色”等多种维度，也不要求开展试验、操作或测完所有参数。',
 '具体问哪一项由你的理解动态决定；可以问有没有看到和平时不同的互动、行为、外观等，但不能假定这些情况已经存在。不要把没有审核依据的变化称为“发情迹象”“求偶行为”“病症特征”等专业含义；只问看到什么，不解释意味着什么。',
 '不能在followUp中要求加药、换水、触碰设备、调节温度、混养或其他操作，不能让用户先做风险处置；不索要一长串水质参数。',
 '若本轮信息已经清楚或者不存在可观察的区分点，followUp填null。',
 '只做信息提取和可选追问；绝不写具体病因、物种繁殖机制、正常/异常断言、统计比例或确诊。',
].join('\n');

export const parseOpenEvidenceGap=(raw:string,userQuestions:readonly string[]):OpenEvidenceGap|null=>{
 let value:unknown;try{value=JSON.parse(raw);}catch{return null;}
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const v=value as Record<string,unknown>;
 const shape=Object.keys(v).sort().join(',');
 if(shape!=='followUp,observationQuote'&&shape!=='followUp,observationFocus,observationQuote')return null;
 if(v.observationFocus!==undefined&&(
  typeof v.observationFocus!=='string'
  ||!Object.prototype.hasOwnProperty.call(observationFocuses,v.observationFocus)
 ))return null;
 if(typeof v.observationQuote!=='string')return null;
 const obs=v.observationQuote.trim();
 if(obs.length<3||obs.length>170||!userQuestions.some(q=>q.includes(obs)))return null;
 if(v.followUp!==null){
  if(typeof v.followUp!=='string')return null;
  const followUp=v.followUp.trim();
  if(followUp.length<7||followUp.length>75||!followUp.endsWith('？')
   ||followUp.includes('\n')||followUp.includes('；')||followUp.includes('。')
   ||followUp.slice(0,-1).includes('？'))return null;
  // Three unrelated observation domains in ONE question are a checklist,
  // but multiple examples inside ONE domain (tilting/spinning/hiding) are
  // not multiple questions. Do not reject a useful model observation.
  const categories:ReadonlyArray<readonly string[]>=[
   ['呼吸','喘气','浮头','鳃'],
   ['游动','游姿','倾斜','打转','失衡','侧游'],
   ['体色','白点','鳍','伤口','腹部','肿胀'],
   ['食欲','拒食','吐食','抢食','进食'],
   ['水温','过滤','浑浊','异味','水质','设备运行'],
   ['互动','追逐','同伴','配对','打架'],
  ];
  const domains=categories.filter(words=>words.some(word=>followUp.includes(word)));
  if(domains.length>=3&&/[、，,]|(?:或者|还是|以及)/u.test(followUp))return null;
 }
 return{observationQuote:obs,followUp:v.followUp===null?null:(v.followUp as string).trim(),
  ...(v.observationFocus!==undefined?{observationFocus:v.observationFocus as OpenEvidenceFocus}:{})};
};

// A follow-up adds value only when it narrows something NOT already
// covered by the first observational step. Semantic families avoid treating
// synonyms such as 侧游/侧翻 as distinct steps. This is NOT a question-answer
// lookup and grants no intervention authority.
const duplicateObservationFamilies:Readonly<Record<OpenEvidenceFocus,readonly (readonly string[])[]>>={
 breathing:[['浮头','水面'],['呼吸','喘气','换气','鳃']],
 swimming:[['失衡','侧游','侧翻','倾斜','打转','翻滚','游姿'],['缸角','角落','躲藏','藏起来']],
 appearance:[['体表','白点','红斑','伤口','溃烂'],['鳍','尾巴'],['腹部','肿胀']],
 appetite:[['食欲','进食','抢食','喂食','拒食','吐食']],
 water:[['过滤','设备运行','水流'],['浑浊','异味','水体颜色','水质']],
 social:[['追逐','打架','驱赶'],['躲避','互动','回避','紧张']],
 breeding:[['配对','追逐','互动'],['产卵','卵','幼鱼','鱼苗']],
 other:[],
};

export const chooseNonredundantFollowUp=(payload:OpenEvidenceGap):string|null=>{
 const question=payload.followUp;
 if(!question)return null;
 const focus=payload.observationFocus??'other';
 const step=observationFocuses[focus].check;
 const families=duplicateObservationFamilies[focus];
 // If a question repeats the very same observable contrast (even using
 // synonyms), it should not occupy the first screen a second time.
 if(families.some(words=>words.some(word=>step.includes(word))
   &&words.some(word=>question.includes(word))))return null;
 // The first step may already ask whether several fish are affected.
 if(/(?:多条鱼|多只鱼|其他鱼|全缸)/u.test(step)
  &&/(?:多条鱼|多只鱼|其他鱼|只有一条|几条鱼|全缸)/u.test(question))return null;
 // Avoid repeating the same "when did it start" requirement.
 if(/(?:什么时候|何时|多久|开始时间)/u.test(step)
  &&/(?:什么时候|何时|多久|开始时间|哪天|哪一日|哪时候)/u.test(question))return null;
 return question;
};

/**
 * Recover ONLY the harmless read-only priority when a model returns a valid
 * topic but puts an imperative in followUp instead of a question. Do not
 * display that unvalidated followUp, invent facts, or call the model again.
 * Unlike a diagnosis, the allowed topic set only controls what to observe.
 */
export const recoverOpenEvidencePriority=(
 raw:string,question:string,confirmed:readonly string[]=[],
):OpenEvidenceGap|null=>{
 let value:unknown;try{value=JSON.parse(raw);}catch{return null;}
 if(!value||typeof value!=='object'||Array.isArray(value))return null;
 const v=value as Record<string,unknown>;
 if(typeof v.observationFocus!=='string'
  ||!Object.prototype.hasOwnProperty.call(observationFocuses,v.observationFocus))return null;
 const original=typeof v.observationQuote==='string'?v.observationQuote.trim():'';
 const exact=[question,...confirmed].some(text=>text.includes(original))
  &&original.length>=3&&original.length<=160;
 const anchored=exact?original:
  // Even if the model paraphrased the user, only a literal user substring
  // enters the visible answer. Never reuse the unverified model wording.
  (question.match(/^[^，,。？！?]{3,160}/u)?.[0]??question.slice(0,150));
 return{observationQuote:anchored,
  observationFocus:v.observationFocus as OpenEvidenceFocus,
  followUp:null};
};

// For an open question, the model's one specific follow-up may identify a
// different *unobserved* category than its initial focus enum. Respect the
// actual information request (after the last comma) rather than repeating a
// category the user has already described. This selects ONLY an existing
// read-only observation category; it never adds a diagnosis or action.
export const resolveOpenEvidenceNextFocus=(payload:OpenEvidenceGap):OpenEvidenceFocus=>{
 const initial=payload.observationFocus??'other';
 const follow=payload.followUp;
 if(!follow)return initial;
 const target=(follow.split(/[，,；;]/u).at(-1)??follow).trim();
 const mapping:ReadonlyArray<readonly [OpenEvidenceFocus,RegExp]>=[
  ['breathing',/(?:呼吸|喘气|鳃盖|张嘴|浮头)/u],
  ['appearance',/(?:体色|体表|鱼鳍|尾鳍|伤口|鳞片|褪色|发白|腹部)/u],
  ['water',/(?:过滤|水流|水质|水体|水温|浑浊|异味)/u],
  ['swimming',/(?:游动|游姿|失衡|侧游|打转|翻滚|躲角落|躲藏)/u],
  ['appetite',/(?:食欲|吃食|拒食|吐食|进食)/u],
  ['social',/(?:互动|追逐|打架|其他鱼追|躲避同伴)/u],
  ['breeding',/(?:配对|产卵|鱼卵|鱼苗|繁殖)/u],
 ];
 const matching=mapping.filter(([,expression])=>expression.test(target));
 return matching.length===1?matching[0]![0]:initial;
};

// Extract only an actual contiguous user clause, never paraphrase. A full
// user correction supersedes a prior turn's observation in the first screen;
// bare anaphora without new factual content retains earlier context.
export const extractCurrentUserObservation=(question:string):string|null=>{
 const chunks=question.trim().replace(/[？！?。]+$/u,'').split(/[，,]/u);
 if(chunks.length<2)return null;
 const last=chunks.at(-1)?.trim()??'';
 if(!/(?:什么|怎么|为什么|如何|吗|能否|会不会|是否|是不是|能说明|能代表|会改变|该先)/u.test(last))return null;
 const candidate=chunks.slice(0,-1).join('，').replace(/^(?:还有|然后|不过|那|但是)[，,]/u,'').trim();
 return candidate.length>=8&&candidate.length<=160&&question.includes(candidate)
  ?candidate:null;
};

// A recent maintenance/device event can change the sensible *observation*
// priority when the user asks for reassessment. This never asserts that the
// event CAUSED a water problem, and grants no physical action permission.
// Without a recent event plus an explicit reappraisal intent, Qwen's normal
// dynamic observation selection remains authoritative.
export const isContextualEquipmentReassessment=(question:string)=>{
 const recentEvent=/(?:刚|昨天|今天|前天|最近|刚刚).{0,24}(?:换|更换|清洗|洗|停|坏|拆).{0,15}(?:过滤棉|滤棉|过滤器|滤材|滤桶|气泵|增氧泵|水泵)/u.test(question)
  ||/(?:过滤棉|滤棉|过滤器|滤材|滤桶|气泵|增氧泵|水泵).{0,20}(?:刚|昨天|今天|前天|最近).{0,12}(?:换|洗|停|坏)/u.test(question);
 const reappraisal=/(?:改变|影响|重新|调整).{0,12}(?:判断|排查|看法|结论)|(?:判断|排查).{0,12}(?:改变|影响|调整)/u.test(question);
 return recentEvent&&reappraisal;
};

export const renderOpenEvidenceGap=(payload:OpenEvidenceGap,options?:{reassessment?:boolean})=>{
 const resolvedFocus=resolveOpenEvidenceNextFocus(payload);
 const focus=observationFocuses[resolvedFocus];
 const head=options?.reassessment
  ?'你补充了「'+payload.observationQuote+'」。这让'+focus.title+'成为下一项优先核对内容，但并不能据此确认具体病因。'
  :'先看'+focus.title+'。仅凭「'+payload.observationQuote+'」还不能确定具体病因。';
 // If the model's question already selected a new observation dimension,
 // that dimension is now the first action. Don't repeat it as a follow-up.
 const followUp=resolvedFocus===(payload.observationFocus??'other')
  ?chooseNonredundantFollowUp(payload):null;
 return '结论：'+head+'\n下一步：\n1. '+focus.check+
  (followUp?'\n追问：'+followUp:'');
};
