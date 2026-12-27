/**
 * Aqua M0: final answer per-proposition provenance, opt-in read-only pilot.
 *
 * This combines deterministic post-answer attribution (current reviewed
 * excerpt / verbatim user report / unverified output) with a separate
 * untrusted LLM source-scope suggestion. Model classifications can only
 * REQUEST review. They can never promote a citation, source or treatment.
 */
import {
 buildAquaV2AnswerEvidenceAudit,
} from './aquarium-qa-v2-answer-evidence-audit';
import type {
 AquaV2AnswerEvidenceAudit,AquaV2AnswerEvidenceUnit,
} from './aquarium-qa-v2-answer-evidence-audit';
import {auditAquaV2ClaimScope} from './aquarium-qa-v2-claim-source-scope';
import type {AquaV2ClaimScopeAudit,AquaV2ScopeSource} from './aquarium-qa-v2-claim-source-scope';

export type AquaV2FinalClaimScopeSource=Readonly<{
 id:string;text:string;reviewStatus:string;
}>;
export type AquaV2FinalClaimReviewItem=Readonly<{
 claimId:string;text:string;sourceCitationIds:readonly string[];
 checkedReviewedExcerptIds:readonly string[];
 evidenceClass:'reviewed_exact_excerpt'|'user_report_verbatim'
  |'uncited_model_statement'|'unverified_cited_statement';
 modelClaimClass:string|null;
 modelSuggestedSourceId:string|null;
 requiresIndependentReview:boolean;
 scientificApproval:false;
 actionPermissionGranted:false;
}>;
export type AquaV2FinalClaimReview=Readonly<{
 stage:'final_answer_claim_scope_before_delivery';
 finalText:string;
 items:readonly AquaV2FinalClaimReviewItem[];
 rawModelClassificationAccepted:boolean;
 numberOfCitedUnverifiedClaims:number;
 numberOfUnverifiedStatements:number;
 sourcePromotions:0;
 scientificApproval:false;
 actionPermissionGranted:false;
 changesToUserAnswer:0;
}>;

const toClaim=(unit:AquaV2AnswerEvidenceUnit,i:number)=>({
 claimId:'c'+(i+1),claimText:unit.text.trim(),
});
export const prepareAquaV2FinalClaimReviewInput=(
 audit:AquaV2AnswerEvidenceAudit,
 sources:readonly AquaV2FinalClaimScopeSource[],
 userUtterances:readonly string[],
)=>{
 const claims=audit.units.filter(u=>u.status!=='format_only')
  .map((u,i)=>toClaim(u,i));
 const allowedSources:AquaV2ScopeSource[]=sources.map(s=>({
  id:s.id,text:s.text,reviewStatus:s.reviewStatus==='reviewed'?'reviewed':'external_unreviewed',
 }));
 return {claims,sources:allowedSources,userUtterances};
};

export const reviewAquaV2FinalClaimScope=(
 finalText:string,
 verifiedCitationIds:readonly string[],
 admittedSources:readonly AquaV2FinalClaimScopeSource[],
 userUtterances:readonly string[],
 modelRaw:string,
):AquaV2FinalClaimReview=>{
 const baseline=buildAquaV2AnswerEvidenceAudit(
  finalText,verifiedCitationIds,admittedSources,userUtterances,
 );
 const args=prepareAquaV2FinalClaimReviewInput(baseline,admittedSources,userUtterances);
 const model=auditAquaV2ClaimScope(args.claims,args.sources,modelRaw,userUtterances);
 const modelById=new Map(model.items.map(item=>[item.claimId,item]));
 let nonFormatIndex=0;
 const items:AquaV2FinalClaimReviewItem[]=baseline.units.map((unit):AquaV2FinalClaimReviewItem|null=>{
  if(unit.status==='format_only')return null;
  const claimId='c'+(++nonFormatIndex);
  const suggestion=modelById.get(claimId);
  // Never upgrade a model paraphrase, source claim or missing ID. The model
  // is only an extra diagnostic hint over the deterministic provenance.
  const evidenceClass:AquaV2FinalClaimReviewItem['evidenceClass']=unit.status==='source_excerpt_exact'?'reviewed_exact_excerpt'
   :unit.status==='user_report_exact'?'user_report_verbatim'
   :unit.citedSourceIds.length?'unverified_cited_statement'
   :'uncited_model_statement';
  const sourceIds=unit.status==='source_excerpt_exact'?unit.sourceBoundIds:[];
  return {
   claimId,text:unit.text,sourceCitationIds:unit.citedSourceIds,
   checkedReviewedExcerptIds:sourceIds,evidenceClass,
   modelClaimClass:suggestion?.modelClass??null,
   modelSuggestedSourceId:suggestion?.sourceId??null,
   requiresIndependentReview:evidenceClass==='unverified_cited_statement'
    ||evidenceClass==='uncited_model_statement',
   scientificApproval:false,actionPermissionGranted:false,
  };
 }).filter((item):item is AquaV2FinalClaimReviewItem=>Boolean(item));
 return {
  stage:'final_answer_claim_scope_before_delivery',finalText,items,
  rawModelClassificationAccepted:model.rejectedUnknownIds.length===0
   &&args.claims.length===model.items.filter(item=>item.modelClass!==null).length,
  numberOfCitedUnverifiedClaims:items.filter(x=>x.evidenceClass==='unverified_cited_statement').length,
  numberOfUnverifiedStatements:items.filter(x=>x.requiresIndependentReview).length,
  sourcePromotions:0,scientificApproval:false,actionPermissionGranted:false,
  changesToUserAnswer:0,
 };
};
