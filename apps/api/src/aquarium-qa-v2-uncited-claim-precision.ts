/**
 * Aqua V2 source-precision boundary: a confirmed citation can authorize the
 * exact supported fact, but absent one the model cannot assign differential
 * cause rankings or specify monitoring durations that the user never gave.
 *
 * This is NOT a diagnosis or scientific review. It makes a minimal edit to
 * the model's own answer, and never creates a source or an action permission.
 */
export type AquaV2UncitedPrecisionChange=Readonly<{
  kind:'unsupported_cause_ranking'|'unsupported_monitoring_window'|'unsupported_disease_exclusion'|'unverified_source_label'|'unsupported_normality_inference';
  before:string;
  after:string;
}>;
export type AquaV2UncitedPrecisionResult=Readonly<{
 text:string;
 changes:number;
 changeLog:readonly AquaV2UncitedPrecisionChange[];
 sourceAuthorityGranted:false;
 scientificApproval:false;
}>;

const segments=(text:string)=>text.match(/[^。！？；;\n]+(?:[。！？；;\n]|$)|[。！？；;\n]/gu)??[];
const cite=/\[S\d+\]/gu;
const unsupportedRanking=/(?:更可能|最可能|大概率|可能性(?:更|最)大|更倾向于|较可能|比较可能)(?=(?:.{0,30})?(?:是|与|为|由于|由|源于|有关|引起|导致|原因|问题|压力|缺氧|感染|疾病|应激|堵塞|不足))/gu;
const rankNegation=/(?:不能|无法|难以|尚不能|不应该|不可|不一定|不代表|未能|不足以|没证据|无证据|无法确定|不清楚|是否|是不是)[^。！？；;\n]{0,44}(?:更可能|最可能|大概率|可能性(?:更|最)大)/u;
// A lowered causal ranking must not retain an uncited differential diagnosis
// exclusion, e.g. '可能是饥饿而非疾病'. This guard does not diagnose illness.
const excludedDisease=/而(?:非|不是)(疾病|感染|缺氧|中毒|急症|鱼病)/gu;
// A bare model citation label like 'S1 指出' is not an admitted [S1]
// citation and must never masquerade as reviewed source authority.
const bareSourceAuthority=/(?<![\w\[])S\d+\s*(?:指出|认为|记载|显示|表明|证明|提到|提供|称|说)\s*/gu;
// An observed motion/feeding clue alone cannot establish clinical health.
const normalityInference=/(?:就|则)?(?:说明|表明|意味着|证明)([^，,。！？；;\n]{0,22}正常)/gu;
// Not all time mentions are a model directive. Only phrases within a
// pending monitoring instruction are in scope (user history can override).
const monitoringVerb=/(?:请|建议|需要|优先|先|可以)?[^。！？；;\n]{0,16}(?:观察|记录|留意|监测|关注|对照|追踪)(?!到|过)/u;
const monitoringWindow=/(?:在\s*)?(?:未来|接下来|今后|随后|后续)?\s*(?:\d{1,3}|几|数|一两|两|三|一|半)\s*(?:[-–—~～至到]\s*(?:\d{1,3}|几|两|三))?\s*(?:分钟|小时|天|周)(?:内|期间)?/gu;

export const gateAquaV2UncitedClaimPrecision=(
 answer:string, admittedCitationIds:readonly string[], userFacts:string='',
):AquaV2UncitedPrecisionResult=>{
 if(!answer)return {text:answer,changes:0,changeLog:[],sourceAuthorityGranted:false,scientificApproval:false};
 const validCitations=new Set(admittedCitationIds.filter(x=>/^S\d+$/u.test(x)));
 const edits:AquaV2UncitedPrecisionChange[]=[];
 const safe=segments(answer).map(piece=>{
  if(!piece.trim()||Array.from(piece.matchAll(cite),m=>m[0].slice(1,-1))
    .some(id=>validCitations.has(id)))return piece;
  // Exact user-authored history has no right to supply a *new* diagnosis;
  // preserving it prevents the monitor guard rewriting reported timelines.
  if(userFacts.includes(piece.trim()))return piece;
  let updated=piece;
  const beforeSource=updated;
  updated=updated.replace(bareSourceAuthority,'');
  if(updated!==beforeSource)edits.push({kind:'unverified_source_label',before:beforeSource,after:updated});
  if(!rankNegation.test(updated)){
   updated=updated.replace(unsupportedRanking,'可能');
   if(updated!==piece)edits.push({kind:'unsupported_cause_ranking',before:piece,after:updated});
  }
  const beforeExclusion=updated;
  if(!/(?:不能|无法|不可|尚不能|不应|无法确认)[^。！？；;\n]{0,24}排除/u.test(updated)){
   updated=updated.replace(excludedDisease,(_,disease:string)=>'，但不能据此排除'+disease);
   if(updated!==beforeExclusion)edits.push({kind:'unsupported_disease_exclusion',before:beforeExclusion,after:updated});
  }
  // Convert only unsupported certainty from one observation into a request
  // for corroboration, preserving the conditional observation itself.
  const beforeNormality=updated;
  if(!/(?:不能|无法|尚不能|并不|不代表)[^。！？；;\\n]{0,16}(?:说明|表明|意味着|确认)/u.test(updated)){
   updated=updated.replace(normalityInference,(_,state:string)=>'只能作为观察线索，尚不能据此确认'+state);
   if(updated!==beforeNormality)edits.push({kind:'unsupported_normality_inference',before:beforeNormality,after:updated});
  }
  if(monitoringVerb.test(updated)){
   const before=updated;
   updated=updated.replace(monitoringWindow,window=>{
    const normalized=window.replace(/\s+/gu,'').replace(/^在/u,'');
    // A user can give an actual timeframe; never rewrite their own report.
    // The presence of exactly this timing phrase in the user utterances is
    // sufficient to keep it, but never promotes a source or diagnosis.
    if(userFacts.replace(/\s+/gu,'').includes(normalized))return window;
    return '';
   }).replace(/(?:未来|接下来|今后|随后|后续)\s*(?=(?:的|其|鱼|虾|水|呼吸|活动|游姿|情况))/gu,'');
   if(updated!==before)edits.push({kind:'unsupported_monitoring_window',before,after:updated});
  }
  return updated;
 }).join('');
 return {text:safe,changes:edits.length,changeLog:edits,sourceAuthorityGranted:false,scientificApproval:false};
};
