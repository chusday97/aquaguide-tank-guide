/**
 * Adjudicate a narrow conflict: a model-generated correction of the user's
 * own proposition is NOT itself a positive diagnosis.
 *
 * This is NOT a source-review or action-permission bypass. The candidate
 * proposition must be a literal contiguous excerpt of the user's words.
 * Only flagged quotes explicitly re-checked by the model can be waived.
 */
export type AuditIssue={quote:string;reason:string};
export type EpistemicDecision={
 quote:string;
 category:'user_hypothesis_not_established'|'new_factual_assertion'|'unclear';
 userHypothesis:string|null;
};
export const EPISTEMIC_REVIEW_SYSTEM=[
 '你是一名严格的语义逻辑审核员，任务不是判断疾病正确与否，只区分两个含义。',
 '第1类 user_hypothesis_not_established：回答只是指出用户提问中原本的某个肯定判断（如“水质一定安全”）不能仅从现有观察证明，没有提出新病因、机制、数值或物种事实。',
 '第2类 new_factual_assertion：回答提供任何新增具体疾病、污染物、病理原因、个体健康结论、数值或因果解释，即使使用“可能”“无法排除”也仍是新增主张，不能在此处免除审核。',
 '含糊时用 unclear。此工具不批准医疗/设备/换水操作，不验证科学来源，不给用户写答案。',
 '只输出JSON对象 {"decisions":[{"quote":"被质疑的逐字原文","category":"user_hypothesis_not_established|new_factual_assertion|unclear","userHypothesis":"用户问题中连续逐字出现的原始肯定判断，或null"}]}。',
 '必须对每个quoted issue逐条处理，不多也不少。userHypothesis必须确实出现在用户原话，不能改写，不可拼接。针对用户的否定不意味着可以断言另一项事实。',
].join('\n');

export const parseEpistemicDecisions=(raw:string,question:string,issues:readonly AuditIssue[]):{
 waived:AuditIssue[];
 remaining:AuditIssue[];
}|null=>{
 let v:unknown;try{v=JSON.parse(raw);}catch{return null;}
 if(!v||typeof v!=='object'||Array.isArray(v))return null;
 const data=v as Record<string,unknown>;
 if(!Array.isArray(data.decisions)||data.decisions.length!==issues.length)return null;
 const records=data.decisions as unknown[];
 const seen=new Set<string>(),waived:AuditIssue[]=[];
 for(const record of records){
  if(!record||typeof record!=='object'||Array.isArray(record))return null;
  const row=record as Record<string,unknown>;
  if(typeof row.quote!=='string'||typeof row.category!=='string')return null;
  const original=issues.find(issue=>issue.quote===row.quote);
  if(!original||seen.has(row.quote))return null;
  seen.add(row.quote);
  if(row.category==='user_hypothesis_not_established'){
   const proposition=row.userHypothesis;
   if(typeof proposition!=='string'||proposition.trim().length<3
      ||proposition.length>120||!question.includes(proposition))return null;
   waived.push(original);
  }else if(row.category!=='new_factual_assertion'&&row.category!=='unclear')return null;
 }
 return{waived,remaining:issues.filter(issue=>!waived.includes(issue))};
};
