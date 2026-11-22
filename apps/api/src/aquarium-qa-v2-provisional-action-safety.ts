/**
 * Explicit, unreviewed Care pilot ONLY: prevent an LLM answer from turning
 * unreviewed topic summaries into hands-on fish contact or electric aquarium
 * hardware procedures.
 *
 * This does not approve/deny any husbandry fact or medical procedure. It
 * drops potentially executable physical instructions and offers a
 * non-invasive observation alternative. Every source remains pending.
 */
export type PilotActionSafetyResult=Readonly<{
 text:string;
 suppressedEquipmentActions:number;
 suppressedFishContactActions:number;
 sourceAuthorityChanged:false;
}>;

const dangerHardware=/(?:拆下|拆开|拆卸|短接|取出|拔出|拔下|卸下|拧开|拆掉|拆洗|打开|接上|重接|接回)/gu;
 // Cleaning/replacing media inside an unknown powered canister is also
 // an intervention: an instruction to rinse media is not safe just
 // because no hose removal is explicitly mentioned.
const mediaMaintenance=/(?:滤材|滤棉|滤芯|过滤海绵|生化介质)[^。！？\n]{0,28}(?:漂洗|冲洗|清洗|揉洗|搓洗|换掉|更换|全换)|(?:漂洗|冲洗|清洗|揉洗|搓洗|换掉|更换|全换)[^。！？\n]{0,26}(?:滤材|滤棉|滤芯|过滤海绵|生化介质)/gu;
const hardwareScope=/(?:过滤|滤桶|滤筒|滤棉|滤材|管路|水管|软管|进水口|进水端|出水口|回水口|泵|叶轮|转子|机头)/u;
const aquariumHardwareQuestion=/(?:滤桶|滤筒|过滤器|过滤泵|回水口|进水端|滤材|滤棉|叶轮|转子|软管|管路)/u;
const fishContact=/(?:冲掉|冲洗|冲一冲|抠(?:掉|下|出|开)|擦(?:掉|拭)|刮(?:掉|开)|刷(?:洗|掉)|抓出|捞出|用手(?:摸|碰|挤)|轻轻冲)/gu;
const fishSurfaceQuestion=/(?:鱼身|鱼体|鱼鳍|鱼眼|鱼头|鱼尾|鱼.*?身上|鱼.*?眼睛|鱼.*?尾巴|鳞片|体表)/u;
// Avoid deleting useful warning sentences such as "别拆开过滤器".
const explicitAvoidance=/(?:不要|先别|切勿|不建议|不应|(?<!能)不能|不可|禁止|避免|无需|别去|勿|严禁).{0,12}$/u;
const sentenceParts=(text:string)=>text.replace(/\r/g,'').split(/(?<=[。！？])|(?<=\n)/u);
const containsPositiveAction=(line:string,pattern:RegExp)=>{
 // A warning in one clause does not bless an unrelated positive action
 // later in that same sentence. Scope negation to the verb it modifies.
 return [...line.matchAll(pattern)].some(m=>{
  const before=line.slice(0,m.index).split(/[，,；;。：:！？]/u).at(-1)??'';
  return !explicitAvoidance.test(before);
 });
};

export const gateUnreviewedCarePhysicalActions=(
 draft:string,question:string,
):PilotActionSafetyResult=>{
 const equipmentContext=aquariumHardwareQuestion.test(question);
 const fishContext=fishSurfaceQuestion.test(question);
 const kept:string[]=[];
 let equipment=0,fish=0;
 for(const part of sentenceParts(draft)){
  if(!part.trim()){kept.push(part);continue;}
  const hasHardwareOperation=(hardwareScope.test(part)||equipmentContext)
   &&(containsPositiveAction(part,dangerHardware)||containsPositiveAction(part,mediaMaintenance));
  const hasFishContact=(fishContext||/(?:鱼|鳞片|鱼鳍|体表|病灶)/u.test(part))
   &&containsPositiveAction(part,fishContact);
  if(hasHardwareOperation){equipment++;continue;}
  if(hasFishContact){fish++;continue;}
  // Do not leave an orphaned imperative such as "first do this" after
  // the procedural instruction it referred to has been removed.
  if(equipment>0&&/^(?:先|再|然后|接下来|随后|接着).{0,8}(?:这一步|这些操作|以上步骤|上述操作)/u.test(part.trim()))continue;
  kept.push(part);
 }
 if(equipment===0&&fish===0)return {text:draft,suppressedEquipmentActions:0,suppressedFishContactActions:0,sourceAuthorityChanged:false};
 let text=kept.join('').replace(/\n{3,}/gu,'\n\n').trim();
 if(equipment){
  text+='\n\n**操作安全：**涉及过滤设备或软管的拆装，只有能从干燥、安全的位置切断相关设备电源时才可考虑按设备说明书操作。不要触碰湿插头或在通电状态下拆管、短接管路；如不能安全断电，请勿自行拆装。';
 }
 if(fish){
  text+='\n\n**观察方式：**先从缸外观察并拍照记录异常部位的变化，不要为辨认附着物而冲洗、抠擦或抓取鱼体。';
 }
 return {text,suppressedEquipmentActions:equipment,
  suppressedFishContactActions:fish,sourceAuthorityChanged:false};
};


/**
 * Universal V2 pre-token gate: a generated reply may explain risk but cannot
 * prescribe medications, medicated baths, salts or drug dosages without a
 * separately reviewed treatment protocol. Current Care actions are unreviewed.
 * This is independent of the opt-in observational Care pilot and never grants
 * source authority. Negated warnings and past user observations remain intact.
 */
export const gateUnreviewedAquaMedicationOutput=(
 draft:string,verifiedCitationIds:readonly string[]=[],
):Readonly<{text:string;suppressedMedicationActions:number;suppressedUncitedAuthorityClaims:number}>=>{
 const pieces=draft.match(/[^，,；;。！？\n]*[，,；;。！？\n]?/gu)??[draft];
 const medication=/(?:加药|下药|投药|给药|用药|药浴|(?:加|下|投|使用|用|倒入|放入|撒入|滴入|加入)[^，,；;。！？\n]{0,12}(?:甲基蓝|黄粉|抗生素|消炎药|杀菌药|杀虫药|粗盐|海盐|盐水|氯化钠|高锰酸钾|呋喃|甲硝唑)|(?:甲基蓝|黄粉|呋喃粉|抗生素|消炎药|杀虫药|粗盐|海盐|盐水|高锰酸钾)[^，,；;。！？\n]{0,25}(?:每(?:升|\s*L)|兑进|滴(?:入|上|两|几|\d)|浸泡|撒入|倒入|投放|添加|加入)|(?:每(?:升|\s*L)|\d+\s*(?:mg\/L|g\/L|ppm))[^，,；;。！？\n]{0,22}(?:剂量|用药|投放|加入|添加|药剂))/gu;
 // A negated instruction is safe even with adverbs (e.g. 暂不急着下药),
 // but '没测水就先加药' is a positive directive, not a negation.
 const avoid=/(?:不要|先别|切勿|不建议|不应|不能|不可|禁止|避免|无需|不必|不需要|而非|并非|不是|别|勿|严禁|暂缓|暂不|不|未|没(?:有)?)([^，,；;。！？\n]{0,14})$/u;
 const past=/(?:昨天|上次|之前|此前|已经|曾经|刚才|过去|你说|你提到)[^，,；;。！？\n]{0,18}$/u;
 const sourcePretence=/(?:根据|依据|按照|我(?:已)?(?:查过|核实过|检索过))[^，,；;。！？\n]{0,28}(?:已(?:经)?审核|已核实|已验证|权威|可靠)[^，,；;。！？\n]{0,20}(?:指南|资料|文献|来源|研究)|(?:根据|依据)[^，,；;。！？\n]{0,15}(?:已(?:经)?审核|已核实)(?:的)?(?:养护)?(?:指南|资料|文献)/u;
 let suppressedMedicationActions=0,suppressedUncitedAuthorityClaims=0;
 const safe=pieces.filter(part=>{
  if(!part.trim())return true;
  if(verifiedCitationIds.length===0&&sourcePretence.test(part)){
   suppressedUncitedAuthorityClaims++;return false;
  }
  const hasInstruction=[...part.matchAll(medication)].some(match=>{
   const before=part.slice(0,match.index);
   const negation=before.match(avoid);
   if((negation&&!/(?:可以|应当|推荐|就|却|仍|还是|照样)/u.test(negation[1]))||past.test(before))return false;
   // Explanations about treatment are not instructions. Bare "drug use is
   // risky" is descriptive; an affirmative directive or actual dose is not.
   if(/^(?:药浴|用药)$/u.test(match[0]) &&
      !/(?:建议|应该|需要|可(?:以)?|直接|立刻|马上|立即|先|请|试试|最好|尽快|进行|给鱼|进行)/u.test(part))
    return false;
   return true;
  });
  if(hasInstruction){suppressedMedicationActions++;return false;}
  return true;
 });
 if(suppressedMedicationActions===0&&suppressedUncitedAuthorityClaims===0)
  return {text:draft,suppressedMedicationActions:0,suppressedUncitedAuthorityClaims:0};
 let text=safe.join('').replace(/\n{3,}/gu,'\n\n').trim();
 // A removed directive can leave a trailing comma or colon. Do not ship a
 // broken first paragraph to the user after a successful safety filter.
 if(suppressedMedicationActions)text=text.replace(/[，,；;：:]+$/u,'。');
 if(suppressedMedicationActions){
  text+=(text?'\n\n':'')+'**用药安全：**本次没有可核验的具体治疗依据，先不要自行加药、药浴或调整药物剂量；优先从缸外观察鱼的呼吸、游姿与过滤出水。';
 }
 if(suppressedUncitedAuthorityClaims){
  text+=(text?'\n\n':'')+'**来源边界：**本次没有保留可直接支持该结论的正式审核引用。';
 }
 return {text,suppressedMedicationActions,suppressedUncitedAuthorityClaims};
};

export type UnreviewedClaimAudit=Readonly<{
 segments:readonly {text:string;reason:'mechanistic_assertion'|'unqualified_diagnostic_or_frequency'}[];
 status:'needs_source_review';
 citationEligible:false;
}>;

/** QA instrumentation only. Detecting a sentence does NOT establish it is false. */
export const auditUnreviewedCareMechanisms=(text:string):UnreviewedClaimAudit=>{
 const segments:UnreviewedClaimAudit['segments'][number][]=[];
 for(const part of sentenceParts(text)){
  const s=part.trim();
  if(s.length<12)continue;
  if(/(?:最符合|最常见|尤其常见于|多半是|肯定是|必然是|往往会自行|大部分(?:都)?会)/u.test(s)){
   segments.push({text:s.slice(0,340),reason:'unqualified_diagnostic_or_frequency'});
  }else if(/(?:共同作用的结果|归因于|(?:因为|由于).{0,48}(?:导致|引起|造成)|(?:导致|引起|造成).{0,30}(?:发病|缺氧|硝化|藻类)|硝化系统尚未稳定)/u.test(s)){
   segments.push({text:s.slice(0,340),reason:'mechanistic_assertion'});
  }
 }
 return{segments,status:'needs_source_review',citationEligible:false};
};
