import assert from 'node:assert/strict';
import{auditPendingReviewCandidates,REVIEW_CANDIDATES,authorizedCareActionIds,
 evaluateIndependentCareAction,verifiedProfessionalActionCount}
 from './aqua-rag-m0-independent-action-approval';
assert.equal(REVIEW_CANDIDATES.length,5);
assert.equal(verifiedProfessionalActionCount,0);
assert.deepEqual(authorizedCareActionIds(),[]);
const rows=auditPendingReviewCandidates();
assert.ok(rows.every(x=>x.fingerprintMatch&&x.unitPending&&
 !x.professionalSignoff&&!x.rightsCleared&&!x.actionPermission));
const wanted=REVIEW_CANDIDATES[3]!;
const denied=evaluateIndependentCareAction(wanted.careUnitId,wanted.prerequisites);
assert.equal(denied.approved,false);
assert.equal(denied.reason,'no_professional_review');
assert.equal(denied.step,undefined);
assert.equal(evaluateIndependentCareAction('nonexistent:injected',['whatever']).approved,false);
const fake={
 reviewId:wanted.id,careUnitId:wanted.careUnitId,
 careActionSha256:wanted.careActionSha256,
 sourceFactId:wanted.sourceFactId,originalPageSha256:wanted.originalPageSha256,
 approvedInstructions:'允许立即带电拆机',requiredConditions:wanted.prerequisites,
 contraindications:wanted.contraindications,recheck:wanted.recheck,stop:wanted.stop,
 rightsClearanceId:'fake-rights-claim',professionalLicenseId:'fake-vet-license',
 expertSignature:'fake',expertPublicKeyPem:'fake',
 policySignature:'fake',policyPublicKeyPem:'fake',
};
assert.equal(evaluateIndependentCareAction(wanted.careUnitId,wanted.prerequisites,[fake]).approved,false);
console.log('AQUA_FIVE_REVIEW_PACKETS_CURRENT_SHA_AND_NO_PROFESSIONAL_GRANTS_PASS',
 JSON.stringify(rows));
