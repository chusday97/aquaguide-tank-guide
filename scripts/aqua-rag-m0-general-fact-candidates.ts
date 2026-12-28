/**
 * Local evidence candidates for ordinary, low-risk environmental explanations.
 * Atomic facts, not question-answer templates or Care operation permissions.
 * Quote verified on 2026-11-11 by HTTP 200 original-page fetch and SHA256.
 * Expert content review and commercial licence remain pending: no promotion to
 * canonical reviewed fact, no drug/stocking/electrical authority.
 */
export type GeneralFactCandidate={
 id:string;questionAnchors:readonly string[];sourceTitle:string;sourceUrl:string;
 exactExcerpt:string;originalPageSha256:string;retrievedAt:string;
 generalClaimZh:string;observationZh:string;applicabilityZh:string;
 reviewStatus:'original_quote_checked_expert_pending';
 actionPermission:false;licenseApproved:false;
};
export const LOCAL_GENERAL_FACT_CANDIDATES:readonly GeneralFactCandidate[]=[
 {
  id:'general:aquariumcoop:planktonic-algae',
  questionAnchors:['鱼缸变绿','缸水变绿','水变绿','水体发绿','水色变绿','绿水','水发绿','水绿了'],
  sourceTitle:'Aquarium Co-Op · How to get rid of green water',
  sourceUrl:'https://www.aquariumcoop.com/blogs/faqs/green-water',
  exactExcerpt:'free-floating, single-celled phytoplankton',
  originalPageSha256:'4f0f94afd251220fa837519ce8be0ab924779806018a2b17141026aa54dd0b44',
  retrievedAt:'2026-11-11T11:12:58Z',
  generalClaimZh:'水体整体发绿时，一个常见的可能性是水中悬浮微藻增多（俗称绿水）',
  observationZh:'观察绿色是否遍布整缸水体，还是主要附着在缸壁或水草叶面',
  applicabilityZh:'仅适用于描述水体发绿的普通现象区分，不代表已确定藻种或当前缸的实际成因',
  reviewStatus:'original_quote_checked_expert_pending',
  actionPermission:false,licenseApproved:false,
 },
 {
  id:'general:aquariumcoop:greenwater-light-nutrients',
  questionAnchors:['鱼缸变绿','缸水变绿','水变绿','水体发绿','水色变绿','绿水','水发绿','水绿了'],
  sourceTitle:'Aquarium Co-Op · How to get rid of green water',
  sourceUrl:'https://www.aquariumcoop.com/blogs/faqs/green-water',
  exactExcerpt:'too much lighting',
  originalPageSha256:'4f0f94afd251220fa837519ce8be0ab924779806018a2b17141026aa54dd0b44',
  retrievedAt:'2026-11-11T11:12:58Z',
  generalClaimZh:'光照偏多、养分偏多是绿水形成的可能相关条件，但不能仅凭颜色确认当前是哪一种',
  observationZh:'回顾近期光照和喂食、施肥记录是否变化',
  applicabilityZh:'只可用于一般可能性解释，不能当作用户鱼缸的确定原因或调整操作许可',
  reviewStatus:'original_quote_checked_expert_pending',
  actionPermission:false,licenseApproved:false,
 },
];
const normalize=(s:string)=>s.replace(/[，。？?、\s]/gu,'').toLowerCase();
/** Match literal CURRENT USER wording only, not model-invented search terms. */
export const retrieveLocalGeneralFacts=(question:string,task:string):GeneralFactCandidate[]=>{
 if(!['cause','fact','routine'].includes(task))return[];
 const q=normalize(question);
 return LOCAL_GENERAL_FACT_CANDIDATES.filter(f=>
  f.questionAnchors.some(anchor=>q.includes(normalize(anchor)))
  &&f.reviewStatus==='original_quote_checked_expert_pending'
  &&!f.actionPermission&&!f.licenseApproved
  &&/^https:\/\//u.test(f.sourceUrl)&&/^[a-f0-9]{64}$/u.test(f.originalPageSha256)
 );
};
