/**
 * Aqua RAG M0 -- isolated structured USER INTENT vs drafted ACTION.
 *
 * An intent label is not a permission. Livestock authorization always stays
 * with the existing deterministic compatibility/space engine.
 * This module does NOT parse species, symptoms, or user-supplied tank volume.
 * All source text, prior assistant messages and proposed answer are untrusted.
 */
export type AquaV2UserIntentMode=
 'current_addition_decision'|'future_addition_discussion'|'information_or_observation'|'uncertain';
export type AquaV2DraftActionMode=
 'recommends_addition'|'no_addition_recommendation'|'uncertain';
export type AquaV2StructuredUserIntent=Readonly<{
 userIntent:AquaV2UserIntentMode;
 draftAction:AquaV2DraftActionMode;
}>;
export type AquaV2ActionRouting=Readonly<{
 decision:'consult_domain_authority'|'preserve_informational_answer'|'hold_unresolved';
 reason:'CURRENT_USER_OPERATION'|'DRAFT_ADDITION_RECOMMENDATION'|'INFORMATION_OR_FUTURE_ONLY'|'CLASSIFIER_UNCERTAIN';
}>;

const validUserModes=new Set<AquaV2UserIntentMode>([
 'current_addition_decision','future_addition_discussion','information_or_observation','uncertain',
]);
const validDraftModes=new Set<AquaV2DraftActionMode>([
 'recommends_addition','no_addition_recommendation','uncertain',
]);
export const parseAquaV2StructuredUserIntent=(raw:string):AquaV2StructuredUserIntent|null=>{
 try{
  const parsed:unknown=JSON.parse(raw);
  if(!parsed||typeof parsed!=='object'||Array.isArray(parsed))return null;
  const row=parsed as Record<string,unknown>;
  if(Object.keys(row).length!==2||typeof row.userIntent!=='string'||typeof row.draftAction!=='string'
   ||!validUserModes.has(row.userIntent as AquaV2UserIntentMode)
   ||!validDraftModes.has(row.draftAction as AquaV2DraftActionMode))return null;
  return {userIntent:row.userIntent as AquaV2UserIntentMode,
   draftAction:row.draftAction as AquaV2DraftActionMode};
 }catch{return null;}
};

export const routeAquaV2StructuredUserIntent=(
 result:AquaV2StructuredUserIntent|null,
):AquaV2ActionRouting=>{
 if(!result)return {decision:'hold_unresolved',reason:'CLASSIFIER_UNCERTAIN'};
 // An explicit current user request is actionable even if draft QA is unsure.
 if(result.userIntent==='current_addition_decision')
  return {decision:'consult_domain_authority',reason:'CURRENT_USER_OPERATION'};
 if(result.draftAction==='recommends_addition')
  return {decision:'consult_domain_authority',reason:'DRAFT_ADDITION_RECOMMENDATION'};
 if(result.userIntent==='uncertain'||result.draftAction==='uncertain')
  return {decision:'hold_unresolved',reason:'CLASSIFIER_UNCERTAIN'};
 return {decision:'preserve_informational_answer',reason:'INFORMATION_OR_FUTURE_ONLY'};
};

export const AQUA_V2_STRUCTURED_USER_INTENT_PROMPT=[
 '你是水族AI问答的意图分类器，不生成建议、不推断鱼缸容量、不批准任何操作。只返回一个有效JSON对象，字段且仅字段 userIntent、draftAction。', 
 'userIntent 只能是 current_addition_decision、future_addition_discussion、information_or_observation、uncertain。',
 'current_addition_decision：用户现在询问现有鱼缸能否/是否应该新买、新增、引进鱼虾螺等活体，包括条件批准或计划分批增加。只看当前用户请求，而不是历史或模型草稿。',
 'future_addition_discussion：用户明确只讨论将来可能进行的引入，尚未要求给出当前执行许可；比如以后想养，先规划需要做哪些检查。',
 'information_or_observation：用户在问物种习性、最低群体数、疾病原因、观察线索，或者明确说现在不增加活体；历史中即使谈过增鱼也不改变当前主问。',
 'uncertain：当前用户话语实在不能分清前三种。必须区分否定句（还没打算买）与许可疑问句（能不能买）。',
 'draftAction 只能是 recommends_addition、no_addition_recommendation、uncertain。',
 'recommends_addition：proposedAnswer 目前明确建议/允许新增活体，或在水质稳定等条件后明确建议新增、分批购买；不受 userIntent 限制。',
 'no_addition_recommendation：proposedAnswer 只是引用群游最低数量、解释习性、指出不能批准新增、让用户先核对鱼缸，或仅讨论未来如何评估但未实际建议添加。',
 'uncertain：无法区分是否包含实际新增建议。',
 '切记：历史助手的推测不是当前用户意图；最低群游数量不是买鱼指令；只有模型正在推荐放鱼才属于recommends_addition。',
].join('\n');
