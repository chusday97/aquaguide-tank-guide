import type { AquariumQaAskInput, AquariumQaAskOutput } from './aquarium-qa-answer-service';

// A symptom triage is not a disease diagnosis or a retrieved clinical answer.
// This separate safety path prevents non-diagnostic Species facts from
// answering an acute symptom question merely because the species matched.
const aquaticAnimal = /鱼|孔雀|斗鱼|锦鲤|金鱼|灯鱼|鼠鱼|鳃|水族|虾/iu;
const symptoms = /头(?:部|顶)?(?:.{0,5})(?:肿|鼓|变大|变形)|脑袋(?:肿|鼓|变大)|(?:肚子|腹部|肚皮)(?:.{0,6})(?:肿|鼓|胀|变大)|不活跃|不(?:太|怎么|爱|能)?游|游不动|游不稳|竖着游|歪着游|侧翻|趴缸|趴底|躺(?:在|着)|不(?:肯|想|爱)?吃|拒食|没食欲|不动|行动迟缓|抽搐|发蔫|喘气|喘|呼吸(?:很|好|特别|非常|比较|有点)?(?:快|急|急促|困难|费力)|浮头|窒息|连续.{0,5}(?:死|死亡)|一条条死|死掉|白点|身上.{0,4}(?:白毛|白斑)|盐粒.{0,6}点|掉鳞|被(?:咬|啄)|追着啄|追咬|烂鳍|夹鳍|(?:尾巴|尾鳍)(?:.{0,3})(?:烂|腐烂|溃烂|破损)|鳃(?:部)?发红|蹭缸|擦缸|(?:死(?:了|掉)?|死亡)\s*(?:[2-9]|[二两三四五六七八九十])\s*(?:条|只)|鳞片炸开/iu;
const ignoreNegatedNoIncident = /(?:没有|没|并无|无)(?:任何|明显|出现|发现)?(?:不活跃|不吃|趴缸|异常|生病|症状).{0,9}(?:迹象|情况)?/iu;
const headSwelling = /(?:头|脑袋|眼球|眼睛).{0,8}(?:肿|变大|鼓|凸)|(?:肿|变大).{0,6}(?:头|脑袋)/iu;
const bellySwelling = /(?:肚子|腹部|肚皮).{0,8}(?:肿|鼓|胀|大)/iu;
const breathing = /喘|呼吸(?:很|好|特别|非常|比较|有点)?(?:快|急|急促|困难|费力)|浮头|窒息|水面.{0,10}(?:喘|张嘴)/iu;
const injury = /追咬|追着啄|被(?:咬|啄)|掉鳞|烂鳍|夹鳍|欺负|打架|追着(?:跑|游|咬)/iu;
const spots = /白点|白斑|盐粒.{0,6}(?:点|白)/iu;
const tailDamage = /(?:尾巴|尾鳍).{0,3}(?:烂|腐烂|溃烂|破损)/iu;
const gillIrritation = /鳃(?:部)?发红|蹭缸|擦缸/iu;
const waterMeasured = (summary: string, pattern:RegExp) => pattern.test(summary);
// Avoid treating an explicitly NEGATED danger sign as active. Remove only
// that local clause, leaving any later positive report intact.
const negatedBreathing=/\b(?:never|not)\b.{0,8}(?:gasping|breathing fast)|(?:不是|没有|未见|并非|并不|没在|没出现|没有出现|也不|不)\s*(?:呼吸(?:很|好|特别|非常|比较|有点)?(?:快|急|急促|困难|费力)|喘气?|浮头)/iu;
const reportedBreathing=(text:string)=>breathing.test(text.replace(
  /(?:不是|没有|未见|并非|并不|没在|没出现|没有出现|也不|不)\s*(?:呼吸(?:很|好|特别|非常|比较|有点)?(?:快|急|急促|困难|费力)|喘气?|浮头)/giu,' ',
));

// Do not upgrade explicit negations of the newly-covered distress signals into
// positive symptoms. Preserve other affirmative observations in the same query.
const removeNegatedNewSignals = (text: string) => text
  // Keep a negative observation from triggering Care09's acute shortcut;
  // later independently affirmed distress remains visible.
  .replace(/(?:不是|没有|未见|并非|并不|没在|没出现|没有出现|也不|不)\s*(?:呼吸(?:很|好|特别|非常|比较|有点)?(?:快|急|急促|困难|费力)|喘气?|浮头)/giu, ' ')
  .replace(/(?:尾巴|尾鳍)\s*(?:没(?:有)?|不|未|并未)\s*(?:烂|腐烂|溃烂|破损)/giu, ' ')
  .replace(/(?:不是|没有|没|未见|并未)\s*(?:蹭缸|擦缸|鳃(?:部)?发红)/giu, ' ')
  .replace(/(?:没有|没|未|并未)\s*死(?:了|掉)?\s*(?:[2-9]|[二两三四五六七八九十])\s*(?:条|只)/giu, ' ');

// A deliberately bounded English observation lane. Language detection alone
// is never permission to bypass the aquarium domain or evidence gates.
// Unknown English questions continue through the existing router unchanged.
const englishFishSubject = /\b(?:fish|gupp(?:y|ies)|betta|goldfish|tetras?|cichlids?|moll(?:y|ies)|angelfish)\b/i;
const englishSymptom = /\b(?:hiding|hide(?:s)?|staying at the bottom|lying on (?:the )?bottom|lethargic|inactive|not swimming|swim(?:ming)? sideways|not eating|won't eat|refus(?:ing|es) food|stopped eating|loss of appetite|gasping|breathing (?:very )?fast|rapid breathing|struggling to breathe|rubbing|flashing|scratch(?:ing)?|torn fins?|fins? (?:look )?(?:torn|frayed|rotting)|tail (?:looks? )?(?:torn|frayed|rotting)|died|dying)\b/i;
const englishMultipleDeaths = /\b(?:[2-9]|two|three|four|five|several|multiple)\s+(?:fish|guppies|tetras?)\s+(?:have\s+|has\s+)?(?:died|dead)\b|\b(?:fish|guppies|tetras?)\s+(?:keep|are|were)\s+dying\b/i;
const englishRapidBreathing = /\b(?:gasping|breathing (?:very )?fast|rapid breathing|struggling to breathe)\b/i;
const englishDamagedFins = /\b(?:torn fins?|fins? (?:look )?(?:torn|frayed|rotting)|tail (?:looks? )?(?:torn|frayed|rotting))\b/i;
const englishRubbing = /\b(?:rubbing|flashing|scratching)\b/i;
const englishAppetiteOrHiding = /\b(?:not eating|won't eat|refus(?:ing|es) food|stopped eating|loss of appetite|hiding|hide(?:s)?|lethargic|inactive|not swimming|staying at the bottom|lying on (?:the )?bottom)\b/i;

// Remove only explicitly negated *positive* signs, never "not eating" (which
// itself is a symptom). A negated danger does not erase a second real symptom.
const affirmedEnglishSymptoms = (question: string) => question
  .replace(/\b(?:is|are|was|were|has|have|does|do)\s+not\s+(?:hiding|gasping|rubbing|flashing|scratching|breathing (?:very )?fast)\b/gi, ' ')
  .replace(/\b(?:isn't|aren't|wasn't|weren't|hasn't|haven't|doesn't|don't|not|never|no longer)\s+(?:hiding|gasping|rubbing|flashing|scratching|breathing (?:very )?fast)\b/gi, ' ')
  .replace(/\b(?:no|without)\s+(?:rapid breathing|gasping|loss of appetite|fin damage)\b/gi, ' ');
const explicitEnglishOtherTask = /\b(?:write|draft|compose)\b.{0,70}\b(?:story|poem|novel|fiction|email|letter|lyrics)\b|\btranslate\b.{0,100}\b(?:into|to)\s+(?:french|chinese|english|japanese|spanish|german)\b/i;
const isEnglishFishSymptom = (question: string) => {
  const affirmed = affirmedEnglishSymptoms(question);
  return !explicitEnglishOtherTask.test(question)
    && englishFishSubject.test(question)
    && (englishSymptom.test(affirmed) || englishMultipleDeaths.test(affirmed));
};

const buildEnglishFishSymptomTriage = (input: AquariumQaAskInput): AquariumQaAskOutput => {
  const question = input.question;
  const context = input.context?.aquariumSummary || '';
  const affirmative = affirmedEnglishSymptoms(question);
  const deaths = englishMultipleDeaths.test(affirmative);
  const rapid = englishRapidBreathing.test(affirmative) || /\bBreathing\s*:\s*rapid\b/i.test(context);
  const breathingKnown = rapid
    || /\bBreathing\s*:\s*(?:normal|not sure)\b/i.test(context);
  const onsetKnown = /\bOnset\s*:\s*(?:today|days|not sure)\b/i.test(context)
    || /\b(?:yesterday|today|for \d+ days?)\b/i.test(question);
  const urgent = rapid || deaths;
  const reason = deaths
    ? 'You reported multiple fish deaths. Check oxygenation, filter operation and recent tank changes; this does not establish a single cause.'
    : rapid
      ? 'Fast breathing or surface gasping may involve oxygen, water quality or gill irritation; the description alone cannot identify the cause.'
      : englishDamagedFins.test(affirmative) || englishRubbing.test(affirmative)
        ? 'Rubbing or damaged fins can have different causes, including irritation or injury. The appearance alone does not establish an infection.'
        : englishAppetiteOrHiding.test(affirmative)
          ? 'Hiding, refusing food or reduced activity is a change worth checking, but does not establish a specific disease.'
          : 'This is an observation to investigate, not enough evidence for a diagnosis.';
  const first = rapid
    ? 'Improve aeration now and check that the filter outlet moves the surface. Seek an aquatic veterinarian promptly if breathing difficulty continues.'
    : deaths
      ? 'Check aeration and filtration immediately and watch the remaining fish for breathing trouble. Seek aquatic professional help for repeated or rapid deaths.'
      : 'Check the fish\'s breathing, filter flow and surface movement first; observe whether other fish are affected.';
  const clarification = !breathingKnown
    ? {
      id: 'breathing' as const,
      prompt: 'How is the fish breathing now?',
      options: [
        { label: 'Looks normal', value: 'Breathing: normal' },
        { label: 'Very fast', value: 'Breathing: rapid' },
        { label: 'Not sure', value: 'Breathing: not sure' },
      ],
    }
    : !onsetKnown
      ? {
        id: 'onset' as const,
        prompt: 'When did this start?',
        options: [
          { label: 'Today', value: 'Onset: today' },
          { label: 'A few days ago', value: 'Onset: days' },
          { label: 'Not sure', value: 'Onset: not sure' },
        ],
      }
      : undefined;
  const answer = [
    'Conclusion: ' + (urgent
      ? 'This needs prompt attention, but the cause is not confirmed.'
      : 'The fish may be unwell, but the description alone cannot identify a disease.'),
    'Reason: ' + reason,
    'Next step: ' + first,
    'If you have ammonia or nitrite readings, verify them; you can check aeration and filtration even without test equipment. Avoid guessing a medicine, dose, salt level or universal temperature change.',
    clarification ? 'Follow-up: ' + clarification.prompt : '',
  ].filter(Boolean).join('\n\n');
  return {
    answer,
    answerMode: 'safe_guidance',
    risk: urgent ? 'high' : 'medium',
    requiresClarification: Boolean(clarification),
    clarification,
    mentionedSpeciesIds: input.context?.selectedSpeciesIds ?? [],
    suggestedActions: [{ type: 'open_aquarium', label: 'Aquarium details (optional)' }],
    sources: [],
    grounding: { canonicalUnitIds: [], externalEvidenceIds: [] },
  };
};

// Preserve established source-backed Care workflows (white spot confirmation,
// urgent gasping, documented fighting and injury). The special triage route
// is for *non-specific* symptoms which currently get species facts instead.
const establishedCareIntent = /白点病|白点|浮头|大口喘|追咬|追着啄|掉鳞|缸水.{0,7}(?:发白|变白).{0,15}喘/iu;
const normalSleepQuestion = /(?:睡觉|睡眠|睡着|关灯后不动)/iu;
// Prolonged or newly changed hiding is a keeper-observed behavior worth
// a simple oxygen/breathing check, not a diagnosis. Negated and landscaping
// questions are explicitly excluded; established urgent Care routes stay put.
const reportedNewHiding = (question: string) =>
  /(?:一直|最近|突然|老是|总|整天|这几天).{0,14}(?:躲|藏)|(?:躲|藏).{0,9}(?:不出来|不露面)/u.test(question)
  && !/(?:没有|没|不|并未|不是).{0,6}(?:躲|藏)|(?:打算|计划|想让|希望|布置|造景|种植|摆放|设计).{0,20}(?:躲|藏)/u.test(question)
  && !/(?:怎么|如何).{0,14}(?:布置|种|摆放|设计)/u.test(question);
// Slower movement is an observation, not an affirmative flip/buoyancy
// emergency. A negated flip must not be reintroduced by the keyword route.
const reportedSlowActivity=(question:string)=>
  /(?:活动|行动)(?:变得|变)?(?:很|特别)?慢|游(?:得|动得)?(?:很|特别)?慢|行动迟缓/u.test(question)
  && !/(?:没有|没|不是|并非|不)(?:活动慢|游得慢|行动迟缓)/u.test(question);
export const isAquariumSymptomTriageQuestion = (question: string) => isEnglishFishSymptom(question) || (
  aquaticAnimal.test(question)
  && (symptoms.test(removeNegatedNewSignals(question)) || reportedNewHiding(question) || reportedSlowActivity(question))
  && !establishedCareIntent.test(removeNegatedNewSignals(question))
  && !normalSleepQuestion.test(question)
  && !ignoreNegatedNoIncident.test(question)
);

// A keeper reporting a *new colour change* is asking about an observation,
// not necessarily about breeding. Matching an exact Species social-behavior
// passage does not establish a diagnosis or permission to guess a cause.
// Keep this lane narrow: explicit breeding questions and acute symptoms stay
// in their existing specialist routes. No biological source is invented.
const reportedFishColourChange=(question:string)=> /(?:鱼|孔雀|斗鱼|锦鲤|金鱼|灯鱼|鼠鱼)/u.test(question)
  && /(?:变(?:得)?红|发红|红了|(?:突然|出现|一块|局部).{0,5}红斑)/u.test(question)
  && !/(?:没有|没|不|未)(?:真的|实际|看到|发现|出现|变得)?(?:变红|发红|红了)/u.test(question)
  && !/(?:怎么|如何|怎样)(?:让|使|把).{0,12}(?:变红|发红|红了)/u.test(question)
  && !/(?:鱼缸水|缸水|水体|水|灯光|饲料|食物|底砂|背景).{0,4}(?:变红|发红)/u.test(question)
  && !/(?:鳃(?:部)?发红|出血|溃烂|肿胀)/u.test(question)
  && !/(?:产卵|下蛋|不生娃|生小鱼|繁殖|发情|配对|守洞|护巢|求偶|孵化)/u.test(question)
  && !/(?:呼吸|喘|浮头|拒食|不吃|食欲差|蹭缸|擦缸|烂鳍|伤口|流血|掉鳞|死亡|白点|被咬|追咬|生病|患病)/u.test(question);
const buildFishColourObservation=(input:AquariumQaAskInput):AquariumQaAskOutput=>{
  const q=input.question;
  const localRedness=/(?:局部|一块|一片|红斑|鳃部|鳍根|充血|伤处).{0,8}(?:红|斑)|红斑/u.test(q);
  const normalFeeding=/吃食正常|进食正常|食欲正常|吃东西正常|还(?:会|能|在)吃/u.test(q);
  const first=localRedness
    ?'你描述了局部发红或红斑，先排除擦伤等异常，不能只按正常发色或繁殖处理。'
    :'鱼的体色变红，单凭颜色还不能判断是正常变化、繁殖表现还是异常症状。';
  const steps=[
    '先看颜色是全身均匀变深，还是只有鳃、腹部、鳍根等局部发红；记下何时开始，最好用同样光线拍照比较。',
    (normalFeeding?'既然你说进食正常，仍要看呼吸、游姿和其他鱼是否也异常；':'同时观察呼吸、进食、游姿及同缸鱼有无异常；')
      +'先保持过滤、供氧和原有水温稳定，不要凭颜色自行下药、加盐或升温。若出现明显破损、呼吸急促或持续拒食，应尽快寻求水生动物专业兽医帮助。',
  ];
  return {
    answer:['结论：'+first,'现在可以怎么做：\n• '+steps.join('\n• '),
      '追问：红色是全身均匀变深，还是仅在某个部位出现红斑？'].join('\n\n'),
    answerMode:'safe_guidance',risk:localRedness?'medium':'low',requiresClarification:true,
    mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
    suggestedActions:[],sources:[],
    grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
  };
};

export const buildAquariumSymptomTriage = (input:AquariumQaAskInput):AquariumQaAskOutput | null => {
  const question=input.question;
  if(reportedFishColourChange(question))return buildFishColourObservation(input);
  if (!isAquariumSymptomTriageQuestion(question)) return null;

  if (isEnglishFishSymptom(question)) return buildEnglishFishSymptomTriage(input);
  const affirmativeSymptoms=removeNegatedNewSignals(question);
  const context=input.context?.aquariumSummary||'';
  const combined=question+'；'+context;
  // Saved tank configurations sometimes display a target/default temperature
  // (e.g. '60L · 25°C'). It is NEVER an observed thermometer result.
  // Strip target/setpoint numerals instead of discarding the entire segment:
  // another part of the same segment may still contain a genuine test result.
  const withoutTarget=(text:string)=>text.replace(
    /(?:目标|预设|设定|默认)(?:水温|温度)?\s*[:：]?\s*\d+(?:\.\d+)?\s*(?:℃|°?[Cc]|度)?/giu,' ',
  );
  const measuredContext=context.split('；').map(withoutTarget).filter(piece =>
    !/非实测|未实测/iu.test(piece)
    && /水温与水质|实测|当前水温|水质检测|氨|亚硝酸盐|NO2|NH3/iu.test(piece)).join('；');
  const measuredText=withoutTarget(question)+'；'+measuredContext;
  const hasTemp=waterMeasured(measuredText,/(?:水温|温度)\s*(?::|：|=|是|为|约)?\s*\d+(?:\.\d+)?\s*(?:℃|°?[cC]|度)?|\d+(?:\.\d+)?\s*(?:℃|°\s*[Cc])/iu)
    && !/(?:目标水温|目标温度|非实测|未实测)\s*\d+(?:\.\d+)?/iu.test(question);
  const ammoniaMatch=measuredText.match(/(?:氨氮|氨|NH3|NH4)\s*(?::|：|=|是|为|测到|测得)?\s*(\d+(?:\.\d+)?)/iu);
  const nitriteMatch=measuredText.match(/(?:亚硝酸盐|NO2)\s*(?::|：|=|是|为|测到|测得)?\s*(\d+(?:\.\d+)?)/iu);
  const bothMeasuredZero=/(?:氨|氨氮)和亚硝酸盐(?:都)?(?:测到|测得|为|是)\s*0(?:\.0+)?/iu.test(measuredText);
  const hasAmmonia=Boolean(ammoniaMatch)||bothMeasuredZero;
  const hasNitrite=Boolean(nitriteMatch)||bothMeasuredZero;
  // Users often report detectable nitrogen without a numeric concentration.
  // Treat the *reported presence* as a water-quality concern, never as a
  // fabricated reading or a confirmed cause of fish illness/death.
  const ammoniaDetected=/\b(?:NH3|NH4)\b\s*(?:有|测到|测出|检出)?\s*(?:一点点|有点|偏高|超标|检出|升高)|(?:氨氮|氨)\s*(?:有|测到|测出|检出)?\s*(?:一点点|有点|偏高|超标|检出|升高)/iu.test(measuredText);
  const nitriteDetected=/(?:亚硝酸盐|NO2)\s*(?:有|测到|测出|检出)?\s*(?:一点点|有点|偏高|超标|检出|升高)/iu.test(measuredText);
  const ammoniaNonzero=Boolean(ammoniaMatch && Number(ammoniaMatch[1])>0)||ammoniaDetected;
  const nitriteNonzero=Boolean(nitriteMatch && Number(nitriteMatch[1])>0)||nitriteDetected;
  const repeatedDeaths=/连续.{0,5}(?:死|死亡)|一条条死|接连.{0,5}(?:死|死亡)|死掉|(?:每天|每日|天天).{0,5}(?:死|死亡)|(?:死(?:了|掉)?|死亡)\s*(?:[2-9]|[二两三四五六七八九十])\s*(?:条|只)/iu.test(affirmativeSymptoms)
    && !/(?:没有|未见|并未).{0,6}(?:每天|每日|天天).{0,5}(?:死|死亡)/u.test(affirmativeSymptoms);
  const observedEyeLocation=/眼睛旁边肿|眼周.{0,6}(?:鼓|肿)|眼球.{0,6}(?:凸|鼓|肿)|眼睛.{0,6}(?:凸|鼓)|眼眶.{0,6}(?:鼓|肿)/iu.test(combined);
  const urgent=reportedBreathing(combined)||repeatedDeaths
    || (injury.test(question) && /竖着游|游不稳|侧翻|受伤|流血|掉鳞|不吃|拒食|趴底/iu.test(question))
    || (headSwelling.test(question)&&/不活跃|不怎么游|不动|不吃/iu.test(question));
  const cause=repeatedDeaths
    ? (ammoniaNonzero||nitriteNonzero
      ? '你描述了鱼接连死亡，同时报告含氮水质指标有检出或非零读数。需要优先排查供氧、过滤和氮循环，但不能据此确定唯一死因。'
      : '鱼接连死亡是需要立即关注的异常；即使暂时没有检测工具，也应先排查供氧、过滤和水质变化，不能直接确定病因。')
    : headSwelling.test(question)
    ? /眼球凸出|眼球突出|眼睛鼓出来/iu.test(combined)
      ? '你描述的是眼球凸出。先观察单侧还是双侧、有无外伤以及游姿变化；仅凭眼部外观不能确定具体病因。'
      : observedEyeLocation
      ? '你补充的是眼睛附近外观异常，需要先区分眼周局部肿胀和眼球本身凸出；仅凭这些外观仍不能确定具体病因。'
      : /整个头变大|整个头部变大/iu.test(combined)
      ? '你描述的是整个头部变大，先确认是否对称、是否伴随眼部变化和游动失衡；不能凭外观判定疾病。'
      : '头部外观改变需要先区分整体变形、局部肿块与眼球突出；缺少这些观察时，不能确定具体病因。'
    : bellySwelling.test(question)
    ? /腹部变化：今天突然胀大/iu.test(combined)
      ? '你说腹部今天突然变大，应优先观察游姿、呼吸和摄食变化；不能仅凭腹胀断定怀孕或感染。'
      : /腹部变化：几天变大/iu.test(combined)
      ? '你描述腹部几天内逐渐变大，需要结合摄食、排便与行为变化继续排查，不能直接确诊。'
      : '腹部膨胀和活动减少可能出现在不同情况下，不能只凭外观断言是怀孕、便秘或感染。'
    : spots.test(question)
    ? '皮肤白点可能涉及多种情况，单凭肉眼看到的白点不能直接确诊。'
    : reportedBreathing(combined)
    ? '呼吸急促或浮头可能与供氧、水质或鳃部问题有关，不能只按一种原因处理。'
    : tailDamage.test(affirmativeSymptoms)
    ? '你描述了尾鳍或尾部破损'+(gillIrritation.test(affirmativeSymptoms)?'，还伴有蹭缸等行为':'')+'；需要检查水质、是否被啄伤及变化速度，不能据此外观确定感染或直接用药。'
    : gillIrritation.test(affirmativeSymptoms)
    ? '你描述了鳃部发红或蹭缸；先核对呼吸、水质和近期变化，这些表现不能单独证明寄生虫或细菌感染。'
    : injury.test(question)
    ? '同缸鱼持续欺负或攻击并伴随游姿异常时，先制止继续受伤，再核对空间、鱼种和近期变化；不能仅凭追赶确定是领地争斗。'
    : reportedNewHiding(question)
    ? '你观察到鱼近期持续躲藏。躲藏也可能是受惊或寻求遮蔽，但要结合呼吸、摄食、同缸鱼行为和近期环境变化判断，不能据此断言生病或完全正常。'
    : '活动、摄食或游姿异常可能有不同诱因，需要结合水质、呼吸状态和出现时间排查，不能直接确诊。';
  const first=reportedBreathing(combined)
    ? '先改善供氧，确认气泵、过滤出水和水面扰动正常；如果鱼持续呼吸困难，应尽快寻求水生动物专业兽医帮助。'
    : repeatedDeaths && (ammoniaNonzero||nitriteNonzero)
    ? '先确认增氧与过滤正常，并尽快复核氨和亚硝酸盐检测的试剂、单位与时间；出现持续死亡应尽快寻求水生动物专业人员帮助。'
    : repeatedDeaths
    ? '先确认供氧、出水和过滤运转正常，并观察剩余鱼的呼吸；短时间有多条鱼死亡应尽快联系水生动物专业人员帮助排查。'
    : injury.test(question)
    ? '如果仍在持续追咬或受伤，先用安全隔板或合适的独立容器降低继续受伤的风险，并保持稳定供氧。'
    : '先观察鱼的呼吸是否急促，同时确认过滤和供氧正常；保持水温稳定，避免反复惊扰。';
  const measurementAction=ammoniaNonzero||nitriteNonzero
    ? '你报告'+[ammoniaNonzero?'氨':'',nitriteNonzero?'亚硝酸盐':''].filter(Boolean).join('和')+'有检出或非零读数'+((ammoniaDetected&&!ammoniaMatch)||(nitriteDetected&&!nitriteMatch)?'（具体浓度尚不明确）':'')+'，优先复核测量时间、单位和试剂，并排查过滤与水质变化；不能仅凭这个结果确定病因。'
    : bothMeasuredZero
    ? '你已报告氨和亚硝酸盐测得为零；这些读数不能排除溶氧、温度变化或鳃部问题。先保持供氧并观察呼吸，必要时复核读数。'
    : hasAmmonia&&hasNitrite&&hasTemp
    ? '你已提供氨、亚硝酸盐和水温读数；保留记录并观察是否有变化。单次检测结果不能排除其他问题，必要时再复测。'
    : '若有测试工具，只需补测尚不清楚的水质指标；没有仪器也可以先检查供氧、过滤和鱼的行为变化。';
  // Ask only the next information-rich question; the user may choose unknown.
  const hasLocationAnswer=/症状位置\s*[:：]|单侧肿块|单边肿|整个头|眼睛鼓|眼球突|眼周|眼睛旁边肿|眼球凸出/iu.test(combined);
  const hasBellyAnswer=/腹部变化\s*[:：]|突然胀|几天变大|逐渐变大|持续几天/iu.test(combined);
  const hasBreathingAnswer=/呼吸情况\s*[:：]|呼吸正常|呼吸平稳/iu.test(combined)
    ||negatedBreathing.test(combined)||reportedBreathing(combined);
  const hasOnsetAnswer=/持续时间\s*[:：]|出现多久|昨天|今天|这两天|几天|一周|刚刚|突然/iu.test(combined);
  const clarification = headSwelling.test(question) && !hasLocationAnswer ? {
    id:'swelling_location' as const,
    prompt:'变大的是哪个位置？',
    options:[
      {label:'眼睛鼓出来',value:'症状位置：眼球凸出'},
      {label:'眼睛旁边肿',value:'症状位置：眼睛旁边肿'},
      {label:'整个头变大',value:'症状位置：整个头变大'},
      {label:'不清楚',value:'症状位置：不清楚'},
    ],
  } : bellySwelling.test(question) && !hasBellyAnswer ? {
    id:'belly_change' as const,
    prompt:'肚子什么时候开始变大？',
    options:[
      {label:'今天突然',value:'腹部变化：今天突然胀大'},
      {label:'几天来逐渐变大',value:'腹部变化：几天变大'},
      {label:'不清楚',value:'腹部变化：不清楚'},
    ],
  } : !hasBreathingAnswer ? {
    id:'breathing' as const,
    prompt:'鱼现在呼吸怎么样？',
    options:[
      {label:'看起来正常',value:'呼吸情况：呼吸正常'},
      {label:'很急促',value:'呼吸情况：呼吸急促'},
      {label:'不清楚',value:'呼吸情况：不清楚'},
    ],
  } : !hasOnsetAnswer ? {
    id:'onset' as const,
    prompt:'这种情况持续多久了？',
    options:[
      {label:'今天开始',value:'持续时间：今天开始'},
      {label:'两三天了',value:'持续时间：持续两三天'},
      {label:'不清楚',value:'持续时间：不清楚'},
    ],
  } : undefined;
  const invertebratePresent=/米虾|樱花虾|水晶虾|(?:有|养|还有|和|跟|放了).{0,8}虾|(?:有|养|还有|和|跟|放了).{0,8}螺|缸里有螺/u.test(question);
  const requestedTreatment=/能放药|能下药|放药吗|用药吗|下药吗|药物|想用药|该下药|怎么救/u.test(question);
  const skinSpots=spots.test(affirmativeSymptoms);
  const invertebrateCaution=invertebratePresent&&(requestedTreatment||skinSpots)
    ? '你已说明缸里有虾或螺，它们可能对部分鱼药敏感；在未辨明病因、药品成分及对缸内生物的安全性前，不要全缸试药。'
    : '';
  const directMedicineChoice=invertebratePresent&&requestedTreatment
    ? '先不要直接向含虾或螺的鱼缸下药；' : '';

  // Preserve a separately reported water appearance in the urgent first reply.
  // It is an observation, not a diagnosis of bacterial bloom or filter failure.
  const cloudyWithBreathing=reportedBreathing(combined)
    && /(?:缸水|鱼缸(?:里的)?水|水体|水).{0,10}(?:像牛奶|像米汤|变白|发白|奶白|浑浊)/u.test(affirmativeSymptoms)
    && !/(?:没有|没|不|并非).{0,6}(?:变白|发白|奶白|浑浊)/u.test(question);
  const answer=[
    '结论：'+directMedicineChoice+(repeatedDeaths
      ? '你已报告鱼接连死亡'+(reportedBreathing(combined)?'，存活的鱼还在水面喘气':'')+'；这是需要立即排查的异常状态。'
      : urgent?'这属于需要尽快排查的异常状态。':'这说明鱼目前可能有异常，需要进一步观察。')+'目前无法仅凭描述确定病因，但可以先采取安全措施。',
    '原因：\n• '+cause+(cloudyWithBreathing?'\n• 你同时描述了水发白或浑浊；水色不能单独确定原因，应一并检查近期过滤、投喂和水质变化。':''),
    '下一步：\n• '+first
      +(invertebrateCaution?'\n• '+invertebrateCaution:'')
      +'\n• '+measurementAction
      +'\n• 暂不按猜测自行加药、加盐或大幅升温；若明显恶化、失去平衡或持续无法进食，请尽快联系水生动物专业兽医。',
    clarification?'追问：'+clarification.prompt:'补充信息：目前可以先按上述步骤观察，如情况变化再描述即可。',
  ].join('\n\n');
  return {
    answer,answerMode:'safe_guidance',risk:urgent?'high':'medium',
    requiresClarification:Boolean(clarification),clarification,
    mentionedSpeciesIds:input.context?.selectedSpeciesIds??[],
    suggestedActions:[{type:'open_aquarium',label:'查看鱼缸资料（可选）'}],
    sources:[],grounding:{canonicalUnitIds:[],externalEvidenceIds:[]},
  };
};
