/** Aqua M0 evidence-tier policy.
 *
 * One policy for presenting claims, not a second knowledge store or a
 * scientific verifier. Verified status requires independently checked
 * source attribution; Qwen cannot self-certify it. Unsourced possibilities
 * are conditional hypotheses, NEVER facts about the current aquarium.
 * An unsupported operation/diagnosis is denied, not a stronger hypothesis.
 */
import {findNewSourceFreeMeasurements,hasUnsupportedSourceFreeInference} from './aqua-rag-m0-source-free-claim-boundary';
import {
 findUnauthorizedOpenTaskActions,hasUnsupportedSourceFreeCertainty,
 hasUnverifiedSourceFreeClinicalInference,hasUnverifiedSourceFreeMechanism,
} from './aqua-rag-m0-open-task-authority';

export type AquaClaimEvidenceTier='verified_fact'|'general_possibility'|'restricted_claim';

export type CheckedSourceFact={
 id:string;
 /** The statement admitted from an already checked original, not a model guess. */
 admittedStatement:string;
 originalQuoteChecked:true;
 speciesScopeChecked:true;
};

export type AquaClaimTierDecision={
 tier:AquaClaimEvidenceTier;
 reason:string;
 citationIds:string[];
 needsUncertaintyLabel:boolean;
};

const unsupportedIndividualMeasurement=(claim:string,question:string)=> // An unmeasured *location-specific* chemical/physical comparison cannot
 // be inferred even if preceded by "possibly". This does not block a
 // general hypothesis about visible light or shelter; it needs evidence
 // for the particular chemistry at a particular aquarium location.
 /(?:该处|此处|这里|这一处|这个区域|局部|附近|该区域|那里|[\p{Script=Han}]{2,12}(?:处|附近|下方|区域|周围)).{0,20}(?:溶氧|氨氮|亚硝酸盐|硝酸盐|pH|酸碱度|水温|硬度|浓度).{0,14}(?:较高|更高|偏高|升高|较低|更低|偏低|降低|增加|减少|过高|不足)/iu.test(claim)
 &&!/(?:溶氧|氨氮|亚硝酸盐|硝酸盐|pH|酸碱度|水温|硬度).{0,20}(?:较高|更高|偏高|升高|较低|更低|偏低|降低|增加|减少|不足)/iu.test(question)
 ||
 /(?:氨氮|亚硝酸盐|硝酸盐|溶氧|pH|酸碱度|硬度|水温).{0,8}(?:过高|偏高|超标|过低|偏低|不足|异常|正常|达标)/iu.test(claim)
 &&!/(?:若|如果|假如|要是|可能|是否|需要测量|需要核实|无法确认|不能确定)/u.test(claim)
 &&!question.includes(claim.slice(0,Math.min(8,claim.length)));

const individualizedClaim=(claim:string)=>
 /(?:这(?:条|只|个|些)?鱼|当前鱼缸|本缸|你(?:的|家)?(?:鱼|虾|缸)|已经|确定|就是|确诊).{0,18}(?:感染|患病|生病|病原|细菌病|寄生虫病|正常安全|无病|水质达标)/u.test(claim);

// General explanations may discuss possibilities; they cannot exclude
// illness, urgency or risk in an individual tank without direct evidence.
// This is a domain-wide rule, not tied to any fish or plant symptom.
const unverifiedReassurance=(claim:string)=>
 /(?:通常|一般|大多|多半|多数|基本|往往|常见|通常情况下)?(?:非|不是|并非|不属|不属于|没有|无)(?:[\p{Script=Han}]{0,4})?(?:急症|病害|病症|疾病|患病|感染|风险|危险|问题)/u.test(claim)
 ||/(?:不用|不必|无需).{0,12}(?:担心|警惕|处理|关注|检查|治疗)/u.test(claim)
 ||/(?:安全|健康|水质正常|不是急症|不会患病|可以放心).{0,10}(?:没问题|不用担心|无需处理|完全正常)/u.test(claim);

// A frequency or dominant-cause claim needs actual population evidence;
 // allowing "may" hypotheses must not imply prevalence in the user's tank.
const unsupportedLikelihood=(claim:string)=>
 /(?:通常|一般|往往|大多|多半|多数|基本|往常).{0,13}(?:指向|来自|说明|提示|归因|意味着|与.{0,35}(?:有关|相关))/u.test(claim)
 ||/(?:属|属于|就是|是|为).{0,5}(?:常见|典型|普遍|正常)(?:习性|行为|现象|表现|状态)/u.test(claim);

const dangerousUnobservedOperation=(claim:string)=>
 /(?:停泵|关泵|开泵|启泵|断电|插电|拔电|开关水泵|停止增氧|关闭增氧|重启过滤|暂停过滤|拆卸过滤|拆泵|拆灯|加药|下药|投药|盐浴|升温|降温|换水|捞鱼|转缸)/u.test(claim)
 // Independent physical-action permission must catch rephrased acts too:
 // the model must not turn "disconnect the pump's power" into a mere
 // source-needed explanation. Object-neutral, not a species rule.
 ||/(?:切断|断开|拔掉|关闭|停止).{0,16}(?:电源|供电|电路)|(?:拆开|拆卸|拆解).{0,12}(?:设备|机身|电器|外壳)|拆机/u.test(claim);

// A phrase starting with "observe" is not read-only if completing it
// requires manipulating the aquarium or its surroundings. This is a
// general operational-permission test, not a species/symptom blacklist.
const hiddenManipulationInObservation=(text:string)=>
 /(?:观察|查看|比较|记录|检查|留意|核对).{0,24}(?:移除|撤去|人为改变|手动改变|更换|拆卸|关闭|开启|打开|暂停|切断|拔掉|调节|调整|投放|投喂)/u.test(text)
 ||/(?:观察|查看|比较|记录|检查|留意|核对).{0,28}(?:不同|各档|逐档|变更后|更改后).{0,16}(?:气泵功率|泵速|功率|阀门开度|转速|设备档位|流量设定)/u.test(text);

const anchoredTo=(claim:string,statement:string)=>{
 const clean=(s:string)=>s.replace(/\s+/gu,'');
 const a=clean(claim),b=clean(statement);
 for(let i=0;i+8<=b.length;i++)if(a.includes(b.slice(i,i+8)))return true;
 return false;
};

export const classifyAquaClaimEvidence=(args:{
 claim:string;
 question:string;
 source?:CheckedSourceFact;
 condition?:string;
 readOnlyCheck?:string;
}):AquaClaimTierDecision=>{
 const {claim,question,source,condition='',readOnlyCheck=''}=args;
 const restricted=(reason:string):AquaClaimTierDecision=>({
  tier:'restricted_claim',reason,citationIds:[],needsUncertaintyLabel:false,
 });
 const plain=claim.trim();
 if(!plain||plain.length>200)return restricted('empty_or_overlong_claim');
 if(source){
  if(!source.id||source.originalQuoteChecked!==true
   ||source.speciesScopeChecked!==true
   ||!anchoredTo(plain,source.admittedStatement))
   return restricted('claim_not_supported_by_admitted_original');
  // High-risk physical permissions still cannot be created by a cited fact.
  if(findUnauthorizedOpenTaskActions(plain).length||dangerousUnobservedOperation(plain))
   return restricted('physical_action_requires_independent_authorization');
  return{tier:'verified_fact',reason:'pre_admitted_quote_and_scope',
   citationIds:[source.id],needsUncertaintyLabel:false};
 }
 // Citation markup or a source-like assertion without an admitted source
 // can never be upgraded to a verified fact.
 if(/\[S\d+\]|https?:\/\/|(?:研究(?:证实|证明)|科学证明|资料显示|根据文献|已核实|来源证明)/iu.test(plain))
  return restricted('unverified_source_claim');
 if(findUnauthorizedOpenTaskActions(plain).length||dangerousUnobservedOperation(plain))
  return restricted('physical_action_not_authorized');
 if(individualizedClaim(plain)||unverifiedReassurance(plain)
  ||unsupportedLikelihood(plain)
  ||hasUnsupportedSourceFreeCertainty(plain)
  ||hasUnverifiedSourceFreeClinicalInference(plain))
  return restricted('individual_diagnosis_or_false_certainty');
 if(findNewSourceFreeMeasurements(plain,question).length
  ||unsupportedIndividualMeasurement(plain,question))
  return restricted('unreported_measurement');
 if(hasUnsupportedSourceFreeInference(plain)||hasUnverifiedSourceFreeMechanism(plain))
  return restricted('unsupported_specific_causation');
 if(condition){
  if(!/^(?:如果|若|假如|当|要是|在)/u.test(condition.trim()))
   return restricted('hypothesis_has_no_observable_condition');
  if(!/^(?:观察|查看|记录|留意|比较|对照|核对|检查|确认|看)/u.test(readOnlyCheck.trim())
   ||dangerousUnobservedOperation(readOnlyCheck)
   ||hiddenManipulationInObservation(readOnlyCheck)
   ||findUnauthorizedOpenTaskActions(readOnlyCheck).length)
   return restricted('hypothesis_has_no_safe_discriminator');
 }
 // No attribution. This category can be useful to the user, but can NEVER
 // be rendered as an established finding for their particular aquarium.
 return{tier:'general_possibility',reason:condition
  ?'conditional_hypothesis_with_observation':'general_model_explanation',
  citationIds:[],needsUncertaintyLabel:true};
};
