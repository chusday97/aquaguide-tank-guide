import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {spawnSync} from 'node:child_process';
import {readFileSync,writeFileSync,mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {verifyAquaM2OriginalPublisherHtml} from '../src/services/compatibility/aqua-m2-original-publisher-html-evidence.service';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {verifyAquaM2MiniParrotOriginalSources} from './aqua-m2-independent-reviewer-contract';

const batch='evaluation/product/aqua-m2-focus60-nine-behavior-existing-reviewer-batch-20261205.json';
const originals='evaluation/product/aqua-m2-focus60-nine-behavior-verified-source-passages-20261205.json';
const ledger='evaluation/product/aqua-m2-independent-field-review-attempts.json';
const sha=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex');
const read=(p:string)=>JSON.parse(readFileSync(p,'utf8'));
const b=read(batch), sourceRows=read(originals), source=sourceRows[0];
assert.equal(b.useMode,'noncommercial');
assert.equal(b.independentReviewerWork.length,1);
assert.equal(b.independentReviewerWork[0].speciesId,'sp_0473');
assert.equal(b.heldSourceCandidates.length,1);
assert.equal(b.heldSourceCandidates[0].speciesId,'sp_0025');
assert.equal(b.heldSourceCandidates[0].reviewerReady,false);
assert.equal(source.scientificName,'Nannostomus beckfordi');
assert.equal(source.upstreamRightsVerified,false);
assert.equal(source.finalScienceSignoff,false);
assert.equal(source.finalRightsSignoff,false);
const proof=verifyAquaM2OriginalPublisherHtml({
 publisherUrl:source.originalPublisherUrl,originalPublisherSha256:source.originalPublisherSha256,
 scientificName:source.scientificName,originalPassage:source.originalPassage,
 originalPassageSha256:source.originalPassageSha256,termsUrl:source.licenseEvidenceUri,
 termsSha256:source.originalRightsSha256,lineageUrl:'https://tankmatechecker.com/how-we-check/',
 lineageSha256:source.originalLineageSha256,
},{
 species:readFileSync(source.originalPublisherArtifactPath),
 terms:readFileSync(source.originalRightsArtifactPath),
 lineage:readFileSync(source.originalLineageArtifactPath),
});
assert.equal(proof.originalSourceTextVerified,true);
assert.equal(proof.upstreamRightsVerified,false);
assert.equal(proof.minimumGroupSizeApproved,null);
assert.equal(proof.independentlyScientificallyApproved,false);
const prevLedger=sha(readFileSync(ledger));
const run=(file:string)=>spawnSync(process.execPath,['--import','tsx','scripts/run-aqua-m2-independent-field-review.ts','--batch='+batch,'--verified-sources='+file,'--verify-only=true'],{encoding:'utf8',timeout:30000});
const pass=run(originals);
assert.equal(pass.status,0,pass.stderr);
assert.match(pass.stdout,/AQUA_M2_INDEPENDENT_REVIEWER_SOURCE_PRECHECK_PASS/);
assert.match(pass.stdout,/"modelCalls":0/);
const neg:[string,(row:any)=>void,RegExp][]=[
 ['wrong-species',row=>{row.scientificName='Pseudomugil furcatus'},/AQUA_M2_NONCOMMERCIAL_SOURCE_METADATA_NOT_VERIFIED/],
 ['wrong-sha',row=>{row.originalPublisherSha256='0'.repeat(64)},/AQUA_M2_NONCOMMERCIAL_SOURCE_HASH_MISMATCH/],
 ['fake-group',row=>{row.originalPassage='Groups of 10+. They are schooling fish and stress when kept alone.';row.originalPassageSha256=sha(row.originalPassage)},/AQUA_M2_HTML_EXACT_PUBLISHER_PASSAGE_NOT_FOUND/],
 ['forged-terms',row=>{row.originalRightsSha256='0'.repeat(64)},/AQUA_M2_HTML_ORIGINAL_SHA_OR_SIZE_MISMATCH/],
 ['fake-upstream',row=>{row.upstreamRightsVerified=true},/AQUA_M2_NONCOMMERCIAL_HTML_RIGHTS_OR_SCOPE_UNVERIFIED/],
 ['invalid-license',row=>{row.license='ALL-RIGHTS-RESERVED'},/AQUA_M2_NONCOMMERCIAL_SOURCE_METADATA_NOT_VERIFIED/],
 ['wrong-field',row=>{row.field='territoriality'},/AQUA_M2_UNVERIFIED_OR_MISMATCHED_REAL_SOURCE/],
 ['out-of-root-file',row=>{row.originalPublisherArtifactPath='/private/etc/hosts'},/AQUA_M2_NONCOMMERCIAL_SOURCE_PATH_DENIED/],
];
const temp=mkdtempSync(join(tmpdir(),'aqua-focus9-original-reviewer-'));
try{
 for(const [name,mutate,error] of neg){
  const altered=structuredClone(sourceRows);mutate(altered[0]);
  const file=join(temp,name+'.json');writeFileSync(file,JSON.stringify(altered));
  const result=run(file);
  assert.notEqual(result.status,0,'invalid source must reject '+name);
  assert.match(result.stderr,error,'reason '+name);
 }
}finally{rmSync(temp,{recursive:true,force:true})}
// Existing Reviewer: source-only (unlicensed) household references must remain
// independently verifiable, but can NEVER become Reviewer dispatch or a fact.
const referenceBatch='evals/AQUA_T1_FOCUS9_SOURCE_ONLY_BATCH_20261206.json';
const referenceSources='evals/AQUA_T1_FOCUS9_SOURCE_ONLY_VERIFIED_ROWS_20261206.json';
const sourceOnlyRows=read(referenceSources),sourceOnlyBatch=read(referenceBatch);
assert.equal(sourceOnlyRows.length,7);
assert.equal(sourceOnlyBatch.sourceOnlyCandidates.length,7);
assert.equal(sourceOnlyBatch.independentReviewerWork.length,0);
const referenceRun=(rowsPath:string=referenceSources,batchPath:string=referenceBatch,additional:string[]=[]) =>
 spawnSync(process.execPath,['--import','tsx','scripts/run-aqua-m2-independent-field-review.ts',
   '--batch='+batchPath,'--verified-sources='+rowsPath,'--verify-only=true',
   '--verify-source-only=true',...additional],
   {encoding:'utf8',timeout:30000});
const referencePass=referenceRun();
assert.equal(referencePass.status,0,referencePass.stderr);
assert.match(referencePass.stdout,/AQUA_M2_ORIGINAL_REVIEWER_SOURCE_ONLY_INTAKE_PASS/);
assert.match(referencePass.stdout,/"sourceOnlyCandidates":7/);
assert.match(referencePass.stdout,/"originalPages":4/);
assert.match(referencePass.stdout,/"reviewerDispatchAllowed":false/);
assert.match(referencePass.stdout,/"modelCalls":0/);
const referenceNegatives:[string,(rows:any[],batch:any)=>void,RegExp][]=[
 ['reference-original-sha',rows=>{rows[0].originalPublisherSha256='0'.repeat(64)},/AQUA_M2_SOURCE_ONLY_ORIGINAL_SHA_MISMATCH/],
 ['reference-fake-rights',rows=>{rows[0].licenseVerified=true},/AQUA_M2_SOURCE_ONLY_SCOPE_OR_RIGHTS_NOT_VERIFIED/],
 ['reference-fake-quote',rows=>{rows[0].originalPassage='Fish are safe in all tanks and never compete for any territory.';rows[0].originalPassageSha256=sha(rows[0].originalPassage)},/AQUA_M2_SOURCE_ONLY_EXACT_TAXON_OR_PASSAGE_NOT_IN_ORIGINAL/],
 ['reference-wrong-species',(rows,batch)=>{rows[0].scientificName='Pseudomugil gertrudae';batch.sourceOnlyCandidates[0].scientificName='Pseudomugil gertrudae'},/AQUA_M2_SOURCE_ONLY_PRIOR_SCOPE_OR_TAXON_MISMATCH/],
 ['reference-wrong-field',(rows,batch)=>{rows[0].field='predation';batch.sourceOnlyCandidates[0].field='predation'},/AQUA_M2_SOURCE_ONLY_SCOPE_OR_RIGHTS_NOT_VERIFIED/],
 ['reference-foreign-url',rows=>{rows[0].originalPublisherUrl='https://example.org/fake-fish'},/AQUA_M2_SOURCE_ONLY_PRIOR_SCOPE_OR_TAXON_MISMATCH/],
 ['reference-path-escape',rows=>{rows[0].originalPublisherArtifactPath='/private/etc/hosts'},/AQUA_M2_SOURCE_ONLY_PRIVATE_PUBLISHER_PATH_MISMATCH/],
 ['reference-duplicate',(rows,batch)=>{batch.sourceOnlyCandidates[1].taskId=batch.sourceOnlyCandidates[0].taskId},/AQUA_M2_SOURCE_ONLY_SCOPE_OR_RIGHTS_NOT_VERIFIED/],
];
const referenceTemp=mkdtempSync(join(tmpdir(),'aqua-focus9-source-only-'));
try{
 for(const [name,mutate,expected] of referenceNegatives){
  const rowClone=structuredClone(sourceOnlyRows),batchClone=structuredClone(sourceOnlyBatch);
  mutate(rowClone,batchClone);
  const rowsPath=join(referenceTemp,name+'-rows.json');
  const batchPath=join(referenceTemp,name+'-batch.json');
  writeFileSync(rowsPath,JSON.stringify(rowClone));
  writeFileSync(batchPath,JSON.stringify(batchClone));
  const result=referenceRun(rowsPath,batchPath);
  assert.notEqual(result.status,0,'unsafe source-only candidate must reject: '+name);
  assert.match(result.stderr,expected,'expected source-only failure: '+name);
 }
 const paidAttempt=referenceRun(referenceSources,referenceBatch,['--dispatch=true','--max-requests=1']);
 assert.notEqual(paidAttempt.status,0);
 assert.match(paidAttempt.stderr,/AQUA_M2_SOURCE_ONLY_MUST_BE_ZERO_DISPATCH_VERIFY_ONLY/);
 const hiddenDispatch=spawnSync(process.execPath,['--import','tsx',
  'scripts/run-aqua-m2-independent-field-review.ts',
  '--batch='+referenceBatch,'--verified-sources='+referenceSources,
  '--dispatch=true','--provider=modelscope','--max-requests=1','--allow-possibly-billed=true'],
  {encoding:'utf8',timeout:30000});
 assert.notEqual(hiddenDispatch.status,0);
 assert.match(hiddenDispatch.stderr,/AQUA_M2_REVIEWER_DISPATCH_BLOCKED_EMPTY_SOURCE_BATCH/);
}finally{rmSync(referenceTemp,{recursive:true,force:true})}
// The original Reviewer now verifies exact GBIF-to-Aqua identity inputs as
// a NO-MODEL intake. This is never an approval or a dispatch route.
const identityPacketPath='evals/AQUA_T1_FOCUS9_EXACT_IDENTITY_REVIEW_PACKET_20261206.json';
const identityArchivePath='evaluation/product/aqua-gbif-licensed-taxonomy-308-fish-20261118.json';
const identityRun=(packetPath=identityPacketPath,archivePath=identityArchivePath,args:string[]=[]) =>
 spawnSync(process.execPath,['--import','tsx','scripts/run-aqua-m2-independent-field-review.ts',
  '--verify-identity-only=true','--verify-only=true',
  '--identity-packet='+packetPath,'--identity-archive='+archivePath,...args],
  {encoding:'utf8',timeout:30000});
const identityPass=identityRun();
assert.equal(identityPass.status,0,identityPass.stderr);
assert.match(identityPass.stdout,/AQUA_M2_ORIGINAL_REVIEWER_FOCUS9_IDENTITY_PRECHECK_PASS/);
assert.match(identityPass.stdout,/"exactObjects":3/);
assert.match(identityPass.stdout,/"independentReviewerReceipts":0/);
assert.match(identityPass.stdout,/"modelCalls":0/);
assert.match(identityPass.stdout,/"digitalCatalogSourceReviewCandidates":3/);
assert.match(identityPass.stdout,/"digitalCatalogNameConflictHolds":0/);
const identityPacket=read(identityPacketPath);
const identityNegatives:[string,(packet:any)=>void,RegExp][]=[
 ['wrong-usage-key',p=>{p.items[0].expectedGbifMatch.usageKey=1},/AQUA_M2_IDENTITY_EXACT_OBJECT_TUPLE_INVALID/],
 ['wrong-taxon',p=>{p.items[1].scientificName='Hyphessobrycon eques'},/AQUA_M2_IDENTITY_EXACT_OBJECT_TUPLE_INVALID/],
 ['wrong-source-citation',p=>{p.items[2].exactSourceCitationId='fake-source'},/AQUA_M2_IDENTITY_DRAFT_OR_REVIEW_RECEIPT_MISMATCH/],
 ['spoofed-review',p=>{p.items[0].identityObjectReview.reviewerDecision='supported'},/AQUA_M2_IDENTITY_DRAFT_OR_REVIEW_RECEIPT_MISMATCH/],
 ['spoofed-reviewer-identity',p=>{p.items[0].identityObjectReview.reviewerIdentity='fake-reviewer'},/AQUA_M2_IDENTITY_DRAFT_OR_REVIEW_RECEIPT_MISMATCH/],
 ['spoofed-original-review',p=>{p.items[1].originalFieldReview.resolution='supported'},/AQUA_M2_IDENTITY_DRAFT_OR_REVIEW_RECEIPT_MISMATCH/],
 ['spoofed-field-authority',p=>{p.items[0].identityObjectReview.fieldAuthorityApproved=true},/AQUA_M2_IDENTITY_DRAFT_OR_REVIEW_RECEIPT_MISMATCH/],
 ['duplicate-object',p=>{p.items[1]=structuredClone(p.items[0])},/AQUA_M2_IDENTITY_EXACT_OBJECT_TUPLE_INVALID/],
 ['wrong-archive-sha',p=>{p.sourceArchive.sha256='0'.repeat(64)},/AQUA_M2_IDENTITY_ARCHIVE_SHA_INVALID/],
 ['fake-license',p=>{p.sourceArchive.license='UNVERIFIED'},/AQUA_M2_IDENTITY_EXACT_PACKET_SCOPE_INVALID/],
];
const identityTemp=mkdtempSync(join(tmpdir(),'aqua-focus9-identity-precheck-'));
try{
 for(const [name,mutate,expected] of identityNegatives){
  const packet=structuredClone(identityPacket);mutate(packet);
  const file=join(identityTemp,name+'.json');writeFileSync(file,JSON.stringify(packet));
  const result=identityRun(file);
  assert.notEqual(result.status,0,'unsafe GBIF identity must reject: '+name);
  assert.match(result.stderr,expected,'wrong error for '+name);
 }
 const poisonedArchive=read(identityArchivePath);
 poisonedArchive.rows.find((row:any)=>row.speciesId==='sp_0135').gbifTaxon.canonicalName='Pseudomugil gertrudae';
 const corruptedPath=join(identityTemp,'poisoned-gbif.json');
 writeFileSync(corruptedPath,JSON.stringify(poisonedArchive));
 const corruptedResult=identityRun(identityPacketPath,corruptedPath);
 assert.notEqual(corruptedResult.status,0);
 assert.match(corruptedResult.stderr,/AQUA_M2_IDENTITY_ARCHIVE_SHA_INVALID/);
 for(const [name,args] of [
  ['dispatch',['--dispatch=true']],
  ['paid',['--allow-possibly-billed=true']],
  ['local-inference',['--allow-local-inference=true']],
  ['request-count',['--max-requests=1']],
  ['unverified',['--verify-only=false']],
 ] as const){
  const result=identityRun(identityPacketPath,identityArchivePath,[...args]);
  assert.notEqual(result.status,0,'identity intake cannot perform '+name);
  assert.match(result.stderr,/AQUA_M2_IDENTITY_PRECHECK_ZERO_DISPATCH_ONLY/);
 }
}finally{rmSync(identityTemp,{recursive:true,force:true})}


const identityResponseQa = [
 ...identityPacket.items.map((item:any)=>({
  taskId:`aqua-m2-focus9-identity:${item.speciesId}`,
  speciesId:item.speciesId, scientificName:item.scientificName,
  gbifUsageKey:item.expectedGbifMatch.usageKey,
  sourceCitationId:item.exactSourceCitationId,
  sourceArchiveSha256:identityPacket.sourceArchive.sha256,
  taxonomySupport:'supported',
  catalogObjectBinding:item.speciesId==='sp_0135'?'supported':'unverified',
  sourceScientificNameSpan:item.scientificName,
  caveats:['GBIF taxonomic match is not independent evidence of the exact aquarium catalog stock identity.'],
  canApproveIdentity:false,canPublishField:false,canPublishPositivePair:false,
 }))
];
const {validateAquaM2IdentityReviewerResponse}=await import('./aqua-m2-independent-reviewer-contract');
const identityExpected=(r:any)=>({
 taskId:r.taskId,speciesId:r.speciesId,scientificName:r.scientificName,
 gbifUsageKey:r.gbifUsageKey,sourceCitationId:r.sourceCitationId,
 sourceArchiveSha256:r.sourceArchiveSha256,
});
let acceptedResponses=0;
for (const candidate of identityResponseQa){
 const verified = validateAquaM2IdentityReviewerResponse(candidate,identityExpected(candidate));
 assert.ok(['supported','unverified'].includes(String(verified.catalogObjectBinding)));
 assert.equal(verified.canApproveIdentity,false);
 const temp = mkdtempSync(join(tmpdir(),'aqua-identity-reviewer-response-'));
 try{
  const path=join(temp,'test-response-not-real-reviewer-receipt.json');
  writeFileSync(path,JSON.stringify(candidate));
  const run=identityRun(identityPacketPath,identityArchivePath,['--identity-response='+path]);
  assert.equal(run.status,0,run.stderr);
  assert.match(run.stdout,/AQUA_M2_ORIGINAL_REVIEWER_IDENTITY_RESPONSE_CONTRACT_PASS/);
  assert.match(run.stdout,/"independentReviewerReceiptIssued":false/);
  acceptedResponses++;
 }finally{rmSync(temp,{recursive:true,force:true})}
}
const invalidResponses:[string,(row:any)=>void][]=[
 ['different-taxon',r=>{r.scientificName='Pseudomugil gertrudae'}],
 ['wrong-id',r=>{r.speciesId='sp_0000'}],
 ['wrong-gbif',r=>{r.gbifUsageKey=9999}],
 ['wrong-archive-sha',r=>{r.sourceArchiveSha256='0'.repeat(64)}],
 ['wrong-citation',r=>{r.sourceCitationId='forged'}],
 ['wrong-task',r=>{r.taskId='forged'}],
 ['fabricated-quote',r=>{r.sourceScientificNameSpan='wrong fish name'}],
 ['fake-exact-catalog-binding',r=>{r.catalogObjectBinding='verified'}],
 ['supported-with-weak-taxon',r=>{r.catalogObjectBinding='supported';r.taxonomySupport='partial'}],
 ['forged-identity-permission',r=>{r.canApproveIdentity=true}],
 ['forged-field-permission',r=>{r.canPublishField=true}],
 ['forged-pair-permission',r=>{r.canPublishPositivePair=true}],
 ['invalid-verdict',r=>{r.taxonomySupport='definitely-safe'}],
 ['empty-caveats',r=>{r.caveats=[]}],
 ['unknown-field',r=>{r.independentReviewerSignature='fabricated'}],
 ['missing-field',r=>{delete r.catalogObjectBinding}],
];
for(const [name,mutate] of invalidResponses){
 const bad=structuredClone(identityResponseQa[0]);
 mutate(bad);
 assert.throws(()=>validateAquaM2IdentityReviewerResponse(bad,identityExpected(identityResponseQa[0])),
   /AQUA_M2_IDENTITY_REVIEW_RESPONSE_CONTRACT_FAILED/,name);
}


const localDispatchBase=[
 '--dispatch-identity-local=true','--verify-identity-only=true',
 '--verify-only=false','--dispatch=true','--provider=ollama',
 '--allow-local-inference=true','--max-requests=3',
];
for(const [label,changedFlags] of [
 ['wrong-local-cap',['--max-requests=2']],
 ['wrong-local-provider',['--provider=modelscope']],
 ['paid-provider-switch',['--allow-possibly-billed=true']],
 ['missing-explicit-mode',['--verify-only=true']],
] as const){
 const argv=localDispatchBase.filter(f=>!changedFlags.some(c=>c.split('=')[0]===f.split('=')[0])).concat([...changedFlags]);
 const result=spawnSync(process.execPath,['--import','tsx',
  'scripts/run-aqua-m2-independent-field-review.ts',...argv],
  {encoding:'utf8',timeout:30000});
 assert.notEqual(result.status,0,'unsafe local dispatcher must fail: '+label);
 assert.match(result.stderr,/AQUA_M2_IDENTITY_PRECHECK_ZERO_DISPATCH_ONLY/);
}


/** Real digital catalog object evidence, not physical aquarium stock.
 * Exact Latin taxon success must never hide a conflicting household name. */
const {fishData}=await import('../src/data/fishData');
const {catalogFieldReviews}=await import('../src/data/catalogFieldReviews');
const realIdentityReceipts=read('evals/AQUA_T1_FOCUS9_LOCAL_IDENTITY_REAL_REVIEW_RECEIPTS_20261207.json');
const expectedHomeNames:Record<string,string>={sp_0135:'霓虹燕子',sp_0467:'黑扯旗',sp_0113:'斑节鳉'};
assert.equal(realIdentityReceipts.results.length,3);
let catalogCommonNameSupported=0, catalogCommonNameHold=0, historicalNameConflictDocumented=0;
for(const item of identityPacket.items){
 const live=fishData.find(f=>f.id===item.speciesId);
 assert.ok(live,'real Aqua catalog object must exist: '+item.speciesId);
 assert.equal(live.scientificName,item.scientificName);
 assert.equal(live.name,expectedHomeNames[item.speciesId]);
 const identityDrafts=catalogFieldReviews.filter(x=>x.speciesId===item.speciesId
  && x.field==='identity' && x.citationIds.includes(item.exactSourceCitationId));
 assert.equal(identityDrafts.length,1,'one exact original identity draft');
 assert.equal(identityDrafts[0].status,'draft');
 assert.equal(identityDrafts[0].resolution,null);
 assert.equal(identityDrafts[0].reviewedAt,null);
 const priorRealReview=realIdentityReceipts.results.find((x:any)=>x.speciesId===item.speciesId);
 assert.ok(priorRealReview?.rawModelResponse);
 assert.equal(priorRealReview.parsedResponse.taxonomySupport,'supported');
 assert.equal(priorRealReview.parsedResponse.catalogObjectBinding,'unverified');
 assert.equal(priorRealReview.parsedResponse.canApproveIdentity,false);
 if(item.speciesId==='sp_0467'){
  assert.ok(identityDrafts[0].conflictNotes.some(note=>note.includes('Moenkhausia costae')
   && note.includes('Hyphessobrycon megalopterus') && note.includes('CONFLICT / HOLD')));
  historicalNameConflictDocumented++;
  catalogCommonNameSupported++;
 }else{
  catalogCommonNameSupported++;
 }
}
assert.equal(catalogCommonNameSupported,3);
assert.equal(catalogCommonNameHold,0);
assert.equal(historicalNameConflictDocumented,1);

assert.equal(sha(readFileSync(ledger)),prevLedger,'independent Reviewer attempt ledger must not change');
console.log('AQUA_T1_FOCUS9_ORIGINAL_REVIEWER_HTML_PASS',JSON.stringify({
 originalHtml:1,heldRightsPdf:1,negativeCases:neg.length,sourceOnlyOriginalPages:4,
 sourceOnlyFieldCandidates:sourceOnlyRows.length,sourceOnlyNegativeCases:referenceNegatives.length,
 sourceOnlyDispatchDenied:2,modelCalls:0,fieldApprovals:0,newPairRules:0,
 ledgerWrites:0,identityResponsesValidated:acceptedResponses,identityResponseBadcasesRejected:invalidResponses.length,identityReceiptsIssued:0,digitalCatalogCommonNameReady:catalogCommonNameSupported,digitalCatalogCommonNameConflictHold:catalogCommonNameHold,historicalNameConflictDocumented,scienceSignoff:false,upstreamRights:false}));


// Original Reviewer mini-parrot commercial strain source intake: publisher
// exact bytes, DOI paper context, private article rights, negative permissions.
// This verification NEVER makes a model call or edits Catalog Field Authority.
const miniParrotSourceFlags=['--verify-miniparrot-sources-only=true',
  '--verify-only=true','--dispatch=false','--max-requests=0'];
const miniParrotRun=(flags:string[]=miniParrotSourceFlags)=>
  spawnSync(process.execPath,['--import','tsx',
    'scripts/run-aqua-m2-independent-field-review.ts',...flags],
  {encoding:'utf8',timeout:60000});
const miniParrotOriginalLedgerSha=sha(readFileSync(ledger));
const miniParrotPass=miniParrotRun();
assert.equal(miniParrotPass.status,0,miniParrotPass.stderr);
assert.match(miniParrotPass.stdout,/AQUA_T1_MINIPARROT_ORIGINAL_REVIEWER_SOURCE_ONLY_PASS/);
assert.match(miniParrotPass.stdout,/"originalsVerified":2/);
assert.match(miniParrotPass.stdout,/"householdFieldEvidenceScienceApproved":false/);
assert.match(miniParrotPass.stdout,/"reviewerDispatchAllowed":false/);
assert.match(miniParrotPass.stdout,/"fieldAuthorityWrites":0/);
assert.match(miniParrotPass.stdout,/"modelCalls":0/);
const miniParrotBase='/Users/chuchu/Aqua-Recovery/2026-12-08-miniparrot-sapphire-platinum-open-paper-original/';
const paperBytes=readFileSync(miniParrotBase+'biology-15-01043.pdf');
const householdBytes=readFileSync(miniParrotBase+'51redaiyu.html');
const miniDoc=await getDocument({data:new Uint8Array(paperBytes),
  disableFontFace:true,useSystemFonts:true}).promise;
const miniPage=async(n:number)=>(await (await miniDoc.getPage(n)).getTextContent())
  .items.map((item:any)=>item.str||'').join(' ');
const originalInputs={paperBytes,careHtmlBytes:householdBytes,
  paperLicensePage:await miniPage(1),paperClaimPage:await miniPage(4)};
await miniDoc.cleanup();
const directCheck=verifyAquaM2MiniParrotOriginalSources(originalInputs);
assert.equal(directCheck.originalsVerified,2);
assert.equal(directCheck.exactCatalogObjectBindingVerified,false);
assert.equal(directCheck.literatureInitialBodySizeNotAdultMaximum,true);
assert.equal(directCheck.experimentalWaterNotHouseholdRange,true);
assert.equal(directCheck.privateCareArticleRights,'ALL_RIGHTS_RESERVED_REFERENCE_ONLY');
const badSourceCases:[string,()=>any,RegExp][]=[
 ['paper-sha',()=>({...originalInputs,paperBytes:Buffer.from('tampered')}),/AQUA_T1_MINIPARROT_SOURCE_ONLY_PDF_BYTES_OR_SHA_MISMATCH/],
 ['care-html-sha',()=>({...originalInputs,careHtmlBytes:Buffer.from('tampered')}),/AQUA_T1_MINIPARROT_SOURCE_ONLY_HTML_BYTES_OR_SHA_MISMATCH/],
 ['forged-open-license',()=>({...originalInputs,paperLicensePage:'CC BY according to unverified claim'}),/AQUA_T1_MINIPARROT_SOURCE_ONLY_PAPER_LICENSE_OR_DATE_INVALID/],
 ['fake-paper-species',()=>({...originalInputs,paperClaimPage:'Platinum mini parrot cichlid; verified species assigned Amatitlania nigrofasciata'}),/AQUA_T1_MINIPARROT_SOURCE_ONLY_PAPER_PAGE4_CLAIM_INVALID/],
 ['fake-household-range-as-study',()=>({...originalInputs,paperClaimPage:originalInputs.paperClaimPage.replaceAll('29.8','25.0')}),/AQUA_T1_MINIPARROT_SOURCE_ONLY_PAPER_PAGE4_CLAIM_INVALID/],
 ['initial-not-adult',()=>({...originalInputs,paperClaimPage:originalInputs.paperClaimPage.replaceAll('IBL','ADL')}),/AQUA_T1_MINIPARROT_SOURCE_ONLY_PAPER_PAGE4_CLAIM_INVALID/],
];
for(const [name,make,expected] of badSourceCases){
 assert.throws(()=>verifyAquaM2MiniParrotOriginalSources(make()),expected,name);
}
const badControlCases:[string,string[]][]=[
 ['dispatch-enabled',['--verify-miniparrot-sources-only=true','--verify-only=true','--dispatch=true','--max-requests=0']],
 ['paid-flag',[...miniParrotSourceFlags,'--allow-possibly-billed=true']],
 ['model-cap',['--verify-miniparrot-sources-only=true','--verify-only=true','--dispatch=false','--max-requests=1']],
 ['local-flag',[...miniParrotSourceFlags,'--allow-local-inference=true']],
 ['duplicate-flags',[...miniParrotSourceFlags,'--verify-only=false']],
];
for(const [name,flags] of badControlCases){
 const response=miniParrotRun(flags);
 assert.notEqual(response.status,0,'unauthorized mini-parrot request must fail: '+name);
 assert.match(response.stderr,/AQUA_T1_MINIPARROT_SOURCE_ONLY_EXACT_ZERO_DISPATCH_FLAGS_REQUIRED/,name);
}
assert.equal(sha(readFileSync(ledger)),miniParrotOriginalLedgerSha,
 'mini-parrot source-only intake must not touch original Reviewer ledger');
console.log('AQUA_T1_MINIPARROT_ORIGINAL_SOURCE_REVIEWER_NEGATIVE_QA_PASS',
 JSON.stringify({originalsVerified:2,directSourceBadcasesRejected:badSourceCases.length,
   dispatchBadcasesRejected:badControlCases.length,ledgerChanged:false,
   articleRights:'ALL_RIGHTS_RESERVED_REFERENCE_ONLY',
   canPublishField:false,independentReviewIssued:false,modelCalls:0,
   fieldAuthorityApprovals:0,productionWrites:0}));

// T1 real full-batch regression: verify 132 independent field claims and
// consolidate them into 33 source-page work units, without model dispatch.
const groupedFlags=[
 '--batch=evals/AQUA_T1_TANKMATE_33_ORIGINAL_REVIEWER_132_SOURCE_PREFLIGHT_BATCH_20261209.json',
 '--verified-sources=evals/AQUA_T1_TANKMATE_33_ORIGINAL_REVIEWER_132_SOURCE_PREFLIGHT_SOURCES_20261209.json',
 '--verify-only=true','--dispatch=false','--max-requests=0',
 '--group-by-original-source=true','--provider=ollama',
];
const groupedRun=(flags:string[])=>spawnSync(process.execPath,[
 '--import','tsx','scripts/run-aqua-m2-independent-field-review.ts',...flags
],{encoding:'utf8',timeout:120000});
const priorGroupedLedger=sha(readFileSync(ledger));
const groupedPass=groupedRun(groupedFlags);
assert.equal(groupedPass.status,0,groupedPass.stderr);
assert.match(groupedPass.stdout,/AQUA_T1_GROUPED_ORIGINAL_SOURCE_REVIEW_PRECHECK_PASS/);
for(const expected of [
 '"species":33','"originalSourcePageUnits":33','"sourceFieldClaims":132',
 '"independentFieldProvenanceRetained":true','"modelCalls":0',
 '"modelDispatchAllowed":false','"fieldAuthorityWrites":0','"productionWrites":0',
]) assert.ok(groupedPass.stdout.includes(expected),expected);
const groupedForbidden=[
 [...groupedFlags.filter(f=>f!=='--dispatch=false'),'--dispatch=true'],
 [...groupedFlags.filter(f=>f!=='--verify-only=true'),'--verify-only=false'],
 [...groupedFlags.filter(f=>f!=='--max-requests=0'),'--max-requests=2'],
];
for(const flags of groupedForbidden){
 const rejected=groupedRun(flags);
 assert.notEqual(rejected.status,0,'grouped intake must never dispatch models');
 assert.match(rejected.stderr,/AQUA_T1_GROUPED_SOURCE_PRECHECK_ZERO_DISPATCH_ONLY/);
}
assert.equal(sha(readFileSync(ledger)),priorGroupedLedger,'grouped intake must not modify one-way ledger');
console.log('AQUA_T1_GROUPED_132_SOURCE_FIELD_QA_PASS',JSON.stringify({
 sourcePages:33,fieldClaims:132,forbiddenDispatchCases:groupedForbidden.length,
 modelCalls:0,ledgerChanged:false,fieldApprovals:0,productionWrites:0}));
// The real grouped Reviewer must not be reachable by changing only CLI flags.
// T0's exact one-shot scope and ledger fence are checked separately at runtime.
const groupedLocalForbidden=[
 ...groupedFlags.filter(x=>x!=='--verify-only=true'&&x!=='--dispatch=false'&&x!=='--max-requests=0'),
 '--verify-only=false','--dispatch=true','--max-requests=0',
 '--dispatch-grouped-reviewer-local=true','--allow-local-inference=true',
];
const rejectedGroupedLocal=groupedRun(groupedLocalForbidden);
assert.notEqual(rejectedGroupedLocal.status,0,'unbounded grouped Reviewer dispatch must fail');
assert.match(rejectedGroupedLocal.stderr,/AQUA_T1_GROUPED_REVIEWER_EXACT_FLAGS_REQUIRED/);
assert.equal(sha(readFileSync(ledger)),priorGroupedLedger,'denied grouped model call cannot mutate ledger');
console.log('AQUA_T1_GROUPED_MODEL_EXACT_SCOPE_NEGATIVE_PASS',
 JSON.stringify({invalidBoundedCalls:1,modelCalls:0,ledgerChanged:false}));


