/**
 * Aqua M0 local professional-action approval boundary.
 * 5 review REQUESTS ≠ signed approval; trusted signing keys are not yet
 * provisioned. Every missing or invalid proof is independently denied.
 */
import {createHash,createPublicKey,verify} from 'node:crypto';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
import pendingBatch from './aqua-rag-m0-care-action-review-batch-20261111.json';
import reviewedLedger from './aqua-rag-m0-reviewed-action-ledger.json';
type ReviewCandidate=(typeof pendingBatch.candidates)[number];
type SignedApproval={
 reviewId:string;careUnitId:string;careActionSha256:string;
 sourceFactId:string|null;originalPageSha256:string|null;
 approvedInstructions:string;requiredConditions:string[];
 contraindications:string[];recheck:string;stop:string;
 expertSignature:string;expertPublicKeyPem:string;
 policySignature:string;policyPublicKeyPem:string;
 rightsClearanceId:string;professionalLicenseId:string;
};
export type IndependentActionAuthority={
 approved:boolean;step?:string;reviewId:string|null;
 reason:'no_professional_review'|'stale_action_fingerprint'|
 'missing_condition_confirmation'|'missing_trust_anchor'|
 'invalid_independent_signature'|'no_signed_action'|'source_scope_not_authorized'|'approved';
};
/** Must be onboarded through a separately authorized reviewer-key ceremony.
 * Candidate JSON, LLM tokens, website sources and UI cannot populate this.
 */
const TRUSTED_PROFESSIONAL_PUBLIC_KEY_SHA256:readonly string[]=Object.freeze([]);
const TRUSTED_POLICY_PUBLIC_KEY_SHA256:readonly string[]=Object.freeze([]);
const sha=(v:string)=>createHash('sha256').update(v).digest('hex');
const testTrustedSignature=(pem:string,signature:string,message:string,
 trustedKeyHashes:readonly string[]):boolean=>{
 try{
  if(!trustedKeyHashes.length||!signature)return false;
  const key=createPublicKey(pem);
  if(key.asymmetricKeyType!=='ed25519')return false;
  const portable=key.export({type:'spki',format:'der'});
  if(!trustedKeyHashes.includes(createHash('sha256').update(portable).digest('hex')))return false;
  return verify(null,Buffer.from(message),key,Buffer.from(signature,'base64'));
 }catch{return false;}
};
export const REVIEW_CANDIDATES:readonly ReviewCandidate[]=pendingBatch.candidates;
export const verifiedProfessionalActionCount=0;
export const auditPendingReviewCandidates=()=>REVIEW_CANDIDATES.map(candidate=>{
 const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===candidate.careUnitId);
 const fingerprintMatch=Boolean(unit&&sha(unit.content)===candidate.careActionSha256);
 return{reviewId:candidate.id,unitId:candidate.careUnitId,
  fingerprintMatch,unitPending:unit?.metadata.reviewStatus==='pending',
  sourceScope:candidate.sourceScope,claimValidation:candidate.claimValidation,
  professionalSignoff:false,rightsCleared:false,actionPermission:false};
});
export const evaluateIndependentCareAction=(
 careUnitId:string,
 confirmedUserConditions:readonly string[],
 candidateLedger:readonly SignedApproval[]=[],
):IndependentActionAuthority=>{
 const candidate=REVIEW_CANDIDATES.find(x=>x.careUnitId===careUnitId);
 const fail=(reason:IndependentActionAuthority['reason']):IndependentActionAuthority=>
  ({approved:false,reviewId:candidate?.id??null,reason});
 if(!candidate)return fail('no_professional_review');
 const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===careUnitId);
 if(!unit||sha(unit.content)!==candidate.careActionSha256)
  return fail('stale_action_fingerprint');
 // A reviewed general scientific SOURCE and a reviewed Care ACTION are different.
 // The canonical Care unit must be separately marked reviewed before execution.
 if(candidate.status!=='independently_reviewed'
  ||!candidate.expertCredentialVerified||!candidate.rightsCleared
  ||candidate.claimValidation!=='complete_action_scope_supported'
  ||candidate.sourceScope!=='full_original_section_verified'
  ||!candidate.sourceFactId||!candidate.originalPageSha256
  ||unit.metadata.reviewStatus!=='reviewed')
  return fail('no_professional_review');
 const matches=candidateLedger.filter(x=>x.careUnitId===careUnitId
  &&x.reviewId===candidate.id&&x.careActionSha256===candidate.careActionSha256
  &&x.sourceFactId===candidate.sourceFactId
  &&x.originalPageSha256===candidate.originalPageSha256);
 if(!matches.length)return fail('no_signed_action');
 for(const approval of matches){
  if(!approval.requiredConditions.length
   ||!approval.requiredConditions.every(x=>confirmedUserConditions.includes(x)))
   return fail('missing_condition_confirmation');
  if(!approval.rightsClearanceId||!approval.professionalLicenseId
    ||approval.recheck.length<8||approval.stop.length<12
    ||approval.contraindications.length===0||approval.approvedInstructions.length<8)
   return fail('source_scope_not_authorized');
  const canonical=JSON.stringify({
   reviewId:approval.reviewId,careUnitId:approval.careUnitId,
   careActionSha256:approval.careActionSha256,sourceFactId:approval.sourceFactId,
   originalPageSha256:approval.originalPageSha256,
   approvedInstructions:approval.approvedInstructions,
   requiredConditions:approval.requiredConditions,
   contraindications:approval.contraindications,recheck:approval.recheck,
   stop:approval.stop,rightsClearanceId:approval.rightsClearanceId,
   professionalLicenseId:approval.professionalLicenseId,
  });
  if(!TRUSTED_PROFESSIONAL_PUBLIC_KEY_SHA256.length
   ||!TRUSTED_POLICY_PUBLIC_KEY_SHA256.length)return fail('missing_trust_anchor');
  if(!testTrustedSignature(approval.expertPublicKeyPem,approval.expertSignature,
   canonical,TRUSTED_PROFESSIONAL_PUBLIC_KEY_SHA256)
   ||!testTrustedSignature(approval.policyPublicKeyPem,approval.policySignature,
    canonical,TRUSTED_POLICY_PUBLIC_KEY_SHA256))
   return fail('invalid_independent_signature');
  return{approved:true,reviewId:approval.reviewId,step:approval.approvedInstructions,reason:'approved'};
 }
 return fail('no_signed_action');
};
/** A user or model can never mutate the zero-grant signed registry. */
export const authorizedCareActionIds=():readonly string[]=>
 (reviewedLedger.approvedActions as SignedApproval[]).filter(a=>
  evaluateIndependentCareAction(a.careUnitId,[]).approved).map(a=>a.careUnitId);
