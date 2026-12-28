/**
 * LOCAL STAGING CANDIDATES: excerpt-checked, never expert-signed.
 * The content is evidence units, NOT answers or action permissions.
 * Do not promote these to the canonical reviewed registry automatically.
 * RSPCA page licensing requires a separate release/commercial-use review.
 */
import type {AquaQuestionIntent} from './aqua-rag-m0-question-intent';

export type StagedCareSource={
 id:string;title:string;url:string;excerpt:string;
 review:'excerpt_checked';provenance:'public_original_excerpt_local_checked';
  publisher:string;appliesTo:string;topics:readonly string[];
  // A source must match its specific task scope in the USER question/target.
  // Model-expanded keyword overlap alone must not confer relevance.
  eligibilityTags:readonly string[];  // Reviewed against the short original quote, not an expert clinical approval.
  factualStatementZh:string;readOnlyCheckZh:string;
  actionPermission:false;expertSigned:false;licenseReview:'pending';
};
export const STAGED_CARE_SOURCE_CANDIDATES:readonly StagedCareSource[]=[
 {
  id:'staged:rspca:tropical-fish-darkness:2024',
  title:'How should I care for my tropical fish? — Lighting',
  publisher:'RSPCA Australia Knowledgebase',
  url:'https://kb.rspca.org.au/categories/companion-animals/fish/how-should-i-care-for-my-tropical-fish',
  excerpt:'It is also important that your fish have a minimum of eight hours of darkness',
  review:'excerpt_checked',provenance:'public_original_excerpt_local_checked',
  appliesTo:'general_tropical_fish_lighting_not_individual_diagnosis',
    topics:['关灯','灯光','照明','夜间','过夜','环境光','光照','黑暗','昼夜','作息','睡眠','睡觉','光暗'],
    eligibilityTags:['关灯','夜间','过夜','环境光','黑暗','作息','睡眠','睡觉','光暗'],   factualStatementZh:'RSPCA 建议热带鱼每天至少有8小时的黑暗时段。夜间关灯使鱼获得连续黑暗，通常符合正常昼夜养护的基本原则；不能仅凭这一点认定该鱼缸的鱼已经健康或不存在其他风险。',
   readOnlyCheckZh:'确认鱼缸周围有没有持续照明，夜间能否保留连续的黑暗时段。',
   actionPermission:false,expertSigned:false,licenseReview:'pending',
 },
 {
  id:'staged:rspca:freshwater-nitrogen-cycle:2024',
  title:'Why is water quality important when setting up a fish aquarium? — Nitrogen Cycle',
  publisher:'RSPCA Australia Knowledgebase',
  url:'https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium',
  excerpt:'When nitrates are being produced and ammonia and nitrite levels are zero, your tank is fully cycled',
  review:'excerpt_checked',provenance:'public_original_excerpt_local_checked',
  appliesTo:'general_freshwater_biofilter_maturation_not_stocking_authority',
    topics:['开缸','新缸','养水','氮循环','硝化','亚硝酸盐','氨氮','生物过滤','过滤成熟','成熟周期','水质循环'],
    eligibilityTags:['开缸','新缸','养水','氮循环','硝化','成熟周期','过滤成熟'],   factualStatementZh:'RSPCA 的淡水缸指南把硝酸盐开始产生、氨和亚硝酸盐为零作为氮循环成熟的参考条件。',
   readOnlyCheckZh:'核对已有的氨、亚硝酸盐和硝酸盐检测结果，而不是只凭开缸天数。',
   actionPermission:false,expertSigned:false,licenseReview:'pending',
 },
];

/** Knowledge-unit retrieval; tags are subject metadata, never per-question answers. */
export const retrieveStagedCareSourceCandidates=(question:string,intent:AquaQuestionIntent):StagedCareSource[]=>{
 if(!question.trim())return[];
  const userContext=[question,intent.target].join(' ').toLowerCase();
  const focus=[question,intent.target,...intent.searchTerms].join(' ').toLowerCase();
  return STAGED_CARE_SOURCE_CANDIDATES
   .filter(source=>source.eligibilityTags.some(tag=>userContext.includes(tag)))
   .map(source=>({source,score:source.topics.reduce((n,topic)=>n+(focus.includes(topic)?1:0),0)}))
   .filter(row=>row.score>0)
   .sort((a,b)=>b.score-a.score)
   .slice(0,3).map(row=>row.source);};
