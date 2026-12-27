/**
 * Aqua V2 observation-to-conclusion/action sufficiency boundary.
 *
 * A behavioral observation is not a verified diagnosis of aquarium health,
 * water quality, available capacity, or a decision to introduce more fish.
 * This checks claim *function* rather than fish names, and never grants
 * citation authority. It is not a scientific diagnosis or broad NLP judge.
 */
export type AquaV2ObservationSufficiencyResult = Readonly<{
 text:string;
 restrainedVerdicts:number;
 restrainedActions:number;
 sourceAuthorityChanged:false;
}>;

const observableSignal =
 /(?:群游|游动|游泳|游姿|摄食|进食|吃食|呼吸|浮头|躲藏|活动|行为|鱼群|鱼只|鱼体|应激迹象|紧张)/u;
const inferentialForce =
 /(?:说明|证明|代表|表明|意味着|直接体现|直接反映|可以确认|足以确认|即可判断|就能判断|可见|所以|因此)/u;
const unprovenState =
 /(?:健康|水质.{0,9}(?:安全|正常|良好|没问题)|(?:鱼缸|水体|空间|容量|密度).{0,9}(?:安全|足够|合适|充足|正常|合理|适宜)|(?:没有|排除|不存在|不会)(?:.{0,12})(?:缺氧|中毒|疾病|应激|压力|水质风险))/u;
const localDisproof =
 /(?:不(?:能|可|足以|代表|表明|说明|等于)|并不|无法|未能|尚不能|难以|不一定|不能单凭|不能仅凭|不足以|不能据此|不代表|不能证明)/u;
const candidateAddFish =
 /(?:建议|应该|应当|需要|需|可以|可考虑|考虑|最好|有必要)[^。！？；;\n]{0,36}(?:增加|添加|增添|补充|引入|买|加|补)[^。！？；;\n]{0,12}(?:同伴|鱼群|鱼只|鱼|几条)/u;
const nonPrescriptiveAction =
 /(?:不建议|不要|不宜|不应|不能|先别|暂缓|不必|无需|避免|切勿|尚不能|暂不能|先确认|只有在.{0,45}(?:确认|核实).{0,18}(?:后|才)|确认.{0,50}(?:后|才)(?:能|可以|考虑)?)/u;
const actionAlreadyConditional =
 /(?:先|优先).{0,40}(?:检查|确认|核对|核实)(?:.{0,55})(?:容量|实际水量|过滤|密度|混养)(?:.{0,45})(?:后|才|再)(?:.{0,35})(?:增加|添加|补充|加鱼|买鱼)/u;
// Introducing additional animals is not a diagnostic experiment to prove
// that current hiding or schooling is caused by insufficient group size.
// Ordinary care advice AFTER an already-approved introduction is different.
const introductionUsedAsDiagnostic =
 /(?:区分|判断|确认|验证|检验|试探|测试)[^。！？；;\n]{0,45}(?:加入|添加|引入|补入)(?:新鱼|鱼|同伴)?后[^。！？；;\n]{0,38}(?:是否|能否|有无|会不会)|(?:通过|靠)[^。！？；;\n]{0,20}(?:加鱼|添加鱼|引入鱼|增加同伴)[^。！？；;\n]{0,22}(?:判断|验证|测试|确认)/u;
// A behavioral observation never proves the absence of disease/risk.
// This applies to epistemic exclusion in a generative answer, not to species
// or symptoms. Do not rewrite a genuinely approved cited claim.
const categoricalExclusion=/(?:并非|不是|不可能是|已经排除|可以排除)(?=[^，,。！？；;\n]{0,40}(?:疾病|感染|缺氧|中毒|应激|攻击|异常|风险))[^，,。！？；;\n]{1,40}/u;
const clarificationOfObservation =
 '上述表现只能作为观察线索，不能仅凭这一点确认鱼只健康、水质安全或鱼缸空间足够。';
const saferAction =
 '若观察到异常或应激迹象，先核查鱼缸容量、过滤状况和环境变化，再判断是否需要调整群体数量。';

export const gateAquaV2ObservationInference=(
 answer:string,_admittedCitationIds:readonly string[]=[],_userFacts:string='',
):AquaV2ObservationSufficiencyResult=>{
 if(!answer)return {text:answer,restrainedVerdicts:0,restrainedActions:0,sourceAuthorityChanged:false};
 let restrainedVerdicts=0,restrainedActions=0;
 // A clause is small enough not to remove another valid observation or
 // already proven citation in an adjacent clause.
 const chunks=answer.split(/(?<=[。！？；;\n])/u);
 const text=chunks.map(chunk=>{
  const content=chunk.trim();
   if(!content)return chunk;
   const supported= _admittedCitationIds.some(id=>content.includes('['+id+']'));
   if(!supported&&observableSignal.test(content)&&categoricalExclusion.test(content)){
    restrainedVerdicts++;
    return chunk.replace(categoricalExclusion,
     '但不能仅凭这些表现排除疾病或其他异常');
   }
   if(introductionUsedAsDiagnostic.test(content)){
    restrainedActions++;
    return '不能用加入新鱼后的反应来确定躲藏原因；先检查鱼缸容量、过滤和环境变化，并观察现有鱼群。'+(chunk.endsWith('\n')?'\n':'');
   }
   if(observableSignal.test(content)&&candidateAddFish.test(content)   &&!nonPrescriptiveAction.test(content)&&!actionAlreadyConditional.test(content)){
   restrainedActions++;
   return saferAction+(chunk.endsWith('\n')?'\n':'');
  }
  // The guarded object is the logical jump, not a mere mention of "healthy".
  // Explicit "cannot infer" statements are already sufficiently calibrated.
  if(observableSignal.test(content)&&inferentialForce.test(content)
   &&unprovenState.test(content)&&!localDisproof.test(content)){
   restrainedVerdicts++;
   return clarificationOfObservation+(chunk.endsWith('\n')?'\n':'');
  }
  return chunk;
 }).join('');
 return {text,restrainedVerdicts,restrainedActions,sourceAuthorityChanged:false};
};
