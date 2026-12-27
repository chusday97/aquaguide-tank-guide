/**
 * Fail-closed research-only original publication provenance gate for the
 * commercial mini-parrot "sp_0021". This file never grants runtime knowledge
 * authority or edits any species/compatibility/Care review status.
 */
export type AquaSp0021JournalBibliography=Readonly<{
 journal:string;year:number;issue:number;pages:string;url:string;
}>;
export type AquaSp0021PublicationInput=Readonly<{
 journalCitation:AquaSp0021JournalBibliography;
 alternateCitation:Readonly<{pages:string;type:string;url:string}>;
 syndicatedArticle:Readonly<{title:string;url:string;access:'excerpt_only'}>;
 mirror:Readonly<{url:string;access:'full_text_unverified'}>;
 originalJournalPages:Readonly<{
  fileSha256:string;pages:readonly number[];visuallyVerified:boolean;
 }> | null;
 independentScientificReview:Readonly<{
  reviewerRole:string;sourcePageRanges:readonly string[];claimIds:readonly string[];
  speciesLineageScoped:boolean;safetyReviewed:boolean;
 }> | null;
}>;
export type AquaSp0021PublicationDecision=Readonly<{
 status:'HOLD_ORIGINAL_PAGES_UNVERIFIED'|'HOLD_ORIGINAL_VISUAL_VERIFICATION_REQUIRED'|
  'HOLD_INDEPENDENT_SCIENCE_REVIEW_REQUIRED'|'HOLD_REVIEW_AUTHORITY_APPROVAL_REQUIRED';
 blockers:readonly string[];
 originalPageCount:number;
 promotableClaimIds:readonly string[];
 allowedProductChanges:readonly string[];
 authority:'RESEARCH_ONLY';
 production:'BLOCKED';
 nextAction:string;
}>;

export const evaluateSp0021PublicationAdmission=(
 input:AquaSp0021PublicationInput,
):AquaSp0021PublicationDecision=>{
 if(input.journalCitation.journal!=='河北渔业'
  ||input.journalCitation.year!==2019||input.journalCitation.issue!==5
  ||input.journalCitation.pages!=='52-54')
  throw new Error('AQUA_SP0021_FROZEN_PRIMARY_JOURNAL_CITATION_DRIFT');
 if(input.syndicatedArticle.access!=='excerpt_only'||
  input.mirror.access!=='full_text_unverified')
  throw new Error('AQUA_SP0021_UNVERIFIED_MIRROR_CANNOT_BE_CALLED_ORIGINAL');
 const blockers:string[]=[];
 const original=input.originalJournalPages;
 if(input.alternateCitation.pages!==input.journalCitation.pages)
  blockers.push('PAGE_RANGE_CONFLICT_UNRESOLVED');
 if(!original)blockers.push('ORIGINAL_PAGES_NOT_AVAILABLE');
 else if(!original.visuallyVerified)blockers.push('ORIGINAL_VISUAL_VERIFICATION_MISSING');
 if(!input.independentScientificReview)blockers.push('INDEPENDENT_CLAIM_REVIEW_NOT_COMPLETED');
 else if(!input.independentScientificReview.speciesLineageScoped ||
  !input.independentScientificReview.safetyReviewed ||
  input.independentScientificReview.claimIds.length===0)
  blockers.push('INDEPENDENT_REVIEW_SCOPE_OR_SAFETY_INCOMPLETE');

 // Even an uploaded and independently reviewed journal text would require
 // separate species-field approval. This gate cannot silently change runtime.
 let status:AquaSp0021PublicationDecision['status'];
 if(!original)status='HOLD_ORIGINAL_PAGES_UNVERIFIED';
 else if(!original.visuallyVerified)status='HOLD_ORIGINAL_VISUAL_VERIFICATION_REQUIRED';
 else if(blockers.includes('INDEPENDENT_CLAIM_REVIEW_NOT_COMPLETED')||
  blockers.includes('INDEPENDENT_REVIEW_SCOPE_OR_SAFETY_INCOMPLETE'))
  status='HOLD_INDEPENDENT_SCIENCE_REVIEW_REQUIRED';
 else status='HOLD_REVIEW_AUTHORITY_APPROVAL_REQUIRED';
 return{
  status,blockers,originalPageCount:original?.pages.length??0,
  promotableClaimIds:[],allowedProductChanges:[],
  authority:'RESEARCH_ONLY',production:'BLOCKED',
  nextAction:!original
   ?'Find original 河北渔业 2019(5), pages 52–54 (check citation conflict with 52–55); visually compare publication page images against mirror.'
   :'Complete independent, commercial-lineage-scoped reproduction claim review and source/safety approval before any reviewed field can be proposed.',
 };
};
