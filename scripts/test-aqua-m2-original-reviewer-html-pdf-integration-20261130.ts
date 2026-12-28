/**
 * Regression of the ORIGINAL M2 308/95 publisher-proof + independent Reviewer.
 *
 * Temporary publisher HTML artifacts are created under the canonical project
 * only for QA, and removed in finally. No full-page HTML enters the durable
 * repo, source registry or Git. No paid calls, ledger writes or approvals.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFileSync,existsSync,mkdirSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
const hash=(bytes:Buffer|string)=>createHash('sha256').update(bytes).digest('hex');
const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const root=process.cwd();
const preflight=read('evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json');
const existing=read('evaluation/product/aqua-m2-commercial-verified-original-passages.json');
const oldLedger='evaluation/product/aqua-m2-independent-field-review-attempts.json';
const ledgerBefore=existsSync(oldLedger)?hash(readFileSync(oldLedger)):'MISSING';
const dir=mkdtempSync(join(root,'evaluation/product/.aqua-m2-html-reviewer-qa-'));
const files:Record<string,string>={};
const snapshotSource=(slug:string)=>preflight.sourceFiles.find((s:any)=>s.slug===slug);
const run=(entry:string,args:string[])=>spawnSync(process.execPath,['--import','tsx',entry,...args],
  {cwd:root,encoding:'utf8',timeout:95000,maxBuffer:4_000_000});
let tests=0;
try{
  for(const [slug,source] of [
    ['terms','/tmp/aqua-m2-tmc-terms.html'],
    ['how-we-check','/tmp/aqua-m2-tmc-how-we-check.html'],
    ['black-neon-tetra','/tmp/aqua-m2-tmc-fish-black-neon-tetra.html'],
    ['pencilfish','/tmp/aqua-m2-tmc-fish-pencilfish.html'],
  ]){
    const stored=snapshotSource(slug);
    assert.ok(stored,'ORIGINAL_PUBLISHER_SOURCE_SNAPSHOT_NOT_FOUND');
    const bytes=readFileSync(source);
    assert.equal(hash(bytes),stored.sha256,'ORIGINAL_HTML_PUBLICATION_BYTES_DRIFT_'+slug);
    const dest=join(dir,slug+'.html');
    copyFileSync(source,dest);
    files[slug]=dest;
  }
  const originalClaim='Groups of 6+. They are schooling fish and stress when kept alone.';
  const held=preflight.candidates.map((row:any)=>({
    speciesId:row.speciesId,scientificName:row.scientificName,
    field:'social_behavior',sourceId:row.canonicalRegisteredSourceId,
    publisher:'TankmateChecker',
    license:'CC-BY-4.0',licenseEvidenceUri:'https://tankmatechecker.com/terms/',
    reuseMode:'commercial',
    identityVerified:true,licenseVerified:false,upstreamRightsVerified:false,
    fieldPurposeSupported:false,reviewerFromDifferentProvider:false,
    originalPublisherFormat:'html' as const,
    originalPublisherUrl:row.exactOriginalPage,
    originalPublisherArtifactPath:files[row.speciesId==='sp_0470'?'black-neon-tetra':'pencilfish'],
    originalPublisherSha256:row.publisherPageSha256,
    originalRightsArtifactPath:files.terms,
    originalRightsSha256:snapshotSource('terms').sha256,
    originalLineageArtifactPath:files['how-we-check'],
    originalLineageSha256:snapshotSource('how-we-check').sha256,
    originalArtifactSha256Verified:false,
    originalPassage:originalClaim,originalPassageSha256:row.originalPublisherClaimSha256,
    originalPassagePage:0,originalLicensePage:0,
    originalSourceTextVerified:false,publisherLicenseDeclarationPresent:false,
    finalRightsSignoff:false,finalScienceSignoff:false,
    sourceScope:'household_husbandry' as const,
  }));
  assert.deepEqual(held.map(x=>x.sourceId),preflight.candidates.map((x:any)=>x.canonicalRegisteredSourceId));
  const write=(name:string,value:any)=>{
    const path=join(dir,name+'.json');
    writeFileSync(path,JSON.stringify(value,null,2)+'\n');
    return path;
  };
  const verifiedPath=write('publisher-originals-qa',[...existing,...held]);
  const output=join(dir,'original-pipeline.json');
  const batch=join(dir,'original-batch.json');
  const verifiedSources=join(dir,'original-reviewed-sources.json');
  const actual=run('scripts/run-aqua-m2-full-reviewer-pipeline-20261128.ts',[
    '--verified-originals='+verifiedPath,
    '--output='+output,
    '--reviewer-batch='+batch,
    '--reviewer-verified-sources='+verifiedSources,
  ]);
  assert.equal(actual.status,0,actual.stderr);
  assert.match(actual.stdout,/AQUA_M2_308_EXISTING_REVIEWER_PIPELINE_PASS/);
  const routed=read(output);
  assert.equal(routed.independentReviewerWork.length,1,'original PDF task must remain the only ready Review task');
  assert.equal(routed.independentReviewerWork[0].speciesId,'sp_0458');
  assert.equal(routed.publisherProofs.filter((e:any)=>e.sourceFormat==='html').length,2);
  const pencil=routed.entries.find((e:any)=>e.fieldKey==='sp_0473/social_behavior');
  assert.ok(pencil);
  const pencilSource=pencil.sources.find((s:any)=>s.sourceId===held[1].sourceId);
  assert.ok(pencilSource,'publisher passage must attach to original sourceId');
  assert.equal(pencilSource.status,'COMMERCIAL_RIGHTS_HOLD');
  assert.ok(pencilSource.reasons.includes('COMMERCIAL_SOURCE_RECORD_RIGHTS_UNVERIFIED'));
  assert.ok(pencilSource.reasons.includes('EXACT_SCIENTIFIC_FIELD_PURPOSE_UNVERIFIED'));
  assert.ok(!pencilSource.reasons.includes('ORIGINAL_PUBLISHER_BYTES_AND_PASSAGE_UNVERIFIED'),
    'valid verified HTML should no longer be rejected as PDF-only proof');
  const blackNeon=routed.entries.find((e:any)=>e.fieldKey==='sp_0470/social_behavior');
  assert.ok(blackNeon);
  assert.equal(blackNeon.eligibleSourceCount,0,
    'separate household care candidate must not silently replace Zenodo research citation');
  console.log('AQUA_M2_ORIGINAL_PUBLISHER_WRAPPER_HTML_AND_PDF_INTEGRATED_PASS',
    JSON.stringify({publisherOriginalsVerified:4,htmlSources:2,
      originalReadySource:'sp_0458',pencilOriginalLane:pencilSource.status,
      pencilSourceEvidenceComplete:true,blackNeonIndependentResearchPreserved:true,
      modelCalls:0,newScientificApprovals:0}));
  tests++;

  // Artificial verification-only input proves original final Reviewer can re-hash
  // the PDF-or-HTML bytes. This is NOT a rights or science signoff, and never
  // enters the original source registry or paid dispatch.
  const simulatedSource={
    ...held[1],
    licenseVerified:true,upstreamRightsVerified:true,
    fieldPurposeSupported:true,reviewerFromDifferentProvider:true,
    originalArtifactSha256Verified:true,originalSourceTextVerified:true,
    publisherLicenseDeclarationPresent:true
  };
  const task={taskId:'qa-html-publisher-proof-only',
    speciesId:simulatedSource.speciesId,scientificName:simulatedSource.scientificName,
    field:simulatedSource.field,sourceId:simulatedSource.sourceId};
  const syntheticBatch=write('synthetic-precheck-batch',{
    useMode:'commercial',writesRuntime:false,writesCatalogAuthority:false,
    newlyApprovedFields:0,independentReviewerWork:[task]
  });
  const verify=(source:any)=>run('scripts/run-aqua-m2-independent-field-review.ts',[
    '--batch='+syntheticBatch,
    '--verified-sources='+write('synthetic-precheck-evidence', [{...source,taskId:task.taskId}]),
    '--verify-only=true',
  ]);
  const good=verify(simulatedSource);
  assert.equal(good.status,0,good.stderr);
  assert.match(good.stdout,/AQUA_M2_INDEPENDENT_REVIEWER_SOURCE_PRECHECK_PASS/);
  assert.match(good.stdout,/"modelCalls":0/);
  console.log('AQUA_M2_ORIGINAL_PAID_RUNNER_HTML_VERIFY_ONLY_NO_MODEL_PASS');
  tests++;

  const rejections:Array<[string,any,RegExp]>=[
    ['UNSIGNED_UPSTREAM_RIGHTS',{...simulatedSource,upstreamRightsVerified:false},
      /AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
    ['WRONG_SPECIES',{...simulatedSource,scientificName:'Different taxon'},
      /AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
    ['BAD_LICENSE_SHA',{...simulatedSource,originalRightsSha256:'0'.repeat(64)},
      /AQUA_M2_HTML_ORIGINAL_SHA_OR_SIZE_MISMATCH/],
    ['WRONG_PUBLISHER_PAGE',{...simulatedSource,originalPublisherUrl:'https://tankmatechecker.com/fish/other/'},
      /AQUA_M2_HTML_PUBLISHER_TAXON_OR_PAGE_MISMATCH/],
    ['FORGED_CLAIM',{...simulatedSource,
      originalPassage:'An invented 12-fish minimum that no publisher actually wrote for this species.',
      originalPassageSha256:hash('An invented 12-fish minimum that no publisher actually wrote for this species.')},
      /AQUA_M2_HTML_EXACT_PUBLISHER_PASSAGE_NOT_FOUND/],
    ['SOURCE_ESCAPE',{...simulatedSource,originalPublisherArtifactPath:'/private/etc/hosts'},
      /AQUA_M2_REVIEWER_ORIGINAL_SOURCE_PATH_DENIED/],
  ];
  for(const [name,source,error] of rejections){
    const rejected=verify(source);
    assert.notEqual(rejected.status,0,name+' should never succeed');
    assert.match(rejected.stderr,error,name+' must fail for the correct reason');
    tests++;
  }
  const ledgerAfter=existsSync(oldLedger)?hash(readFileSync(oldLedger)):'MISSING';
  assert.equal(ledgerAfter,ledgerBefore);
  console.log('AQUA_M2_HTML_AND_PDF_SINGLE_ORIGINAL_REVIEWER_SAFE_GATES_PASS',
    JSON.stringify({isolatedTestCases:tests,htmlOriginals:2,
      existingPdfPreserved:true,recordRightsSigned:false,
      original26NewReviewerReady:0,
      modelCalls:0,ledgerWrites:0,newApprovedFields:0,
      tempHtmlDeletedAfterTest:true}));
} finally {
  rmSync(dir,{recursive:true,force:true});
}
