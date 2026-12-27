import { canonicalAquariumRetrievalIndex } from '../../../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../../../src/data/careGuideVersionManifest.generated';
import { careActionReviewRegistry, getCareActionEvidence, hasCareReviewPassageLocators } from '../../../src/data/careEvidence';
import { careTopicsData } from '../../../src/data/careTopicsData';

// Index discovery/current SHA is not human approval. KB operations require
// current action-to-passage Reviewer signoff; preliminary advice is separate.
type Unit=Readonly<{id:string;content:string;authorityUse:string;executionStatus:string}>;
export type CareGroundedAnswer=Readonly<{conclusion:string;reasons:string[];nextSteps:string[];approvedUnitIds:readonly string[]}>;
export type CarePreliminaryAnswer=Readonly<{guideId:string;conclusion:string;reasons:string[];nextSteps:string[]}>;
const eligibleGuides=new Set(['care_18','care_09','care_19','care_21','care_10']);
const matchingQuestion=(guide:string,q:string)=>{
 switch(guide){
  case 'care_18':return /追咬|啄|打架|抢地盘/.test(q)
   &&!/(?:已经|现在|目前)?(?:不再|没有|停止|已停止).{0,5}(?:追咬|追逐|啄|打架)/u.test(q);
  case 'care_09':return /浮头|喘|呼吸急/.test(q)
   &&!/(?:已经|现在|目前)?(?:不再|没有|不|没再|停止).{0,5}(?:浮头|喘|呼吸急)/u.test(q);
  case 'care_19':return /生化|陶瓷环|滤材|(?:滤棉|过滤棉).{0,14}(?:洗|冲|清理)|(?:洗|冲|清理).{0,14}(?:滤棉|过滤棉)/.test(q)
   &&!/(?:不是|并非|非).{0,6}生化|(?:纯|只是|仅有).{0,6}(?:机械滤棉|预滤棉)/u.test(q);
  case 'care_21':return /换水|更换.{0,3}缸水/.test(q);
  case 'care_10':return /白点|白色.{0,3}(?:斑|点)|盐粒/.test(q)
   &&!/(?:不是|并非).{0,6}鱼身白点|(?:玻璃|缸壁).{0,6}(?:水垢|白点)/u.test(q);
  default:return false;
 }
};
const findCurrentGuide=(question:string,context:readonly Unit[])=>{
 for(const summary of context){
  if(!/^care:care_\d+:summary$/u.test(summary.id)||summary.authorityUse!=='direct_answer')continue;
  const guide=summary.id.split(':')[1];
  if(!eligibleGuides.has(guide)||!matchingQuestion(guide,question))continue;
  const version=careGuideVersionManifest[guide as keyof typeof careGuideVersionManifest];
  const original=canonicalAquariumRetrievalIndex.find(unit=>unit.id===summary.id);
  if(!version||!original||original.content!==summary.content
   ||original.metadata.careGuideTextSha256!==version.textSha256)continue;
  return guide;
 }
 return null;
};

// Only signed actions may be emitted as approved KB, never the unsigned
// conclusion of a Guide. The reviewed citation scope is exact to each step.
export const composeCurrentGuideCareAnswer=(question:string,context:readonly Unit[]):CareGroundedAnswer|null=>{
 const guide=findCurrentGuide(question,context);
 if(!guide)return null;
 const version=careGuideVersionManifest[guide as keyof typeof careGuideVersionManifest];
 const topic=careTopicsData.find(item=>item.id===guide);
 if(!version||!topic)return null;
 const preferred=guide==='care_18'?['immediate:1']
  :guide==='care_09'?['immediate:1']
  :guide==='care_19'?['avoid:1','immediate:2','immediate:1']
  :guide==='care_21'?['immediate:2']:['avoid:2'];
 const actions=getCareActionEvidence(topic);
 const approved=preferred.flatMap(suffix=>{
  const id=guide+':'+suffix;
  const unit=context.find(item=>item.id==='care:'+id&&item.authorityUse==='direct_answer'
   &&item.executionStatus==='executable');
  const original=canonicalAquariumRetrievalIndex.find(item=>item.id==='care:'+id);
  const action=actions.find(item=>item.id===id);
  const review=careActionReviewRegistry[id];
  if(!unit||!original||!action||!review
   ||unit.content!==original.content||original.content!==action.text
   ||original.metadata.careGuideTextSha256!==version.textSha256
   ||original.metadata.reviewStatus!=='reviewed'
   ||original.metadata.authorityUse!=='direct_answer'
   ||original.metadata.executionStatus!=='executable'
   ||action.reviewStatus!=='reviewed'||action.executionStatus!=='executable'
   ||review.reviewedText!==action.text||!review.reviewedBy.trim()
   ||!hasCareReviewPassageLocators(review)
   ||!review.citationIds.some(sourceId=>(original.metadata.evidenceSourceIds??[]).includes(sourceId)
    &&action.citations.some(citation=>citation.id===sourceId
     &&citation.reviewStatus==='reviewed'&&/^https:\/\//u.test(citation.url)))
  )return [];
  return [{id:unit.id,text:action.text}];
 });
 if(!approved.length)return null;
 return{
  conclusion:'已找到与问题相关、完成逐操作证据审核的养护步骤；不代表整篇指南或病因均已获核实。',
  reasons:['以下只展示当前版本中有独立审核与来源绑定的操作，仍需先核对适用条件。'],
  nextSteps:approved.map(item=>item.text),
  approvedUnitIds:approved.map(item=>item.id),
 };
};

export const composeUnsignedCarePreliminary=(question:string,context:readonly Unit[]):CarePreliminaryAnswer|null=>{
 const guideId=findCurrentGuide(question,context);
 if(!guideId)return null;
 const common='当前指南的具体操作尚未完成独立逐条审核，以下仅用于先观察和判断风险，不代表确诊或操作许可。';
 const data:Record<string,{conclusion:string;nextSteps:string[]}>={
  care_18:{
   conclusion:'持续追咬且已经出现受伤，需要及时关注伤鱼的安全，但不能仅凭追咬确定原因。',
    nextSteps:['如果仍在持续追咬并造成伤害，先用稳固、有水交换的安全隔板降低继续受伤风险；两侧保持供氧和合适水质。检查伤情，再核对鱼种、空间及近期变化；没有合适隔离水体时不要贸然转缸。'],
  },
  care_09:{
   conclusion:'浮头或急促呼吸需要尽快核对，不能单凭这一表现确定缺氧或具体疾病。',
    nextSteps:['持续喘气时先立即改善供氧：检查气泵、过滤出水和水面扰动，不必等检测结果才行动。观察是单鱼还是多鱼异常，有工具时测氨、亚硝酸盐和水温；持续呼吸困难或失衡及时求助，不自行加药、加盐或骤然升温。'],
  },
  care_19:{
    conclusion:'如果确认是生化陶瓷环，不要直接用未除氯的自来水猛冲；先区分生物过滤与纯机械过滤用途。',
    nextSteps:['检查水流和厂家说明，确认滤材类型。不要一次性全面清洗或更换生化滤材，也不要冒险拆卸带电设备。'],
  },
  care_21:{
   conclusion:'不能只根据固定百分比决定是否换水，需要先核对实际鱼缸情况。',
   nextSteps:['先记录水温、氨与亚硝酸盐等可测指标和鱼的状态，再按鱼种、密度与实际情况决定是否需要进一步专业指导；不要直接套用固定大量换水方案。'],
  },
  care_10:{
   conclusion:'鱼体出现白点不能仅凭外观确认病因。',
   nextSteps:['先记录白点位置与变化、鱼的呼吸和活动状态；尚未核实病因或鱼种适用性前，不自行加药、盐疗或骤然调整水温。'],
  },
 };
 const entry=data[guideId];
 return entry?{guideId,conclusion:entry.conclusion,reasons:[common],nextSteps:entry.nextSteps}:null;
};
