/** Two independent PUBLIC WEB PAGE excerpt checks against stored candidates.
 * No invented original-source SHA or reviewer, never upgrades blind eligibility.
 */
import fs from 'node:fs';
import assert from 'node:assert/strict';
const original=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8',
));
const audit=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_BLIND12_PUBLIC_PAGE_VERIFICATION_20261108.json','utf8',
));
assert.equal(original.blindCases.length,12);
assert.equal(audit.verifiedCount,2);
assert.equal(audit.formalBlindEligible,0);
assert.equal(audit.completedScientificReviews,0);
for(const row of audit.entries){
 const candidate=original.blindCases.find((c:any)=>c.id===row.candidateId);
 assert.ok(candidate);
 assert.equal(candidate.sourceUrl,row.sourceUrl);
 assert.equal(candidate.sourceSnapshotKind,'SEARCH_EXCERPT','do not silently upgrade original candidate');
 assert.equal(row.sourceQuestionVerbatim,candidate.sourceQuestionVerbatim);
 assert.ok(candidate.sourceSnapshotText.includes(row.publicPostBodyShortVerbatim),
  'web-confirmed original post excerpt must align with candidate: '+row.candidateId);
 assert.equal(row.originalFullPostSha256,null);
 assert.equal(row.originalFullPostSnapshot,null);
 assert.equal(row.independentReviewer,null);
 assert.equal(row.blindEligible,false);
 assert.equal(row.clinicalAuthority,false);
}
console.log('AQUA_BLIND12_TWO_ORIGINAL_PAGE_EXCERPT_VERIFICATIONS_ONLY',JSON.stringify({
verified:2,fullSnapshot:0,independentReviewer:0,qualifiedBlind:0,
}));
