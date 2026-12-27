/**
 * Per-turn authority ledger for an isolated Aqua V2 generation request.
 *
 * This is NOT an automatic scientific verifier. It separates *user reports*
 * from previously generated assistant conjecture, admitted citation sources,
 * and contextual non-citable materials before the model begins drafting.
 * No new retrieval or model invocation, and no new citation authority.
 */
export type AquaV2GroundingLedgerInput=Readonly<{
 question:string;
 history:readonly {role:'user'|'assistant';content:string}[];
 directlyAdmitted:readonly {id:string;topic:string;reviewStatus:string}[];
 contextOnly:readonly {id:string;topic:string;scope:string}[];
 subjectIdentityScope?:Readonly<{code:string;granularity:string;reproductionAuthority:'not_established'}>|null;
 unresolvedTopics?:readonly string[];
}>;

export const buildAquaV2GroundingLedger=({
 question,history,directlyAdmitted,contextOnly,unresolvedTopics=[],subjectIdentityScope=null,
}:AquaV2GroundingLedgerInput)=>({ userStatements:[
  ...history.filter(item=>item.role==='user').map(item=>({
   kind:'previous_user' as const,text:item.content,source:'user_report_not_independently_verified' as const,
  })),
  {kind:'current_user' as const,text:question,source:'user_report_not_independently_verified' as const},
 ],
 previousAssistantAuthority:'conversation_context_not_verified_fact' as const,
 subjectIdentityScope,
 directlyCitableSources:directlyAdmitted.map(({id,topic,reviewStatus})=>({
  id,topic,reviewStatus,scope:'only_claims_directly_entailed_by_this_sources_text',
 })),
 contextOnlySources:contextOnly.map(({id,topic,scope})=>({
  id,topic,scope,citationAllowed:false as const,mayProveUnrelatedClaims:false as const,
 })),
 unresolvedTopics:[...unresolvedTopics],
 generationRules:[
  '先回答用户当前的问题：给出有帮助的条件性可能方向与可观察区分线索，不把补充问题作为唯一回复。',
  '用户陈述是其报告的观察，不等于科学验证；上一轮助手的猜想不是用户已确认事实。若用户纠正或补充，以用户本轮陈述更新判断。',
  '没有直接支持的资料时，不能把守护行为、共处或同一地点活动升格为已确认配对/繁殖/疾病，也不能把尚未观察到的事件当作已发生。',
  '引用只允许直接可引的 S 编号，且每一被引用句须由对应原文直接支持。B/C 与 pending 内容只能作背景，绝不引用。',
  '没有逐项核验的物种来源时，不提供具体温度、pH、换水比例、剂量或疗效时间，也不能把用户报告的实测温度直接当推荐目标。',
  '把每项可能原因写成“如果/若...，可通过观察...区分”；不足以支持的原因保持待确认，不编造成已核实事实。',
 ],
});
