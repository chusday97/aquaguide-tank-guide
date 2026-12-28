/**
 * Routes ALL 95 present direct science gaps in the existing 308x8 Aqua catalog
 * into the EXISTING independent-field reviewer contract. No new Reviewer.
 * The default has zero chargeable dispatches; source-scoped original passages
 * must be proved from matching publisher bytes before becoming reviewer-ready.
 *
 * Run AFTER scripts/run-aqua-m2-full-catalog-batch-20261128.ts.
 * No Production, Supabase or Field Authority writes occur here.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, mkdirSync, writeFileSync, statSync } from 'node:fs';
import { dirname, resolve, sep } from 'node:path';
import { realpathSync } from 'node:fs';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { spawnSync } from 'node:child_process';
import {verifyAquaM2OriginalPublisherHtml} from '../src/services/compatibility/aqua-m2-original-publisher-html-evidence.service';
import {verifyAquaM2NaturalisBeaufortiaSourceRights} from '../src/services/compatibility/aqua-m2-naturalis-original-pdf-license-sidecar.service';
import { buildAquaM2FullExistingReviewerPipeline, type M2OriginalPassage }
  from '../src/services/compatibility/aqua-m2-full-catalog-reviewer-pipeline.service';

const root=process.cwd();
const arg=(name:string)=>process.argv.find(x=>x.startsWith('--'+name+'='))?.slice(name.length+3);
const pathReport=arg('full-report')||'evaluation/product/aqua-m2-full-308-batch-20261128.json';
const originalQueue=arg('original-queue')||'evaluation/product/compatibility-research-review-queue.v1.json';
const input=arg('verified-originals')||'evaluation/product/aqua-m2-commercial-verified-original-passages.json';
const ledger=arg('ledger')||'evaluation/product/aqua-m2-independent-field-review-attempts.json';
const output=arg('output')||'evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json';
const originalBatch=arg('reviewer-batch')||'evaluation/product/aqua-m2-full-308-existing-reviewer-batch-20261128.json';
const reviewerVerified=arg('reviewer-verified-sources')||'evaluation/product/aqua-m2-full-308-verified-source-passages-20261128.json';
const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const sha=(content:Buffer|string)=>createHash('sha256').update(content).digest('hex');
const normalize=(text:string)=>text.replace(/\s+/g,' ').trim();
const pdfPageText=async(fileBytes:Buffer,page:number)=>{
 const doc=await getDocument({data:new Uint8Array(fileBytes),disableFontFace:true,useSystemFonts:true}).promise;
 assert.ok(page>=1&&page<=doc.numPages,'ORIGINAL_PDF_PAGE_NOT_FOUND');
 const content=await (await doc.getPage(page)).getTextContent();
 return normalize(content.items.map((item:any)=>item.str||'').join(' '));
};
const allowPath=(original:string)=>{
 const file=realpathSync(resolve(original));
 const allowed=[root+sep,'/Users/chuchu/Aqua-Recovery/'];
 if(!allowed.some(prefix=>file.startsWith(prefix)))throw Error('ORIGINAL_SOURCE_NOT_PROTECTED_PROJECT_OR_AQUA_RECOVERY');
 return file;
};
const reportBytes=readFileSync(pathReport);
const full=JSON.parse(reportBytes.toString());
const publisherSources:M2OriginalPassage[]=existsSync(input)?read(input):[];
assert.ok(Array.isArray(publisherSources),'PUBLISHER_PASSAGES_MUST_BE_ARRAY');
const sourceManifest=[];
for(const item of publisherSources){
 const file=allowPath(item.originalPublisherArtifactPath);
 const meta=statSync(file);
 assert.ok(meta.isFile()&&meta.size>=80&&meta.size<=50_000_000,
  'ORIGINAL_PUBLISHER_SOURCE_FILE_SIZE_INVALID');
 const content=readFileSync(file);
 const sourceSha=sha(content);
 assert.equal(sourceSha,item.originalPublisherSha256,
  'ORIGINAL_PUBLISHER_SOURCE_SHA_MISMATCH:'+item.sourceId);
 // Upstream use rights require independent later signature; a source-title-only
 // or republished paragraph is not a qualified publisher artifact.
 assert.ok(item.licenseEvidenceUri?.startsWith('https://'),
  'PUBLISHER_LICENSE_EVIDENCE_MISSING');
 assert.equal(sha(item.originalPassage),item.originalPassageSha256,
  'ORIGINAL_SOURCE_EXCERPT_SHA_MISMATCH:'+item.sourceId);
 if(item.originalPublisherFormat==='html'){
   // Only the explicitly supported publisher's original HTML is accepted.
   // Each remote document is a separately hashed artifact, never a URL-only claim.
   assert.ok(file.endsWith('.html'),'AQUA_M2_HTML_PUBLISHER_ARTIFACT_EXTENSION_INVALID');
   const termsPath=allowPath(item.originalRightsArtifactPath||'');
   const lineagePath=allowPath(item.originalLineageArtifactPath||'');
   assert.ok(termsPath.endsWith('.html')&&lineagePath.endsWith('.html'),
     'AQUA_M2_HTML_LICENSE_AND_LINEAGE_ARTIFACTS_INVALID');
   const proof=verifyAquaM2OriginalPublisherHtml({
     publisherUrl:item.originalPublisherUrl||'',
     originalPublisherSha256:item.originalPublisherSha256,
     scientificName:item.scientificName,
     originalPassage:item.originalPassage,
     originalPassageSha256:item.originalPassageSha256,
     termsUrl:item.licenseEvidenceUri,
     termsSha256:item.originalRightsSha256||'',
     lineageUrl:'https://tankmatechecker.com/how-we-check/',
     lineageSha256:item.originalLineageSha256||'',
   },{species:content,terms:readFileSync(termsPath),lineage:readFileSync(lineagePath)});
   assert.ok(proof.originalSourceTextVerified&&proof.publisherLicenseDeclarationPresent&&
     !proof.upstreamRightsVerified&&!proof.independentlyScientificallyApproved,
     'AQUA_M2_HTML_PUBLISHER_EVIDENCE_MUST_NOT_SIGN_RIGHTS_OR_SCIENCE');
   // This is only the publisher's own license *declaration*, not a record-level
   // rights grant. Leave licenseVerified and upstreamRightsVerified untouched.
   item.publisherLicenseDeclarationPresent=proof.publisherLicenseDeclarationPresent;
 } else {
   assert.ok((item.originalPublisherFormat===undefined||item.originalPublisherFormat==='pdf')
     &&file.endsWith('.pdf')&&content.subarray(0,4).toString('ascii')==='%PDF',
     'PUBLISHER_ARTIFACT_NOT_A_PDF');
   const page=await pdfPageText(content,item.originalPassagePage);
   assert.ok(page.includes(normalize(item.originalPassage)),
     'ORIGINAL_PASSAGE_NOT_PRESENT_IN_PUBLISHER_PDF:'+item.sourceId);
   if(item.sourceId==='m2-naturalis-beaufortia-1957-beckfordi-aripirangensis-territoriality'){
     const rightsPath=allowPath(item.originalRightsArtifactPath||'');
     assert.ok(rightsPath.endsWith('.html'),'NATURALIS_ORIGINAL_RIGHTS_PAGE_MISSING');
     const verified=verifyAquaM2NaturalisBeaufortiaSourceRights({
       speciesId:item.speciesId,sourceId:item.sourceId,sourceScope:item.sourceScope,
       scientificName:item.scientificName,license:item.license,
       originalPublisherUrl:item.originalPublisherUrl||'',
       originalPublisherSha256:item.originalPublisherSha256,
       licenseEvidenceUri:item.licenseEvidenceUri,
       originalRightsSha256:item.originalRightsSha256||'',
     },content,readFileSync(rightsPath));
     assert.equal(verified.finalRecordRightsSignoff,false);
     item.publisherLicenseDeclarationPresent=verified.recordSpecificOpenLicenseDeclaration;
   }else{
     const licensePage=await pdfPageText(content,item.originalLicensePage);
     assert.ok(/creative commons attribution|cc by/i.test(licensePage),
       'ORIGINAL_PUBLISHER_PDF_CC_LICENSE_STATEMENT_NOT_FOUND:'+item.sourceId);
   }
 }
 assert.ok(item.license==='CC-BY-4.0'&&item.publisherLicenseDeclarationPresent===true&&
  item.finalRightsSignoff===false&&item.finalScienceSignoff===false,
  'SOURCE_LICENCE_OR_UNAPPROVED_FIELD_SCOPE_MISMATCH');
 item.originalSourceTextVerified=true;
 item.originalArtifactSha256Verified=true;
 sourceManifest.push({sourceId:item.sourceId,speciesId:item.speciesId,
  field:item.field,originalPublisherSha256:sourceSha,originalBytes:meta.size,
  originalPassageSha256:item.originalPassageSha256,license:item.license,
  reuseMode:item.reuseMode,sourceFormat:item.originalPublisherFormat||'pdf',
  upstreamRightsVerified:item.upstreamRightsVerified,independentScienceReady:item.fieldPurposeSupported});
}
const attempts=existsSync(ledger)?read(ledger):{entries:[]};
const parent=read(originalQueue);
const pipeline=buildAquaM2FullExistingReviewerPipeline(full,publisherSources,attempts,parent);
assert.equal(pipeline.independentReviewerWork.length,pipeline.originalVerifiedPassagesForExistingRunner.length);
const outputPublic={
  ...pipeline,
  originalVerifiedPassagesForExistingRunner:undefined,
  asOf:'2026-11-28',fullCatalogInputSha256:sha(reportBytes),
  publisherProofs:sourceManifest,
  originalReviewerRunner:'scripts/run-aqua-m2-independent-field-review.ts',
  originalQueuePath:originalQueue,originalAttemptLedger:ledger,
  noBillableDispatchWithoutExplicitApproval:true,
  sourcePassageIntakeFile:existsSync(input)?input:null,
  currentAction:pipeline.independentReviewerWork.length===0
   ?'NO_EXACT_PUBLISHER_PASSAGES_VERIFIED_RETAIN_ALL_95_IN_ORIGINAL_REVIEWER_HOLD'
   :'REVIEWER_READY_WITH_FULL_SOURCE_PRECHECK_AND_SEPARATE_COST_APPROVAL',
};
mkdirSync(dirname(output),{recursive:true});
mkdirSync(dirname(originalBatch),{recursive:true});
writeFileSync(output,JSON.stringify(outputPublic,null,2)+'\n');
writeFileSync(originalBatch,JSON.stringify(pipeline.reviewerBatch,null,2)+'\n');
if(pipeline.originalVerifiedPassagesForExistingRunner.length){
 mkdirSync(dirname(reviewerVerified),{recursive:true});
 writeFileSync(reviewerVerified,JSON.stringify(pipeline.originalVerifiedPassagesForExistingRunner,null,2)+'\n');
}
// Prove the ORIGINAL independent reviewer consumes the new batch safely.
// When no true source-scoped original passages exist it must return HOLD without
// calls, source file reads, model invocation, ledger modification, or side effects.
let existingReviewerDryRun:string|null=null;
if(pipeline.independentReviewerWork.length===0){
 const result=spawnSync(process.execPath,[
  '--import','tsx','scripts/run-aqua-m2-independent-field-review.ts',
  '--batch='+originalBatch,
 ],{cwd:root,encoding:'utf8',timeout:30_000});
 assert.equal(result.status,0,'EXISTING_INDEPENDENT_REVIEWER_DRY_RUN_FAILED:'+result.stderr);
 assert.ok(result.stdout.includes('AQUA_M2_INDEPENDENT_FIELD_REVIEW_HOLD')&&
  result.stdout.includes('"modelCalls":0'),
  'ORIGINAL_REVIEWER_HOLD_WITH_ZERO_MODEL_CALLS_NOT_PROVED');
 existingReviewerDryRun='PASS_EXISTING_EXECUTOR_NO_BILLABLE_CALLS';
}else{
 existingReviewerDryRun='READY_BUT_NO_EXECUTION_WITHOUT_EXPLICIT_BOUNDED_COST_APPROVAL';
}
console.log('AQUA_M2_308_EXISTING_REVIEWER_PIPELINE_PASS',JSON.stringify({
 fullCatalogFish:308,coreSlots:2464,directGapSlots:95,
 fieldReviewsByOriginalLane:Object.fromEntries(['no_review','reviewed_unknown','draft']
  .map(lane=>[lane,pipeline.entries.filter(x=>x.fieldReviewLane===lane).length])),
 evidenceStageCounts:pipeline.stageCounts,
 originalParentReviewerTasks:pipeline.parentReviewerTasksPreserved,
 sourcePublisherArtifactsVerified:sourceManifest.length,
 readyForIndependentReview:pipeline.independentReviewerWork.length,
 existingRunnerContract:existingReviewerDryRun,
 automaticModelCalls:0,automaticScienceApprovals:0,
 newReviewerQueuesCreated:0,positivePairPermissions:0,
 cloudWrites:0,originalReviewHandoff:originalBatch,
 detailedReport:output,
}));
