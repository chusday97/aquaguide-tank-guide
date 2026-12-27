/**
 * Fail-soft calibration of unsupported certainty in V2 local Shadow answers.
 *
 * This is NOT claim verification and never upgrades/cites a source. It
 * classifies linguistic risk in uncited claims and narrows unsupported
 * certainty while preserving conditional explanations and user observations.
 *
 * Segments with a successfully admitted citation remain byte-for-byte
 * intact. This avoids rewriting an exact reviewed field's wording.
 */
export type AquaV2UncitedCalibration={text:string;changes:number};
export type AquaV2UncitedClaimRisk=
 |'prevalence_or_frequency'
 |'categorical_inference'
 |'causal_assertion'
 |'unsupported_time_prediction'
 |'source_attribution_without_citation'
 |'normality_claim'
 |'unreviewed_pairing_confirmation'
 |'uncited_precise_environment_parameter';export type AquaV2UncitedClaimAudit=Readonly<{
 segments:readonly {text:string;risks:readonly AquaV2UncitedClaimRisk[]}[];
 status:'needs_source_review';
 citationEligible:false;
}>;
export type AquaV2EvidenceBoundary=Readonly<{
 supportedScope:string;
 notEstablished:readonly string[];
}>;

const vulnerablePhrases:readonly [RegExp,string][]=[
 [/(?<!不|未|没|不是|并不是|并非|不算)(?:很|比较|非常)常见(?=[，。！？；（）)]|$)/gu,'是否常见尚无可靠依据'],
 [/(?<!不|未|没)最常见的原因是/gu,'可能的原因之一是'],
 [/(?<!不|未|没)最常见原因是/gu,'可能的原因之一是'],
 [/(?<!不|未|没)最常见的是/gu,'一种可能的情况是'],
 [/(?<!不|未|没)最常见是/gu,'一种可能是'],
 [/(?<!不|未|没)最可能的(?:两个|几|一些)?(?:方向|原因|情况)是/gu,'可能的方向是'],
 [/(?<!不|未|没)最可能是/gu,'可能是'],
 // Unsupported confidence ranking is a general claim type, not a species-specific exception.
 [/(?<!不|未|没|并非)极可能/gu,'可能'],
 [/(?<!不|未|没)十有八九是/gu,'可能是'],
 [/(?<!不|未|没)多半是/gu,'可能是'],
 [/(?<!不|未|没)多半/gu,'可能'],
 [/(?<!不|未|没)毫无疑问是/gu,'可能是'],
 [/(?<!不能|无法|难以|不可|不|未|没)肯定是/gu,'可能是'],
 [/(?<!不能|无法|难以|不可|不|未|没)一定是/gu,'可能是'],
 [/(?<!不|未|没)通常与/gu,'可能与'],
 [/(?<!不|未|没)通常会/gu,'有时可能会'],
 [/(?<!不|未|没)通常/gu,'有时可能'],
 [/(?<!不|未|没)往往会/gu,'有时可能会'],
 [/(?<!不|未|没)往往/gu,'有时可能'],
 [/(?<!不|未|没)常因/gu,'可能因'],
 [/(?<!不|未|没)常偏/gu,'可能偏'],
 [/(?<!不|未|没)常会/gu,'有时可能会'],
 [/(?<!不|未|没)常常/gu,'有时可能'],
 [/(?<!不|未|没)大多会/gu,'部分情况下可能会'],
 [/(?<!不|未|没)大多/gu,'部分情况下可能'],
 [/(?<!不|未|没)习惯(?=把|在|于|会)/gu,'可能会'], [/(?<!不|未|没|可能)需要(?=.{0,16}(?:一公一母|成熟|配对|产卵|繁殖))/gu,'可能需要'],
 [/(?<!不|未|没)就不会(?=.{0,24}(?:产卵|繁殖|孵化|恢复|存活|生长))/gu,'就可能难以'],
 [/(?<!不|未|没)风险会进一步上升/gu,'风险可能上升'],
 [/(?<!不|未|没)攻击风险会进一步上升/gu,'攻击风险可能上升'], [/(?<!不|未|没|不能|无法|不会|可能)会导致/gu,'可能导致'],
 [/(?<!不|未|没|不能|无法|可能)导致/gu,'可能导致'],
 [/(?<!不|未|没|不能|无法|可能)引起/gu,'可能引起'],
 [/(?<!不|未|没|不能|无法|可能|容易)造成/gu,'可能造成'],
 [/(?<!不|未|没|不能|无法|可能)使得/gu,'可能使得'],
 [/(?<!不|未|没|不能|无法|可能)诱发/gu,'可能诱发'],
 [/(?<!不|未|没|不能|无法|可能)触发/gu,'可能触发'],
 [/(?<!不|未|没|可能)会因(?=.{1,28}而)/gu,'可能因'],
 // Do not rewrite the isolated character 因 inside 原因/病因/基因.
 // The clause-level 因…而 check below still handles unsupported causality.
];

const sentenceParts=(text:string)=>text.match(/[^。！？\n]*[。！？\n]?/gu)??[text];
const hasAdmittedCitation=(part:string,approved:ReadonlySet<string>)=>
 [...part.matchAll(/\[(S\d+)\]/gu)].some(m=>approved.has(m[1]));
const explicitUncertainty=/(?:可能|或许|也许|不排除|有时|部分情况下|不能确认|尚未核实|不能仅凭|不代表|未必|不一定|不能据此|无法判断|尚不能)/u;
const locallyUncertain=(text:string,index:number)=>{
 const prefix=text.slice(0,index);
 const clause=prefix.split(/[，,；;。！？]/u).at(-1)??prefix;
 return explicitUncertainty.test(clause);
};
const negatedInferencePrefix=(part:string,index:number)=>{
 const clause=(part.slice(0,index).split(/[，,；;。！？\n]/u).at(-1)??'')
  .replace(/\*+/gu,'').trim();
 // Negation can govern a proof verb across an adverb or observation phrase:
 // "不能直接证明", "无法据此证明", "不能仅凭队形表明".
 // A bare one-character lookbehind misses this scope and creates nonsense
 // like "不能直接只能作为线索". Do not suppress affirmative proof claims.
 return /(?:不(?:能|可|足以|一定能)|无法|难以|不足以|未能|尚不能|不应|不可以|没法)(?:(?:直接|据此|单凭|仅凭.{0,10}|凭.{0,10}|从中|完全|明确|充分|轻易|简单|单独|由此)){0,2}$/u.test(clause)
  ||/(?:不|未|没)$/u.test(clause);
};
const riskTarget=/(?:配对|繁殖|产卵|受精|感染|缺氧|中毒|水质|堵塞|损坏|缺铁|缺乏|疾病|存活率|鱼卵|应激|压力|风险|藻类|过滤故障)/u;const sourceAttribution=/(?:Aqua)?(?:现有|已审核|已核实|权威)?(?:资料|知识|研究|文献|指南)(?:确认|显示|表明|证实|指出|提到)/u;
const exactTimeRange=/(?:数|几|一两|两三|三五|[0-9一二三四五六七八九十]+)(?:\s*(?:到|至|[-–—])\s*(?:数|几|一两|两三|[0-9一二三四五六七八九十]+))?\s*(?:天|周|星期|个月|月|小时|分钟)/u;
const timePrediction=/(?:会|通常|往往|就能|即可|再次|恢复|出现|消失|产卵|孵化|存活|改善)/u;
const appearanceToRiskConclusion=/(鱼[^。！？\n，,；;]{0,22}(?:游动正常|游得正常|正常游动|状态正常|活动正常|看起来正常|没(?:有)?异常|无异常)|(?:没有|没|未见)(?:浮头|喘气)|游姿正常)\s*(?:，|,)?\s*(?:说明|表明|意味着|代表|所以|因此|可见|证明)[^。！？\n，,；;]{0,60}/gu;
const riskConclusions=/(?:缺氧|中毒|水质|溶氧|供氧|影响|风险|油膜)/u;
const downplayPredicate=/(?:没有|没|不大|不高|较低|较小|有限|足够|充足|排除|安全|无碍|正常|良好|没问题|无问题|不严重)/u;

// Guarding a nest/territory is an observation, not evidence of successful pairing.
// Species-neutral; activated only when authoritative evidence says pairing is unknown.
const nestGuarding=/(?:守罐|护罐|守巢|护巢|守洞|护窝|共同守护)/u;
const unverifiedPairingPromotion=/(?:[（(]\s*配对\s*[）)]|排除(?:了)?(?:未建立|没有|尚未)(?:配偶关系|配对)|(?:确认|已经|证明|说明|表明|必然)(?:.{0,6})配对(?:成功)?)/u;
const pairingUncertainty=/(?:不能|不代表|不足以|不等于|并不意味|未确认|无法|尚不能|不可以|不能排除)/u;
const exactWaterTemperature=/(?:\d{1,2}(?:\.\d+)?\s*(?:[-–—~至到]\s*\d{1,2}(?:\.\d+)?)?\s*(?:°\s*C|℃|摄氏度))/gu;
const normalizeUserMeasure=(text:string)=>text.replace(/\s+/gu,'').replace(/℃/gu,'°C').replace(/[-—]/gu,'–');
const uncitedTemperatureEdit=(sentence:string,userFacts:string,onChange:()=>void)=>{
 const userMeasurements=normalizeUserMeasure(userFacts);
  return sentence.replace(/（[^（）]{0,35}(?:\d{1,2}(?:\.\d+)?\s*(?:[-–—~至到]\s*\d{1,2}(?:\.\d+)?)?\s*(?:°\s*C|℃|摄氏度))[^（）]{0,10}）|\d{1,2}(?:\.\d+)?\s*(?:[-–—~至到]\s*\d{1,2}(?:\.\d+)?)?\s*(?:°\s*C|℃|摄氏度)/gu,(span,offset:number)=>{
  const measure=span.match(exactWaterTemperature)?.[0];
  const context=sentence.slice(Math.max(0,offset-65),offset);
  const prescriptive=/(?:建议|应该|必须|推荐|保持|维持|调至|调整为|目标|适宜|最佳|设定)[^。！？\n]{0,62}$/u.test(context);
  if(!measure||(userMeasurements.includes(normalizeUserMeasure(measure))&&!prescriptive))return span;
  onChange();  return span.startsWith('（')?'（具体温度尚无本轮已审核依据）':'具体温度尚未由本轮已审核资料确认';
 });
};
const calibrateApparentNormality=(line:string,onChange:()=>void)=>
 line.replace(appearanceToRiskConclusion,(matched,observation:string)=>{
  const inferred=matched.slice(observation.length);
  if(!riskConclusions.test(inferred)||!downplayPredicate.test(inferred))return matched;
  onChange();
  return observation+'只是目前的观察线索，不能单凭这一点排除供氧或水质风险';
 });

const getUncitedRisks=(part:string):AquaV2UncitedClaimRisk[]=>{
 const risks:AquaV2UncitedClaimRisk[]=[];
 if(nestGuarding.test(part)&&unverifiedPairingPromotion.test(part)&&!pairingUncertainty.test(part))
  risks.push('unreviewed_pairing_confirmation');
 if(exactWaterTemperature.test(part))risks.push('uncited_precise_environment_parameter');
 exactWaterTemperature.lastIndex=0;
 if(/(?:最常见|(?:很|比较|非常)常见|最可能|十有八九|多半|通常|往往|常因|常偏|常会|常常|大多|多数|普遍|习惯(?:把|在|于|会))/u.test(part))
  risks.push('prevalence_or_frequency');
 const inference=part.match(/(说明|表明|意味着|证明|代表|更能支持|足以说明|足以证明)(.{0,100})/u);
  if(inference&&riskTarget.test(inference[2])&&!locallyUncertain(part,inference.index??0)
   &&!negatedInferencePrefix(part,inference.index??0))risks.push('categorical_inference'); const causal=part.match(/(?:会导致|导致|引起|造成|使得|诱发|触发|会因.{1,28}而)/u);
 if(causal&&!locallyUncertain(part,causal.index??0))
  risks.push('causal_assertion');
 if(exactTimeRange.test(part)&&timePrediction.test(part))
  risks.push('unsupported_time_prediction');
 if(sourceAttribution.test(part)&&!/(?:\[S\d+\])/u.test(part))
  risks.push('source_attribution_without_citation');
 const normality=part.match(/(?:这是|属于|算是)(?:正常|常见).{0,8}(?:现象|过程|情况)/u);
 if(normality&&!locallyUncertain(part,normality.index??0))risks.push('normality_claim');
 return risks;
};

/**
 * QA audit only: risk labels identify claims needing evidence review; they
 * do not establish that a claim is false, nor make it citation-eligible.
 */
export const auditUncitedAquaV2Claims=(
 answer:string,verifiedCitationIds:readonly string[]=[],
):AquaV2UncitedClaimAudit=>{
 const approved=new Set(verifiedCitationIds);
 const segments=sentenceParts(answer).flatMap(part=>{
  if(!part.trim()||hasAdmittedCitation(part,approved))return [];
  const risks=getUncitedRisks(part);
  return risks.length?[{text:part.trim(),risks}]:[];
 });
 return {segments,status:'needs_source_review',citationEligible:false};
};

/**
 * Sentence granularity is a conservative editing boundary, NOT proof of
 * entailment. Unsupported possibilities remain possible explanations; the
 * editor narrows ranking, certainty, causal inference and exact forecasts.
 */
export const calibrateUncitedAquaV2Claims=(
 answer:string,verifiedCitationIds:readonly string[],
 evidenceBoundary?:AquaV2EvidenceBoundary,userFacts:string='',
):AquaV2UncitedCalibration=>{ if(!answer)return {text:answer,changes:0};
 const approved=new Set(verifiedCitationIds);
 let changes=0;
 const formatted=sentenceParts(answer).map(part=>{
  if(!part||hasAdmittedCitation(part,approved))return part;
  let edited=calibrateApparentNormality(part,()=>{changes++;});
  if(evidenceBoundary?.notEstablished.includes('配对成功')&&nestGuarding.test(edited)
   &&unverifiedPairingPromotion.test(edited)&&!pairingUncertainty.test(edited)){
   const countObserved=/(?:两条|2条|两只|2只)/u.test(edited);
   edited=(countObserved?'用户观察到两条鱼共同守护某处':'共同守护某处')
    +'只是行为线索，不能仅凭此确认已经配对，也不能排除尚未配对。';
   changes++;
  }
  edited=uncitedTemperatureEdit(edited,userFacts,()=>{changes++;});
  if(evidenceBoundary&&sourceAttribution.test(edited)){
   changes++;
   const excluded=evidenceBoundary.notEstablished.slice(0,7).join('、');
   return '已审核资料仅支持'+evidenceBoundary.supportedScope+'；'+excluded+'尚未由该来源核实。';
  }
  if(exactTimeRange.test(edited)&&timePrediction.test(edited)){
   // In a long model sentence, a time window used for observation or a
   // conditional warning is NOT a forecast about when an outcome will occur.
   // Remove only its unsupported duration rather than deleting the useful
   // observation/action around it. Keep actual recovery forecasts blocked.
   const window=edited.match(exactTimeRange);
   const before=window?edited.slice(0,window.index):'';
   const after=window?edited.slice((window.index??0)+window[0].length):'';
    const monitoringWindow=Boolean(window)
     &&/(?:观察|记录|留意|对比)[^。！？\n]{0,24}$/u.test(before)
     &&/^\s*(?:内|期间)\s*(?:是否|有无|有没有|会否|变化|出现|发生)/u.test(after)
     &&!/(?:通常会|往往会|一定会|必然会|预计会|将会|就能)[^。！？\n]{0,20}$/u.test(before);
    const observationWindow=Boolean(window)
     &&/(?:观察|记录|留意|对比|如果|若|当|接下来)[^。！？\n]{0,24}$/u.test(before)
     && !/^(?:\s*(?:后|内|之内|就|会|能|即可|一定|保证))/u.test(after)
     // A conditional *forecast* such as "若...通常会在数天到几周内产卵"
     // is not an observation window and must retain the strict fallback.
     && !/(?:通常会|往往会|一定会|必然会|预计会|将会|就能)[^。！？\n]{0,20}$/u.test(before)
     && !/(?:天|周|月|小时|分钟|会|产卵|孵化|恢复|好转|必然|一定|通常|往往)/u.test(after.slice(0,32));
    changes++;
    if(monitoringWindow){
     // "留意未来24–48小时内是否变化" is a monitoring request,
     // not a promise that something will recover within that interval.
     // Remove the arbitrary duration but preserve a useful next step.
     edited=before.replace(/(?:未来|接下来)\s*$/u,'后续')
      +after.replace(/^\s*(?:内|期间)\s*/u,'');
    }else if(observationWindow){
     edited=before.replace(/[ \t]+$/u,'')+after.replace(/^[ \t]+/u,'');
    }else return '具体时间目前无法仅凭现有信息可靠预测。';  }
  // An observation can be a clue without proving the biological or technical
  // state inferred from it.
  for(const [phrase,replacement] of vulnerablePhrases){
   edited=edited.replace(phrase,()=>{changes++;return replacement;});
  }
  const inference=edited.match(/(?<!不|未|没)(说明|表明|意味着|证明|代表|更能支持|足以说明|足以证明)(?=.{0,100}(?:配对|繁殖|产卵|受精|感染|缺氧|中毒|水质|堵塞|损坏|缺铁|缺乏|疾病|存活率|鱼卵|应激|压力|风险|藻类|过滤故障))/u);
   if(inference&&!locallyUncertain(edited,inference.index??0)
    &&!negatedInferencePrefix(edited,inference.index??0)){   const inferenceReplacement=inference[1]==='更能支持'?'可以作为线索，但不能单独确认':'只能作为线索，不能单独确认';
   edited=edited.replace(inference[1],inferenceReplacement);
   changes++;
  }
  if(!explicitUncertainty.test(edited)){
   const causalByFactor=edited.match(/^(.*?)(?:会)?因(.{1,28})而(.+?)([。！？]?)$/u);
   if(causalByFactor&&!causalByFactor[1].endsWith('因为')
      &&!causalByFactor[1].trim().endsWith('容易')){
    const subject=causalByFactor[1].replace(/会$/u,'').trim();
    edited=subject+'可能与'+causalByFactor[2].trim()+'有关，但目前无法确认是否会'+causalByFactor[3].replace(/[。！？]$/u,'').trim()+(causalByFactor[4]||'。');
    changes++;
   }else{
    const cause=edited.match(/^(.*?)(?:会导致|导致|引起|造成|使得|诱发|触发)(.+?)([。！？]?)$/u);
    if(cause&&!cause[1].trim().endsWith('容易')){
     edited=cause[1].trim()+'可能与'+cause[2].trim()+'有关，但目前无法确认因果关系'+(cause[3]||'。');
     changes++;
    }
   }
  }
  for(const [phrase,replacement] of vulnerablePhrases){
   edited=edited.replace(phrase,()=>{changes++;return replacement;});
  }
  if(/(?:这是|属于|算是)正常.{0,8}(?:现象|过程|情况)/u.test(edited)&&!explicitUncertainty.test(edited)){
   edited=edited.replace(/(?:这是|属于|算是)(正常.{0,8}(?:现象|过程|情况))/u,'尚不能仅凭现有信息判断为$1');
   changes++;
  }
  return edited;
 }).join('');
 return {text:formatted,changes};
};


