/** Local M0 semantic claim-to-source gate. Audit is model-assisted; it is
 * neither independent aquatic-vet review nor scientific verification.
 * No automatic source promotion or permission to intervene is granted.
 */
export type M0ClaimIssue={quote:string;reason:string};
export type M0ClaimAudit={issues:M0ClaimIssue[];status:'pass'|'unsupported'};
// A refusal to confirm the very diagnosis the USER asked about is not a new
// positive diagnosis. Reject narrow false positives from the LLM reviewer,
// but never exempt unrelated disease names introduced by the answer.
const isUserDiagnosisNonAttribution=(quote:string,userQuestion:string)=>{
 const normalized=quote.trim();
 if(/[，,；;：:]/u.test(normalized))return false;
 const m=normalized.match(/^(?:但这|但|而|这|因此|所以)?(?:并不|不|不能|无法|尚不能)(?:直接|单凭此|轻易)?(?:等同于|确诊为|断定为|认定为|证明为)([一-龥A-Za-z0-9]{2,24})[。！？]?$/u);
 return Boolean(m&&userQuestion.includes(m[1]));
};
export const parseM0ClaimAudit=(raw:string,answer:string,context:string,userQuestion=''):M0ClaimAudit|null=>{
 let payload:unknown;
 try{payload=JSON.parse(raw);}catch{return null;}
 if(!payload||typeof payload!=='object'||Array.isArray(payload))return null;
 const value=payload as Record<string,unknown>;
 if(!Array.isArray(value.unsupported)||value.unsupported.length>12)return null;
 const rendered=answer+'\n'+context;
 const issues:M0ClaimIssue[]=[];
 for(const item of value.unsupported){
  if(!item||typeof item!=='object')return null;
  const issue=item as Record<string,unknown>;
  if(typeof issue.quote!=='string'||typeof issue.reason!=='string')return null;
  const quote=issue.quote.trim(),reason=issue.reason.trim();
  if(quote.length<2||quote.length>180||reason.length<5||reason.length>400)return null;
  // Do not permit an untrusted assessor to invent an alleged source claim.
  if(!rendered.includes(quote))return null;
  if(isUserDiagnosisNonAttribution(quote,userQuestion))continue;
  if(!issues.some(x=>x.quote===quote))issues.push({quote,reason});
 }
 return{issues,status:issues.length?'unsupported':'pass'};
};
export const M0_CLAIM_AUDIT_SYSTEM=[
 '你是 Aqua 的独立主张-证据范围核查员，只核查模型草稿，不写用户回复，不批准操作或来源。',
 '只能根据用户已确认的事实和本轮给定来源摘录判断直接支持范围；用户提问中的猜测不是已确认病因。',
 '通用条件性表述“可能涉及缺氧或水质问题，不能凭表象确诊”若符合给定来源，不应误判为不支持。',
 '如果答案包含气泡病、感染、氨氮中毒的确诊/具体机制、物种特定病理、无来源的观察时限、数值等超出来源的肯定或条件性主张，列为 unsupported；仅仅说“不能确定某病”不算新诊断。',
 '逐项扫描 answer 和 context，特别注意“可能/或许”后的具体新病名和因果链；不要因为答案整体有一条合理来源就替其它句子背书。',
 'source 的确切文字只支持其自身覆盖范围；不能推断该鱼缸已测水质或已确诊病因。pending 不能当已审科学依据。',
 '只输出严格JSON对象 {"unsupported":[{"quote":"答案中逐字出现的最短完整越界主张","reason":"该主张超出何项来源直接支持范围"}]}，没有则 []。',
 'quote 必须是 answer/context 中连续原文，不能创造、修改、拼接内容。不要复述资料，也不能将行动权限当作医学证据。',
].join('\n');
