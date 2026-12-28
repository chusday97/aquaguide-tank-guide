import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, statSync } from 'node:fs';
import { basename } from 'node:path';
import { getApprovedCatalogFieldReviews, getCatalogFieldReviews, catalogContentVerifiedSourceIds } from '../src/data/catalogFieldReviews';

const manifestPath='evaluation/product/aqua-m2-sp0458-live-source-intake-20261127.json';
const queuePath='evaluation/product/compatibility-research-review-queue.v1.json';
const manifest=JSON.parse(readFileSync(manifestPath,'utf8'));
const queue=JSON.parse(readFileSync(queuePath,'utf8'));
assert.equal(manifest.readOnly,true);
assert.equal(manifest.catalogKey,'sp_0458');
assert.equal(manifest.scientificName,'Kryptopterus vitreolus');
assert.equal(manifest.field,'social_behavior');
assert.equal(manifest.records.length,2);
assert.equal(queue.items.length,1);
assert.equal(queue.items[0].id,'research-review-6a61099631b78e794b23');
assert.equal(queue.items[0].verifiedSources.length,2);
assert.equal(queue.promotionAllowed,false);
assert.equal(queue.writesAuthority,false);
const expectedIds=['m2-ccby-gong2025-kryptopterus-schooling','m2-ccby-smith2023-kryptopterus-welfare'];
const expectedPaths=['gong_iop.pdf','smith.pdf'];
const expected = {
 'm2-ccby-gong2025-kryptopterus-schooling': '267376ced386d29c647f604fba66334bba73fb3fa1d0478b5b364b6ee407428b',
 'm2-ccby-smith2023-kryptopterus-welfare': '49e04c475bcceecef4e857e97d5ef4dffde285e9f5bf2dabd3bc73f330b92178'
};
const verified=[] as Array<{sourceId:string,sha256:string,bytes:number}>;
for(let i=0;i<manifest.records.length;i++){
 const record=manifest.records[i];
 assert.equal(record.sourceId,expectedIds[i]);
 assert.equal(record.sourceLicense,'CC-BY-4.0');
 assert.equal(record.licenseUri,'https://creativecommons.org/licenses/by/4.0/');
 assert.equal(record.rightsVerified,false,'Published licence != internal final usage rights signoff');
 assert.equal(record.authorizedUse,'unverified');
 assert.equal(record.batchStatus,'held');
 assert.equal(record.reviewState,'scope_hold');
 assert.equal(record.identityStatus,'exact_match');
 assert.equal(basename(record.publisherOriginalArtifactPath),expectedPaths[i]);
 assert.ok(record.publisherOriginalArtifactPath.includes('/Aqua-Recovery/2026-11-27-sp0458-sources/'));
 const st=statSync(record.publisherOriginalArtifactPath);
 assert.ok(st.size>150_000,'Original publisher PDF is required; source-title-only review denied');
 const blob=readFileSync(record.publisherOriginalArtifactPath);
 assert.equal(blob.subarray(0,4).toString('ascii'),'%PDF');
 const actual=createHash('sha256').update(blob).digest('hex');
 assert.equal(actual,expected[record.sourceId],'Original PDF bytes must match the sealed source SHA');
 assert.equal(actual,record.publisherOriginalContentSha256);
 const taskSource=queue.items[0].verifiedSources.find((x:any)=>x.id===record.sourceId);
 assert.ok(taskSource);
 assert.equal(taskSource.contentSha256,actual);
 assert.equal(catalogContentVerifiedSourceIds.has(record.sourceId),false,'No automated licence or science promotion');
 verified.push({sourceId:record.sourceId,sha256:actual,bytes:st.size});
}
const draft=getCatalogFieldReviews('sp_0458').filter(r=>r.field==='social_behavior');
assert.equal(draft.length,1);
assert.equal(draft[0].status,'draft');
assert.equal(draft[0].resolution,null);
assert.deepEqual(draft[0].proposedValue,{mode:'group',minimumGroupSize:null});
assert.equal(getApprovedCatalogFieldReviews('sp_0458').some(r=>r.field==='social_behavior'),false);
assert.deepEqual(queue.items[0].fieldCandidates[0].sourceIds,expectedIds);
assert.equal(queue.items[0].requiresHumanReview,true);
assert.equal(queue.items[0].promotionAllowed,false);
const scopeReceipt=JSON.parse(readFileSync('evals/AQUA_M2_SP0458_PUBLISHER_ORIGINAL_RIGHTS_SCOPE_20261128.json','utf8'));
assert.equal(scopeReceipt.speciesId,'sp_0458');
assert.equal(scopeReceipt.originalReviewerTask,queue.items[0].id);
assert.equal(scopeReceipt.sourceProofs.length,2);
assert.equal(scopeReceipt.provenance.originalContentIntegrityVerified,2);
assert.equal(scopeReceipt.provenance.originalPublisherLicenceDeclarationsVerified,2);
assert.equal(scopeReceipt.provenance.formalReviewerScienceSignoff,false);
assert.equal(scopeReceipt.provenance.formalFieldRightsSignoff,false);
assert.equal(scopeReceipt.safeCandidate.minimumGroupSize,null);
assert.equal(scopeReceipt.safeCandidate.mayIssuePairRules,false);
assert.equal(scopeReceipt.safeCandidate.mayAddFish,false);
assert.ok(draft[0].conflictNotes.some(text=>text.includes('original stored PDF files SHA-256 match')),
 'Current Reviewer must reflect independently reconciled source SHA (no stale unverified claim)');
for(let i=0;i<2;i++){
 const proof=scopeReceipt.sourceProofs[i];
 assert.equal(proof.sourceId,verified[i].sourceId);
 assert.equal(proof.originalPublisherPdfSha256,verified[i].sha256);
 assert.equal(proof.originalPublisherPdfBytes,verified[i].bytes);
 assert.equal(proof.originFileShaMatches,true);
 assert.equal(proof.publisherLicenceDeclaration.status,'CC_BY_PUBLIC_DECLARATION_CONFIRMED');
 assert.equal(proof.publisherLicenceDeclaration.commercialReuseInPrinciple,true);
 assert.ok(proof.notSupported.includes('numeric minimum'));
}
console.log('AQUA_M2_GLASSCATFISH_ORIGINAL_PDF_SHA_RECONCILIATION_PASS',JSON.stringify({
 originalPublisherPdfsVerified:verified.length,verified,
 siteLicenceDeclaration:'CC-BY-4.0',independentScienceFinalSignoff:false,
 fieldPublicationAuthorized:false,minimumGroupSize:null,positivePairRulesAdded:0,
 reviewerTasks:1,sourceRowsHeld:2,productionWrites:0
}));
