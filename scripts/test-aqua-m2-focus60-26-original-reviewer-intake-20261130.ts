import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {isAquaM2Focus60Fish} from '../src/data/aquaM2Focus60';
const path='evaluation/product/aqua-m2-focus60-26-original-reviewer-intake-20261130.json';
const data=JSON.parse(readFileSync(path,'utf8'));
const csv=readFileSync('evaluation/product/aqua-m2-focus60-26-original-reviewer-intake-20261130.csv','utf8');
const verify=(d:any)=>{
 assert.equal(d.kind,'AQUA_M2_FOCUS60_ORIGINAL_REVIEWER_EXACT_26_INTAKE_NOT_APPROVAL');
 assert.equal(d.notReviewerDispatch,true);
 assert.equal(d.stats.activeSpecies,60);
 assert.equal(d.stats.deferredSpecies,248);
 assert.equal(d.stats.activeDirectFields,26);
 assert.equal(d.stats.deferredDirectFields,69);
 assert.equal(d.stats.distinctSpeciesNeedingDirectFields,14);
 assert.deepEqual(d.stats.lanes,{no_review:14,reviewed_unknown:7,draft:5});
 assert.deepEqual(d.stats.fields,{ph:2,predation:7,social_behavior:8,territoriality:9});
 assert.equal(d.stats.existingSourceScopeReview,7);
 assert.equal(d.stats.unmatchedCurrentSourceClaims,19);
 assert.equal(d.stats.exactHomeAquariumSiteCandidates,2); assert.equal(d.stats.fieldsWithReferenceLinks,d.rows.filter((r:any)=>r.referenceLinkCandidates.length>0).length);
 assert.ok(d.rows.some((r:any)=>r.referenceLinkCandidates.length>0&&r.sourceDataIsNotApproved));
 assert.equal(d.stats.publisherByteAndIndependentScienceFullyApproved,0);
 assert.equal(d.stats.newApprovedFields,0);
 assert.equal(d.stats.newPositivePairRules,0);
 assert.equal(d.stats.modelRequests,0);
 assert.equal(d.stats.cloudWrites,0);
 assert.equal(d.rows.length,26);
 assert.equal(new Set(d.rows.map((r:any)=>r.fieldKey)).size,26);
 assert.equal(d.existingSourceFirst.length,7);
 assert.equal(d.sourceSearchBatch.length,19);
 assert.equal(d.rows.filter((r:any)=>r.exactHomeAquariumSiteCandidate).length,2);
 assert.equal(d.rows.filter((r:any)=>r.intakeLane==='EXISTING_SOURCE_SCOPE_REVIEW').length,7);
 assert.equal(d.rows.filter((r:any)=>r.intakeLane==='BULK_EXACT_SOURCE_MATCH_REQUIRED').length,19);
 assert.equal(d.rows.some((r:any)=>r.speciesId==='sp_0458'),false);
 for(const row of d.rows){
  assert.ok(isAquaM2Focus60Fish(row.speciesId),'nonfocus species in original reviewer queue');
  assert.equal(row.originalFieldAuthorityOnly,true);
  assert.equal(row.independentReviewerOriginalOnly,true);
  assert.equal(row.exactPublisherByteRecordAndScientificContextMustBeProven,true);
  assert.equal(row.sourceDataIsNotApproved,true);
  assert.equal(row.newFieldApproval,false);
  assert.equal(row.mayCreatePositivePairRule,false);
  assert.equal(row.mayStockFish,false);
  assert.equal(row.mayAutoDispatchModel,false);  assert.equal(row.referenceUsage,'INLINE_CITATION_AND_INDEPENDENT_FACT_CHECK_ONLY');
  assert.equal(row.referenceLinkDoesNotRequireWholeDatabaseReuseLicense,true);
  assert.equal(row.sourceTextOrTableReuseApproved,false);
  assert.equal(row.referenceDoesNotGrantFieldOrStockingAuthority,true);
  for(const link of row.referenceLinkCandidates){
   assert.match(link.url,/^https:\/\//u);
   assert.equal(link.usage,'READ_ONLY_REFERENCE_LINK');
   assert.equal(link.fieldClaimApproved,false);
  }
  for(const src of row.existingSourceClues)assert.equal(src.reviewedOrPublished,false);
 }
};
verify(data);
for(const [p,sha] of Object.entries(data.provenance.sourceHashes)){
 assert.equal(createHash('sha256').update(readFileSync(p)).digest('hex'),sha,'upstream source drift:'+p);
}
assert.equal(csv.split('\n').filter(Boolean).length,27);
for(const [key,mutate] of [
 ['FAKE_APPROVAL',(x:any)=>{x.rows[0].newFieldApproval=true;}],
 ['SMUGGLE_DEFERRED_SPECIES',(x:any)=>{x.rows[0].speciesId='sp_0458';}],
 ['INVENT_PAIRRULE',(x:any)=>{x.rows[0].mayCreatePositivePairRule=true;}],
 ['SILENT_MODEL_CALL',(x:any)=>{x.stats.modelRequests=1;}],
 ['DROP_FIELD',(x:any)=>{x.rows.pop();}],
 ['FORGE_SOURCE_APPROVAL',(x:any)=>{const src=x.rows.find((r:any)=>r.existingSourceClues.length>0);src.existingSourceClues[0].reviewedOrPublished=true;}], ['LINK_AS_COPYRIGHT_LICENSE',(x:any)=>{x.rows[0].sourceTextOrTableReuseApproved=true;}],
 ['LINK_AS_FIELD_APPROVAL',(x:any)=>{const r=x.rows.find((r:any)=>r.referenceLinkCandidates.length>0);r.referenceLinkCandidates[0].fieldClaimApproved=true;}],
 ] as Array<[string,(x:any)=>void]>){
 const mutant=structuredClone(data);mutate(mutant);
 assert.throws(()=>verify(mutant),undefined,key);
 console.log('FOCUS60_ORIGINAL_REVIEWER_INTAKE_NEGATIVE_REJECT',key);
}
console.log('AQUA_M2_FOCUS60_26_ORIGINAL_REVIEWER_BATCH_QA_PASS',JSON.stringify({
 active26:26,existingSourceClue7:7,unmatched19:19,exactAquariumSite2:2,
 readOnlyLinkedFields:data.stats.fieldsWithReferenceLinks,
 old308SourceUnchanged:true,negativeTests:8,scienceApproved:0,cloudWrites:0}));