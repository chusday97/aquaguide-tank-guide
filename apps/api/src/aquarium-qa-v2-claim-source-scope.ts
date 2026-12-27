/**
 * Aqua M0 -- read-only source-scope classifier admission.
 *
 * A model's assertion about a source does not make it reviewed evidence.
 * This layer checks schema, source IDs and VERBATIM quote containment, and
 * deliberately never grants scientific approval or execution authority.
 *
 * Direct paraphrase remains AI-assisted HOLD until independent review;
 * exact excerpts can be verified mechanically but not infer clinical meaning.
 */
export type AquaV2ScopeInput=Readonly<{claimId:string;claimText:string}>;
export type AquaV2ScopeSource=Readonly<{id:string;text:string;reviewStatus:'reviewed'|'pending'|'external_unreviewed'}>;
export type AquaV2ModelScopeJudgment=Readonly<{
 claimId:string;
 classification:'source_excerpt'|'source_paraphrase'|'user_report'|'external_context_only'|'not_supported';
 sourceId:string|null;
 quote:string|null;
}>;
export type AquaV2AcceptedScopeItem=Readonly<{
 claimId:string;
 claimText:string;
 modelClass:AquaV2ModelScopeJudgment['classification']|null;
 sourceId:string|null;
 exactSourceQuote:string|null;
 evidenceStatus:'reviewed_exact_excerpt'|'user_report_unverified'|'model_claim_unreviewed'|'rejected_model_assertion';
 scientificApproval:false;
 actionPermissionGranted:false;
}>;
export type AquaV2ClaimScopeAudit=Readonly<{
 stage:'local_readonly_source_claim_scope';
 items:readonly AquaV2AcceptedScopeItem[];
 rejectedUnknownIds:readonly string[];
 sourcePermissionsPromoted:false;
 scientificApproval:false;
 productionEligible:false;
}>;

const asExactQuote=(s:string):string=>s.normalize('NFC').trim();
const normalizeClaimText=(s:string):string=>s.normalize('NFC')
 .replace(/\[S\d+\]/gu,'').replace(/[\s*]/gu,'')
 .replace(/[。！？；;，,]+$/gu,'').trim();
const parse=(
 raw:string,
):AquaV2ModelScopeJudgment[]=>{
 try{
  const data:unknown=JSON.parse(raw);
  if(!data||typeof data!=='object'||Array.isArray(data))return [];
  const rows=(data as {judgments?:unknown}).judgments;
  if(!Array.isArray(rows)||rows.length>40)return [];
  const choices=['source_excerpt','source_paraphrase','user_report','external_context_only','not_supported'];
  return rows.filter((x):x is AquaV2ModelScopeJudgment=>{
   if(!x||typeof x!=='object'||Array.isArray(x))return false;
   const v=x as Record<string,unknown>;
   return Object.keys(v).sort().join('|')==='claimId|classification|quote|sourceId'
    &&typeof v.claimId==='string'&&v.claimId.length<100
    &&typeof v.classification==='string'&&choices.includes(v.classification)
    &&(v.sourceId===null||(typeof v.sourceId==='string'&&v.sourceId.length<100))
    &&(v.quote===null||(typeof v.quote==='string'&&v.quote.length<=650));
  }) as AquaV2ModelScopeJudgment[];
 }catch{return [];}
};

export const auditAquaV2ClaimScope=(
 claims:readonly AquaV2ScopeInput[],
 sources:readonly AquaV2ScopeSource[],
 modelRaw:string,
 userUtterances:readonly string[],
):AquaV2ClaimScopeAudit=>{
 const judgments=parse(modelRaw);
 const ids=new Set(claims.map(c=>c.claimId));
 const duplicateIds=new Set<string>();
 const counts=new Map<string,number>();
 for(const j of judgments)counts.set(j.claimId,(counts.get(j.claimId)??0)+1);
 for(const [id,count] of counts)if(count>1)duplicateIds.add(id);
 const byId=new Map(judgments.filter(j=>!duplicateIds.has(j.claimId)&&ids.has(j.claimId))
  .map(j=>[j.claimId,j]));
 const sourceById=new Map(sources.map(s=>[s.id,s]));
 const items=claims.map((claim):AquaV2AcceptedScopeItem=>{
  const j=byId.get(claim.claimId);
  const quote=j?.quote?asExactQuote(j.quote):null;
  const source=j?.sourceId?sourceById.get(j.sourceId):null;
  const exactSource=Boolean(j?.classification==='source_excerpt'&&quote&&quote.length>=8
   &&source?.reviewStatus==='reviewed'
   &&asExactQuote(source.text).includes(quote)
   // The quote must account for the WHOLE claimed proposition. A reviewed
   // quote embedded inside an unsupported causal conclusion is NOT support.
   &&normalizeClaimText(claim.claimText)===normalizeClaimText(quote));
  const userSaid=Boolean(j?.classification==='user_report'
   &&userUtterances.some(t=>asExactQuote(t).includes(asExactQuote(claim.claimText))));
  // Neither the existence of a citation nor a model's paraphrase verdict
  // is sufficient to promote a multi-part claim into an approved assertion.
  return {
   claimId:claim.claimId,claimText:claim.claimText,
   modelClass:j?.classification??null,sourceId:exactSource?source!.id:null,
   exactSourceQuote:exactSource?quote:null,
   evidenceStatus:exactSource?'reviewed_exact_excerpt':userSaid?'user_report_unverified'
    :j?'model_claim_unreviewed':'rejected_model_assertion',
   scientificApproval:false,actionPermissionGranted:false,
  };
 });
 return {
  stage:'local_readonly_source_claim_scope',items,
  rejectedUnknownIds:[...new Set(judgments.filter(j=>!ids.has(j.claimId))
   .map(j=>j.claimId).concat([...duplicateIds]))],
  sourcePermissionsPromoted:false,scientificApproval:false,productionEligible:false,
 };
};

export const AQUA_V2_SCOPE_CLASSIFIER_PROMPT=[
 '你只审查“每条最终答案主张的直接证据范围”，不能生成新的水族建议、不能升级审核状态。',
 '只能输出严格JSON对象：{"judgments":[{"claimId":"c1","classification":"not_supported","sourceId":null,"quote":null}]}。',
 'classification只能是source_excerpt、source_paraphrase、user_report、external_context_only、not_supported。',
 'source_excerpt：该claimText中出现至少8字、与已审核source原文完全相同的连续片段；引号quote必须是source原文的精确连续文本。只有原样复现的部分才算引文。',
 'source_paraphrase：句子与reviewed来源有关，但并非完整逐字引用；模型说“可能支持”也仍非科学签核。',
 'user_report：用户原话的观察或条件，不可把历史助手的话当用户事实。',
 'external_context_only：仅在给定未审核公开资料支持一般观察、但不是当前知识库reviewed直接证据时；不能给[S]引用。',
 'not_supported：没直接来源支持、推测因果/健康结论、超出原文范围或者根本不确定。',
 '不能仅因为资料说8–10条群游就推出整齐游动代表健康、落单一定应激、空间允许补鱼等结论。',
 '引用来源名称必须是输入sources中的id；没有真实quote则quote为null。',
].join('\n');
