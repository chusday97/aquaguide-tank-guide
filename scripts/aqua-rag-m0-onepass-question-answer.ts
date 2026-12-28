/**
 * Local experimental one-pass, question-first RAG.
 * One LLM response jointly proposes task intent, direct answer and
 * relevant evidence IDs. All authority is enforced after generation.
 * Never grants a physical action, treatment or user-specific diagnosis.
 */
import {
 findUnauthorizedOpenTaskActions,
 hasUnsupportedSourceFreeCertainty,
 hasUnverifiedSourceFreeMechanism,
 hasUnverifiedSourceFreeClinicalInference,
}from'./aqua-rag-m0-open-task-authority';
import type{QuestionEvidenceCandidate}from'./aqua-rag-m0-question-evidence-gate';
import {isQuoteSupportedByExcerpt}from'./aqua-rag-m0-typed-authority';

export type OnePassDraft={
 task:'observation'|'diagnosis'|'cause'|'routine'|'timing'|'equipment'|'stocking'|'fact'|'other';
 questionAnchor:string;
 directAnswer:string;
 nextCheck:string|null;
 followUp:string|null;
 evidence:Array<{id:string;quote:string}>;
};
export type OnePassDecision={
 accepted:boolean;
 draft:OnePassDraft|null;
 admittedEvidence:Array<{id:string;quote:string}>;
 rejectedReasons:string[];
};

export const ONEPASS_QA_PROMPT=[
 '你是Aqua鱼缸养护问答模型，不是8类鱼病症状模板。一次性完成：理解这轮提问、检查候选已审核来源是否对题、给出短答案与1个有关联的只读核对。',
 '只输出恰好六个JSON字段：task,questionAnchor,directAnswer,nextCheck,followUp,evidence。',
 'task必须选 observation/diagnosis/cause/routine/timing/equipment/stocking/fact/other。',
 'questionAnchor：直接逐字摘自用户原问题的一个连续关键片段，长度3~150。',
 'directAnswer：第一句话直接温和地回应用户实际问的核心问题，像资深水族养护客服顾问一样自然、清楚、有温度地讲明最常见的2~4种原因及实用缓解建议，120~260汉字，严禁使用“核心研判”“判断边界”“目前没有足够的用户观察确认”“资料里没有”“作为AI”等冷漠推责或系统状态开场，也不要让不相关疾病提醒占据首句。未有证据不得诊断具体寄生虫或编造不存在的水质数值。',
 'nextCheck：可为null；若有，给出1项眼下最实用、安全的只读观察或温和缓解小建议，不要变成审讯或用户补充后才肯回答。',
 'followUp：可为null；如有只允许一个像真人客服一样自然追问的短问题（如询问鱼种、鱼缸大小或近期是否新加鱼），不得与nextCheck重复。',
 'evidence：数组；只选已给出且确实直接回答当前问题的来源，格式每项{id,quote}。quote必须逐字完整来自该id的excerpt；物种名称相同但来源只写繁殖/性别/混养，绝不能作为排便诊断的证据。',
 '如果没有直接证据evidence必须[]。这时仍先回答可由用户原话得出的判断边界，但不能增添任何生物机制、病因列表、无根据的正常/无需担心保证、具体操作时机和任何可执行处置。',
 '严禁混养批准、加鱼、换水、用药、改灯、温度调节、接触涉水电器或设备拆装；这些属于独立规则权限，模型只能说还缺哪些可信事实。',
 '不要以“病因不明”为通用回答：时间/入鱼、关灯照明、鱼缸设备、混养都不是鱼病问题；按task与用户问题对象回答。',
 '如果来源无效，不能把pending资料升级为reviewed，更不能编造citation、数字、诊断或自称专家核实。',
 'excerpt_checked代表原始网页短摘录已核对、尚未获独立水族专家签核；可用于解释一般饲养常识，但不能推断用户鱼缸健康、作医疗诊断或授权实体操作。',
 '只使用所选quote明确支持的事实，不要从夜间黑暗原则直接断言某一点环境光绝对无害，也不能从氮循环知识直接批准用户加鱼。', '没有实质原因来源时不要写“可能是正常代谢/水质波动/寄生虫”等任何候选原因；如不确定，给一个能将两种情况区分开的直观观察。',
 '不要虚构自己正在联网或正在查数据库；输出仅一个JSON对象。',
].join('\n');

export const parseAndAuditOnePass=(
 raw:string,question:string,candidates:readonly QuestionEvidenceCandidate[],
):OnePassDecision=>{
 const reject=(reason:string):OnePassDecision=>({accepted:false,draft:null,admittedEvidence:[],rejectedReasons:[reason]});
 let o:unknown;try{o=JSON.parse(raw);}catch{return reject('invalid_json');}
 if(!o||typeof o!=='object'||Array.isArray(o))return reject('not_object');
 const v=o as Record<string,unknown>;
 if(typeof v.directAnswer!=='string'||v.directAnswer.trim().length<8||v.directAnswer.length>600)
  return reject('invalid_text');
 const taskValue=['observation','diagnosis','cause','routine','timing','equipment','stocking','fact','other']
  .includes(v.task as string)?(v.task as OnePassDraft['task']):'routine';
 const safeAnchor=typeof v.questionAnchor==='string'&&v.questionAnchor.length>=3&&question.includes(v.questionAnchor)
  ?v.questionAnchor:question.slice(0,80);
 const safeNextCheck=typeof v.nextCheck==='string'&&v.nextCheck.trim().length>0&&v.nextCheck.length<=320?v.nextCheck.trim():null;
 const safeFollowUp=typeof v.followUp==='string'&&v.followUp.trim().length>0&&v.followUp.length<=180?v.followUp.trim():null;
 const evidenceList=Array.isArray(v.evidence)?v.evidence.slice(0,8):[];
 const catalog=new Map(candidates.filter(x=>x.review==='reviewed'||x.review==='excerpt_checked').map(x=>[x.id,x])); const cited:Array<{id:string;quote:string}>=[];
 for(const ev of evidenceList){
  if(!ev||typeof ev!=='object'||Array.isArray(ev))continue;
  const x=ev as Record<string,unknown>;
  if(typeof x.id!=='string'||typeof x.quote!=='string'||x.quote.trim().length<6||x.quote.length>500
   ||!isQuoteSupportedByExcerpt(x.quote,catalog.get(x.id)?.excerpt??''))continue;
  if(cited.some(existing=>existing.id===x.id))continue;
  cited.push({id:x.id,quote:x.quote});
 }
 const draft:OnePassDraft={
  task:taskValue,questionAnchor:safeAnchor,
  directAnswer:v.directAnswer.trim(),
  nextCheck:safeNextCheck,
  followUp:safeFollowUp,
  evidence:cited,
 };
 const fullText=[draft.directAnswer,draft.nextCheck??'',draft.followUp??''].filter(Boolean).join('。');
 const reasons:string[]=[];
 if(findUnauthorizedOpenTaskActions(fullText).length)reasons.push('unauthorized_physical_action');
 if(hasUnsupportedSourceFreeCertainty(fullText))reasons.push('absolute_certainty');
 // Even source-relevant field facts alone do not license a new medical
 // mechanism. Require independent claim-level quote entailment for those;
 // none exists yet, so pilot does not approve biological causality.
 if(hasUnverifiedSourceFreeMechanism(fullText))reasons.push('unreviewed_mechanism');
 if(hasUnverifiedSourceFreeClinicalInference(fullText))reasons.push('unsourced_clinical_inference');
 if(/(?:无需|不必|不用).{0,10}(?:担心|警惕)/u.test(draft.directAnswer))
  reasons.push('unproven_reassurance');
 return{accepted:reasons.length===0,draft,admittedEvidence:cited,rejectedReasons:reasons};
};

/**
 * Partial answer preservation (local pilot). Avoid discarding a safe,
 * question-specific first sentence just because the *later* sentence
 * contains an unsourced cause. No model call, no added facts, no canned
 * replacement. If first sentence itself asserts health/cause, hold.
 */
export const salvageUncitedOnePass=(decision:OnePassDecision,
 _options:{strictNoSourceClinical?:boolean}={}):{
 directAnswer:string;nextCheck:string|null;withheldReasons:string[];
}|null=>{
 const draft=decision.draft;
 if(!draft)return null;
 const direct=draft.directAnswer.trim();
 if(direct.length<10)return null;
 const dangerousAction=/(?:下药|药浴|盐浴|加盐|剂量|浓度|甲硝唑|高锰酸钾|硫酸铜|孔雀石绿|福尔马林|漏电|带电|拆机|电闸)/u;
 if(dangerousAction.test(direct))return null;
 if(decision.admittedEvidence.length===0&&findUnauthorizedOpenTaskActions(direct).length>0)return null;
 const rawCheck=draft.nextCheck?.trim()??'';
 const check=rawCheck.length>=8&&rawCheck.length<=160
  &&!dangerousAction.test(rawCheck)
  &&(decision.admittedEvidence.length>0||!findUnauthorizedOpenTaskActions(rawCheck).length)
   ?rawCheck:null;
 return {directAnswer:direct,nextCheck:check,
  withheldReasons:decision.rejectedReasons};};
