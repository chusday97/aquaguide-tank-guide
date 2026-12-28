import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';
const sha=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex');
const path='evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json';
const source=JSON.parse(readFileSync(path,'utf8'));
const validate=(e:typeof source)=>{
 assert.equal(e.kind,'AQUA_M2_FOCUS60_CC_BY_EXACT_SOURCE_PREFLIGHT_ATTACHMENT_NOT_REVIEW');
 assert.equal(e.activeGapFields,26);
 assert.equal(e.sourceBearingGapFields,7);
 assert.equal(e.exactNewOriginalPublisherSnapshots,2);
 assert.equal(e.originalReadyReviewerTaskCountInFocus26,0);
 assert.equal(e.originalReadyReviewerTaskCountAcross95,1);
 assert.equal(e.approvedScientificFields,0);
 assert.equal(e.dispatchedReviewerCalls,0);
 assert.equal(e.cloudWrites,0);
 assert.equal(e.productionWrites,0);
 assert.deepEqual(e.sourceFiles.map((x:any)=>x.slug),[
  'terms','how-we-check','black-neon-tetra','pencilfish'
 ]);
 assert.equal(e.sourceRightsClaim.license,'CC BY 4.0');
 assert.equal(e.sourceRightsClaim.attributionRequired,true);
 assert.equal(e.sourceRightsClaim.independentDerivativeRightsSigned,false);
 assert.equal(e.sourceRightsClaim.siteLineageDisclosesFishBaseNCAndSeriouslyFishCopyright,true);
 assert.equal(sha(readFileSync(e.originalReviewerIntakePath)),e.originalReviewerIntakeSha256);
 assert.equal(sha(readFileSync(e.originalReviewerPipelinePath)),e.originalReviewerPipelineSha256);
 assert.deepEqual(e.candidates.map((x:any)=>x.fieldKey),
  ['sp_0470/social_behavior','sp_0473/social_behavior']);
 const original=JSON.parse(readFileSync(e.originalReviewerIntakePath,'utf8'));
 const pipeline=JSON.parse(readFileSync(e.originalReviewerPipelinePath,'utf8'));
 for(const x of e.candidates){
  const row=original.rows.find((r:any)=>r.fieldKey===x.fieldKey);
  assert.ok(row?.exactHomeAquariumSiteCandidate);
  assert.equal(row.speciesId,x.speciesId);
  assert.equal(row.scientificName,x.scientificName);
  assert.equal(row.field,'social_behavior');
  assert.equal(row.exactHomeAquariumSiteCandidate.sourcePage,x.exactOriginalPage);
  const originalSlot=pipeline.entries.find((s:any)=>s.fieldKey===x.fieldKey);
  assert.ok(originalSlot);
  assert.equal(x.existingOriginalReviewerLane,originalSlot.lane);
  assert.notEqual(x.existingOriginalReviewerLane,'READY_FOR_EXISTING_REVIEWER');
  assert.deepEqual(x.existingOriginalReviewerSourceIds,originalSlot.sources.map((s:any)=>s.sourceId));
  const actualRegistered=getCatalogReviewSourceCandidates(x.speciesId).find(src=>src.id===x.canonicalRegisteredSourceId);
  assert.ok(actualRegistered,'EXACT_SOURCE_NOT_REGISTERED_IN_ORIGINAL_CATALOG');
  assert.equal(actualRegistered.url,x.exactOriginalPage);
  assert.equal(actualRegistered.reviewStatus,'draft');
  assert.equal(x.canonicalRegisteredSourceStatus,'draft');
  assert.equal(x.originalReviewerCitesCanonicalSource,
    originalSlot.sources.some((s:any)=>s.sourceId===x.canonicalRegisteredSourceId));
  assert.equal(x.requiresOriginalRegistryLinkage,!x.originalReviewerCitesCanonicalSource);
  assert.equal(x.separateUsageScopeRequired,!x.originalReviewerCitesCanonicalSource);
  assert.equal(x.publisherHtmlNotAcceptedAsNumberedPdf,true);
  assert.match(x.originalPublisherClaimSha256,/^[a-f0-9]{64}$/);
  assert.ok(x.originalPublisherClaimLength>=35);
  if(x.speciesId==='sp_0470')assert.equal(x.originalReviewerCitesCanonicalSource,false);
  if(x.speciesId==='sp_0473')assert.equal(x.originalReviewerCitesCanonicalSource,true);
  assert.equal(x.publisherClaimedLicense,'CC BY 4.0');
  assert.equal(x.explicitMinimumGroupSizeApproved,null);
  assert.equal(x.scientificHusbandryMinimumApproved,false);
  assert.equal(x.positivePairCompatibilityApproved,false);
  assert.equal(x.recordLevelRightsReviewerSigned,false);
  assert.equal(x.independentScientificReviewerSigned,false);
  assert.equal(x.upstreamReproductionIndependentlyVerified,false);
  assert.equal(x.mayEnterOriginalReviewerPaidDispatch,false);
  assert.equal(x.newFieldApproval,false);
  assert.equal(x.riskDowngrade,false);
  assert.equal(x.userStockingPermission,false);
  assert.ok(x.unmetGates.length>=3);
  assert.match(x.publisherPageSha256,/^[a-f0-9]{64}$/);
 }
};
validate(source);
for(const [name,mutate] of [
 ['FORGE_SCIENCE_APPROVAL',(x:any)=>x.candidates[0].newFieldApproval=true],
 ['FORGE_SOURCE_MAPPING',(x:any)=>x.candidates[0].canonicalRegisteredSourceId='m2-zenodo-17141691-h-herbertaxelrodi-shoaling'],
 ['MERGE_RESEARCH_AND_HUSBANDRY',(x:any)=>x.candidates[0].originalReviewerCitesCanonicalSource=true],
 ['FORGE_REVIEWER_READY_STAGE',(x:any)=>x.candidates[0].existingOriginalReviewerLane='READY_FOR_EXISTING_REVIEWER'],
 ['ASSUME_MINIMUM_GROUP_6',(x:any)=>x.candidates[0].explicitMinimumGroupSizeApproved=6],
 ['BYPASS_RECORD_RIGHTS',(x:any)=>x.candidates[0].recordLevelRightsReviewerSigned=true],
 ['DISPATCH_PAID_REVIEW',(x:any)=>x.candidates[0].mayEnterOriginalReviewerPaidDispatch=true],
 ['SUPPRESS_UPSTREAM_RIGHTS',(x:any)=>x.sourceRightsClaim.independentDerivativeRightsSigned=true],
 ['FAKE_REVIEWER_READY',(x:any)=>x.originalReadyReviewerTaskCountInFocus26=2],
 ['FAKE_POSITIVE_PAIR',(x:any)=>x.candidates[0].positivePairCompatibilityApproved=true],
 ['FAKE_CLOUD_WRITE',(x:any)=>x.cloudWrites=1],
 ['SPOOF_ORIGINAL_REVIEWER_HASH',(x:any)=>x.originalReviewerPipelineSha256='0'.repeat(64)],
 ['INJECT_NONPRIORITY_SPECIES',(x:any)=>x.candidates[1].speciesId='sp_0458'],
] as Array<[string,(x:any)=>void]>){
 const mutant=structuredClone(source);
 mutate(mutant);
 assert.throws(()=>validate(mutant),undefined,name);
 console.log('AQUA_M2_CCBY_SOURCE_PREFLIGHT_NEGATIVE_REJECT',name);
}
console.log('AQUA_M2_FOCUS60_TWO_CCBY_PUBLISHER_SNAPSHOT_SOURCE_SCOPE_PASS',
 JSON.stringify({sourcePages:source.sourceFiles.length,exactCandidates:source.candidates.length,originalReviewerReadyInFocus:0,newApprovals:0,negativeTests:13}));
