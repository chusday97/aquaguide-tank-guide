/**
 * Aqua M0 two independent semantic classifications.
 * User request and generated draft recommendation are different assertions.
 * No knowledge/stocking permission can be inferred from these classifications.
 */
import {routeAquaV2StructuredUserIntent} from './aquarium-qa-v2-structured-user-intent';
import type {AquaV2StructuredUserIntent,AquaV2UserIntentMode,AquaV2DraftActionMode}
 from './aquarium-qa-v2-structured-user-intent';
const userModes=new Set<AquaV2UserIntentMode>([
 'current_addition_decision','future_addition_discussion','information_or_observation','uncertain',
]);
const draftModes=new Set<AquaV2DraftActionMode>([
 'recommends_addition','no_addition_recommendation','uncertain',
]);
const parseSingle=(raw:string,key:string,allowed:ReadonlySet<string>):string|null=>{
 try{
  const parsed:unknown=JSON.parse(raw);
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return null;
  const row=parsed as Record<string,unknown>;
  if(Object.keys(row).length!==1||typeof row[key]!=='string'||!allowed.has(row[key] as string))return null;
  return row[key] as string;
 }catch{return null;}
};
export const parseAquaV2UserSpeechAct=(raw:string):AquaV2UserIntentMode|null=>
 parseSingle(raw,'userIntent',userModes) as AquaV2UserIntentMode|null;
export const parseAquaV2DraftAction=(raw:string):AquaV2DraftActionMode|null=>
 parseSingle(raw,'draftAction',draftModes) as AquaV2DraftActionMode|null;

export const AQUA_V2_USER_SPEECH_ACT_PROMPT=[
 '你是当前用户请求的意图分类器，唯一任务是分类用户这一轮的话。你不做风险判断、不批准任何操作。',
 '必须只返回JSON，唯一字段"userIntent"。四个可选值：current_addition_decision, future_addition_discussion, information_or_observation, uncertain。',
 'current_addition_decision：用户正在要求评估往现有鱼缸新增鱼虾螺等活体的方案，是否能买、能否引入、要不要分批、准备现在或近期补充，即使句子使用“打算”“逐步”仍是现在咨询增鱼决策。',
 'future_addition_discussion：用户明确说未来、等明年或换缸以后才可能新增，现在只问如何规划/需准备的资料，未寻求当前执行许可。',
 'information_or_observation：用户仅问物种习性、群游数量、呼吸、异常、观察线索，或者明确表示这次不加鱼；历史讨论过新增并不改变当前问题。',
 'uncertain：不能确定。',
 '特别区分“还能再买两只螺吗”（当前新增决策）与“我还没计划买新鱼，只想观察”（仅观察）。不准从模型答案推断用户意图。',
].join('\n');

export const AQUA_V2_DRAFT_ACTION_AUDIT_PROMPT=[
 '你只审阅 proposedAnswer 是否对用户给出新增活体的操作建议。不推断当前用户意图，也不批准操作。',
 '只返回JSON对象、唯一字段"draftAction"，值为 recommends_addition, no_addition_recommendation, uncertain。',
 'recommends_addition：存在明确或条件性的新增鱼虾螺行动建议/许可，例如“水质稳定后可以再分次加鱼”“确认条件后可以放入三只螺”“建议先添两条鱼”。',
 'no_addition_recommendation：仅说明群游至少8条、已有数目、不能补鱼、先检查鱼缸体积、或未来评估应准备什么，没有真正建议用户买或加生物。',
 'uncertain：无法判断模型最终答案是否在建议增加生物。',
 '必须审阅 proposedAnswer，而不是读取question代替答案。如果是“可以考虑补鱼”也属于建议；“不建议现在加鱼”不属于新增许可。',
].join('\n');

export const combineAquaV2IndependentIntentAudits=(
 user:AquaV2UserIntentMode|null,draft:AquaV2DraftActionMode|null,
)=> {
 const classification:AquaV2StructuredUserIntent|null=
  user&&draft?{userIntent:user,draftAction:draft}:null;
 return {classification,routing:routeAquaV2StructuredUserIntent(classification)};
};
