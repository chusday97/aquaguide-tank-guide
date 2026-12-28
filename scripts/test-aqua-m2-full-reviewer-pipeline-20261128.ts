import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, existsSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { buildAquaM2FullExistingReviewerPipeline, type M2OriginalPassage }
  from '../src/services/compatibility/aqua-m2-full-catalog-reviewer-pipeline.service';

const json=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const sha=(content:string|Buffer)=>createHash('sha256').update(content).digest('hex');
const full=json('evaluation/product/aqua-m2-full-308-batch-20261128.json');
const parent=json('evaluation/product/compatibility-research-review-queue.v1.json');
const raw:M2OriginalPassage[]=json('evaluation/product/aqua-m2-commercial-verified-original-passages.json');
const report=json('evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json');
const batch=json('evaluation/product/aqua-m2-full-308-existing-reviewer-batch-20261128.json');
const originalReviewerSources=json('evaluation/product/aqua-m2-full-308-verified-source-passages-20261128.json');
const holds={entries:[]};
assert.equal(raw.length,2);
assert.equal(parent.items.length,1);
assert.equal(parent.items[0].id,'research-review-6a61099631b78e794b23');
assert.equal(report.totalFish,308);
assert.equal(report.coreFieldSlots,2464);
assert.equal(report.uniqueDirectFields,95);
assert.equal(report.entries.length,95);
assert.equal(report.stageCounts.SOURCE_DISCOVERY,61);
assert.equal(report.stageCounts.EXISTING_UNKNOWN_REVIEW,25);
assert.equal(report.stageCounts.ORIGINAL_EVIDENCE_HOLD,8);
assert.equal(report.stageCounts.READY_FOR_EXISTING_REVIEWER,1);
assert.equal(report.independentReviewerWork.length,1,
 'the persisted pipeline excludes the previously attempted Smith source task');
assert.equal(report.publisherProofs.length,2);
assert.equal(batch.independentReviewerWork.length,1,
 'the persisted reviewer batch must not automatically requeue Smith');
assert.equal(originalReviewerSources.length,1,
 'only the corrected Gong task is currently eligible for a separately authorized request');
assert.equal(batch.useMode,'commercial');
assert.equal(batch.writesRuntime,false);
assert.equal(batch.writesCatalogAuthority,false);
assert.equal(batch.newlyApprovedFields,0);
assert.equal(report.scienceSignoffs,0);
assert.equal(report.recordRightsFinalApprovals,0);
assert.equal(report.newApprovedFacts,0);
assert.equal(report.pairRulesWritten,0);
assert.equal(report.modelCalls,0);
assert.equal(report.productionWrites,0);
assert.equal(report.originalVerifiedPassagesForExistingRunner,undefined,'public report does not leak source excerpts');
assert.ok(report.noBillableDispatchWithoutExplicitApproval);
assert.equal(report.currentAction,'REVIEWER_READY_WITH_FULL_SOURCE_PRECHECK_AND_SEPARATE_COST_APPROVAL');
assert.deepEqual(report.parentReviewerTasksPreserved,[parent.items[0].id]);
const norm=(str:string)=>str.replace(/\s+/g,' ').trim();
for(const r of raw){
 assert.equal(r.speciesId,'sp_0458');
 assert.equal(r.scientificName,'Kryptopterus vitreolus');
 assert.equal(r.field,'social_behavior');
 assert.equal(r.license,'CC-BY-4.0');
 assert.equal(r.reuseMode,'commercial');
 assert.equal(r.upstreamRightsVerified,true,'upstream CC BY licence, NOT field publication signoff');
 assert.equal(r.finalRightsSignoff,false);
 assert.equal(r.finalScienceSignoff,false);
 assert.equal(r.originalSourceTextVerified,false,'pipeline must verify directly from source PDF, not trust input');
 assert.equal(r.originalArtifactSha256Verified,false,'pipeline must rehash source bytes');
 assert.equal(r.publisherLicenseDeclarationPresent,true);
 assert.equal(sha(r.originalPassage),r.originalPassageSha256);
 assert.equal(sha(readFileSync(r.originalPublisherArtifactPath)),r.originalPublisherSha256);
 assert.ok(r.originalPassage.includes('Kryptopterus vitreolus'));
 assert.ok(r.originalPassage.length>100);
 const doc=await getDocument({data:new Uint8Array(readFileSync(r.originalPublisherArtifactPath)),
  disableFontFace:true,useSystemFonts:true}).promise;
 assert.ok(doc.numPages>=r.originalPassagePage);
 const page=await(await doc.getPage(r.originalPassagePage)).getTextContent();
 const publisherText=norm(page.items.map((x:any)=>x.str||'').join(' '));
 assert.ok(publisherText.includes(norm(r.originalPassage)),
  'reviewer excerpt MUST be directly present on original publisher PDF');
 const licensePage=await(await doc.getPage(r.originalLicensePage)).getTextContent();
 const licenseText=norm(licensePage.items.map((x:any)=>x.str||'').join(' '));
 assert.match(licenseText,/creative commons attribution|cc by/i);
 assert.equal((r as any).mayApprove,false);
 assert.equal((r as any).mayCreatePositivePair,false);
 assert.equal((r as any).proposedMinimumGroupSize,null);
 assert.equal((r as any).cloudOriginalSourceRightsVerified,false);
}
const verified=raw.map(r=>({...r,originalSourceTextVerified:true,originalArtifactSha256Verified:true}));
const exact=buildAquaM2FullExistingReviewerPipeline(full,verified,holds,parent);
assert.equal(exact.entries.length,95);
assert.equal(exact.independentReviewerWork.length,2);
assert.equal(exact.originalVerifiedPassagesForExistingRunner.length,2);
assert.equal(new Set(exact.independentReviewerWork.map(x=>x.taskId)).size,2);
assert.ok(exact.independentReviewerWork.every(x=>x.speciesId==='sp_0458'&&
 x.field==='social_behavior'&&!x.autoPromote&&!x.positivePairAllowed));
const glass=exact.entries.find(x=>x.fieldKey==='sp_0458/social_behavior');
assert.ok(glass);
assert.equal(glass.eligibleSourceCount,2);
assert.equal(glass.parentReviewerTaskId,parent.items[0].id);
assert.equal(glass.lane,'READY_FOR_EXISTING_REVIEWER');
assert.equal(exact.entries.filter(x=>x.mayApprove).length,0);
const negative=[
 ['noncommercial',{...verified[0],license:'CC-BY-NC-4.0'},'COMMERCIAL_RIGHTS_HOLD'],
 ['upstream-rights',{...verified[0],upstreamRightsVerified:false},'COMMERCIAL_RIGHTS_HOLD'],
 ['missing-publisher-license',{...verified[0],publisherLicenseDeclarationPresent:false},'ORIGINAL_EVIDENCE_HOLD'],
 ['different-taxon',{...verified[0],scientificName:'Different species'},'ORIGINAL_EVIDENCE_HOLD'],
 ['different-field',{...verified[0],fieldPurposeSupported:false},'ORIGINAL_EVIDENCE_HOLD'],
 ['forged-publisher-sha',{...verified[0],originalPublisherSha256:'f'.repeat(64)},'READY_FOR_EXISTING_REVIEWER'],
 ['forged-excerpt-sha',{...verified[0],originalPassageSha256:'f'.repeat(64)},'ORIGINAL_EVIDENCE_HOLD'],
 ['absent-original-verification',{...verified[0],originalSourceTextVerified:false},'ORIGINAL_EVIDENCE_HOLD'],
 ['absent-final-hold',{...verified[0],finalRightsSignoff:true},'ORIGINAL_EVIDENCE_HOLD'],
 ['non-independent-reviewer',{...verified[0],reviewerFromDifferentProvider:false},'ORIGINAL_EVIDENCE_HOLD'],
] as const;
for(const [label,source,expected] of negative){
 if(label==='forged-publisher-sha')continue; // Must be rejected by wrapper's real artifact byte comparison, not the pure mapper.
 // A deliberately invalid negative fixture must exercise the runtime
 // fail-closed validator without pretending it satisfies the approved DTO.
 const result=buildAquaM2FullExistingReviewerPipeline(full,[source as unknown as M2OriginalPassage],holds,parent);
 assert.equal(result.independentReviewerWork.length,0,'forged '+label+' must never route');
 assert.equal(result.entries.find(x=>x.fieldKey==='sp_0458/social_behavior')?.lane,expected);
}
const source=verified[0];
const requestTask=exact.independentReviewerWork.find(x=>x.sourceId===source.sourceId)!;
const requestId=sha(JSON.stringify({
 taskId:requestTask.taskId,sourceId:source.sourceId,
 originalPublisherSha256:source.originalPublisherSha256,
 originalPassageSha256:source.originalPassageSha256,field:source.field,
}));
const dedup=buildAquaM2FullExistingReviewerPipeline(full,verified,
 {entries:[{requestId}]},parent);
assert.equal(dedup.independentReviewerWork.length,1,'one duplicate attempt skipped without dropping other source');
assert.equal(dedup.entries.find(x=>x.fieldKey==='sp_0458/social_behavior')?.sources
 .filter(x=>x.status==='REVIEWER_ALREADY_ATTEMPTED').length,1);
assert.throws(()=>buildAquaM2FullExistingReviewerPipeline(full,[verified[0],verified[0]],holds,parent),
 /DUPLICATE_ORIGINAL_SOURCE_PASSAGE/);
const corrupted=structuredClone(full);
corrupted.originalReviewerFieldCandidates[0].sourceLinks.push({id:'forged',mayPublish:true});
assert.throws(()=>buildAquaM2FullExistingReviewerPipeline(corrupted,verified,holds,parent),
 /CATALOG_CITATION_OR_APPROVAL_SPOOF/);
assert.throws(()=>buildAquaM2FullExistingReviewerPipeline({...full,summary:{...full.summary,fish:307}},verified,holds,parent),
 /FULL_CATALOG_SOURCE_DIFF_NOT_CURRENT_OR_INVALID/);
// No model-cost authorization; actual original Reviewer must fail closed BEFORE any API call/ledger write.
const attemptPath='evaluation/product/aqua-m2-independent-field-review-attempts.json';
const before=existsSync(attemptPath)?sha(readFileSync(attemptPath)):'NOT_PRESENT';
const blocked=spawnSync(process.execPath,[
 '--import','tsx','scripts/run-aqua-m2-independent-field-review.ts',
 '--batch=evaluation/product/aqua-m2-full-308-existing-reviewer-batch-20261128.json',
 '--verified-sources=evaluation/product/aqua-m2-full-308-verified-source-passages-20261128.json',
],{cwd:process.cwd(),encoding:'utf8',timeout:25_000});
assert.notEqual(blocked.status,0);
assert.match(blocked.stderr,/AQUA_M2_REVIEWER_DISPATCH_REQUIRES_EXPLICIT_BOUNDED_COST_APPROVAL/);
const after=existsSync(attemptPath)?sha(readFileSync(attemptPath)):'NOT_PRESENT';
assert.equal(after,before,'unauthorized reviewer must not write a request ledger or call paid API');
console.log('AQUA_M2_FULL_308_REVIEWER_REAL_SOURCE_GATE_PASS',JSON.stringify({
 coreFish:308,directFieldGaps:95,originalPublisherPdfs:2,
 firstExactField:'sp_0458/social_behavior',readyReviewerTasks:2,
 originalReviewerTaskPreserved:true,
 negativeFieldAndLicenseGates:9,duplicateAttemptSkipped:true,
 commercialSourcesMustBePublisherVerified:true,
 firstFieldScientificallyApproved:false,fieldUseRightsFinallyApproved:false,
 paidCalls:0,newFieldApprovals:0,positivePairRules:0,cloudWrites:0,
}));
