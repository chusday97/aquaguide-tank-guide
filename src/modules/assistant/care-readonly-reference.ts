/**
 * Three narrowly scoped, non-executable Care reference projections.
 * Shared by experimental SSE and an explicit LOCAL-ONLY native API canary.
 * Guide reviewStatus remains "unverified": references are not citations,
 * treatment approval, approved dosing, or a substitute for Reviewer.
 */
import {careTopicsData} from '../../data/careTopicsData';
import {getCareReferences} from '../../data/careEvidence';
import {careGuideVersionManifest} from '../../data/careGuideVersionManifest.generated';

type GuideId='care_10'|'care_13'|'care_21';
const candidates={
 care_10:{
  sha:'ab3063c93c2bf9b35368eb67ea99a4ecacdc0efd4b90805f88a8a106c1f0921a',
  sourceId:'uf-ifas-ich-white-spot',
  sentences:1,
  observations:'记录白点的位置和变化，并留意鱼的呼吸、活动及食欲；病因未确认前不能据此决定药物或剂量。',
  url:'https://edis.ifas.ufl.edu/publication/FA006/pdf',
 },
 care_13:{
  sha:'90708a6af4d99c0ec4bbaed26ffb8937e509f9fb11e5214b9b1fd2630cc5057e',
  sourceId:'merck-fish-disorders',
  sentences:1,
  observations:'分别记录腹胀、鳞片外立、呼吸和活动变化，并核对已测得的氨、亚硝酸盐、水温；出水强弱不能代替水质实测。',
  url:'https://www.merckvetmanual.com/all-other-pets/fish/disorders-and-diseases-of-fish',
 },
 care_21:{
  sha:'bcdf70c6ca5d89901a15cc89033647f4760375e87db7ff01a29f96490d56a12d',
  sourceId:'rspca-au-fish-water-quality',
  sentences:2,
  observations:'先确认缸容、鱼种与密度、氨、亚硝酸盐、硝酸盐及水源处理方式；信息不足时不能确定个人鱼缸的换水比例。',
  url:'https://kb.rspca.org.au/categories/companion-animals/fish/why-is-water-quality-important-when-setting-up-a-fish-aquarium',
 },
} as const;

export const selectAquaCareReadOnlyGuide=(question:string):GuideId|null=>{
 if(/漏电|触电|湿手|冒烟|电线落水|电器进水|electric shock|electrocution/iu.test(question))return null;
 if(/白点|小瓜虫|身上.{0,6}白.*点|ich\b/iu.test(question))return 'care_10';
 if(/炸鳞|松果|鳞片.{0,12}(?:竖|外立|翘起)|腹水|dropsy|pinecone/iu.test(question))return 'care_13';
 if(/换水|除氯|氯胺|困水|water chang/iu.test(question))return 'care_21';
 return null;
};

export const getAquaCareReadOnlyReference=(id:string|undefined):{
  guideId:GuideId;text:string;sourceId:string;sourceUrl:string;referenceStatus:'guide_candidate';
}|null=>{
 if(!id||!(id in candidates))return null;
 const guideId=id as GuideId, entry=candidates[guideId],manifest=careGuideVersionManifest[guideId];
 const guide=careTopicsData.find(topic=>topic.id===guideId);
 // A changed manifest intentionally invalidates these frozen reference candidates.
 // Compare as runtime strings; never rewrite a candidate pin without source review.
 if(!guide||String(manifest.textSha256)!==entry.sha||manifest.reviewStatus!=='unverified'
   ||manifest.sourceReviewedAt!==null)return null;
 if(!(manifest.candidateSourceIds as readonly string[]).includes(entry.sourceId))return null;
 const reference=getCareReferences(guide).find(source=>source.id===entry.sourceId
  &&source.reviewStatus==='reviewed'&&source.url===entry.url);
 if(!reference)return null;
 const description=guide.summary.split('。').filter(Boolean).slice(0,entry.sentences).join('。')+'。';
 if(!description||/(?:\d+\s*(?:g\/L|mg\/L|毫升|克|%|％)|(?:立即|马上|建议|必须|把鱼|将鱼).{0,18}(?:加盐|药浴|下药|投药|捞鱼|隔离|换水))/iu.test(description))return null;
 const boundary=guideId==='care_21'
  ?'该来源已登记为 Care21 参考候选，但具体动作仍未逐条审核。'
  :'本来源已列为指南候选，但仍未完成逐段审核。';
 const licenseNote=reference.license
  ?'原文许可：'+reference.license+'；此处仅给独立事实概述和来源链接，不转载或改编原文。'
  :'';
 return {
  guideId,sourceId:entry.sourceId,sourceUrl:entry.url,
  referenceStatus:'guide_candidate',
  text:[
   '结论：站内养护参考（来源候选，尚未逐段核验）：'+description,
   '下一步：'+entry.observations,
   '来源边界：参考来源候选：'+reference.publisher+' · '+reference.title+'。'+boundary+
    licenseNote+'下方对应图文指南仍是参考资料。本轮只供理解和观察，不批准加药、固定换水比例或其他未经核对的实体操作。',
  ].join('\n'),
 };
};

export const getHouseholdCareGuideFallback = (id: string | undefined): string | null => {
  if (!id) return null;
  const guide = careTopicsData.find(topic => topic.id === id);
  if (!guide) return null;
  const summary = (guide.summary || '').trim();
  const steps = (guide.firstSteps || [])
    .slice(0, 3)
    .map((step, index) => `${index + 1}. ${step.trim()}`)
    .filter(Boolean);
  const avoidList = Array.isArray(guide.avoid) ? guide.avoid.filter(Boolean) : [];
  const lines: string[] = [];
  if (summary) lines.push(`结论：${summary}`);
  if (steps.length > 0) {
    lines.push('下一步：\n' + steps.join('\n'));
  }
  if (avoidList.length > 0) {
    lines.push(`避坑提醒：${avoidList.slice(0, 2).join('；')}。`);
  }
  if (lines.length === 0) return null;
  lines.push('温馨提示：以上整理自站内家庭养护指南，请结合鱼缸实际水温与水质变化观察调整。');
  return lines.join('\n\n');
};
