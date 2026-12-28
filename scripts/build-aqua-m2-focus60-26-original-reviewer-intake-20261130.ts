/**
 * Aqua M2 active 60 fish / 26 slots — evidence-intake projection only.
 * Reuses the original full 308/95 reviewer and existing source inventories.
 * NOT an independent Reviewer, a rights signer, a field approval, or a PairRule.
 * NO network/model calls or database mutation.
 */
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {isAquaM2Focus60Fish} from '../src/data/aquaM2Focus60';

const focusPath='evaluation/product/aqua-m2-focus60-review-scope-20261129.json';
const original95Path='evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.json';
const licensedPath='evaluation/product/aqua-m2-95-licensed-source-match-batch-20261129.json';
const originalReviewerPath='evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json';
const outJson='evaluation/product/aqua-m2-focus60-26-original-reviewer-intake-20261130.json';
const outCsv='evaluation/product/aqua-m2-focus60-26-original-reviewer-intake-20261130.csv';
const raw=[focusPath,original95Path,licensedPath,originalReviewerPath].map(p=>readFileSync(p));
const [focus,original95,licensed,pipeline]=raw.map(x=>JSON.parse(x.toString('utf8')));
assert.equal(focus.scope.activeM2Species,60);
assert.equal(focus.priorityDirectFieldReviewScope.length,26);
assert.equal(original95.rows.length,95);
assert.equal(licensed.rows.length,95);
assert.equal(pipeline.entries.length,95);
const byKey=(rows:any[])=>new Map(rows.map(x=>[x.fieldKey,x]));
const originalRows=byKey(original95.rows);
const licensedRows=byKey(licensed.rows);
const originalEntries=byKey(pipeline.entries);
const licensedExact=new Map(licensed.candidates.map((c:any)=>[c.speciesId+'/'+c.field,c]));
const queue=focus.priorityDirectFieldReviewScope.map((item:any)=>{
 const a=originalRows.get(item.fieldKey),b=licensedRows.get(item.fieldKey),c=originalEntries.get(item.fieldKey);
 assert.ok(a&&b&&c,'EXACT_ORIGINAL_REVIEWER_FIELD_NOT_FOUND:'+item.fieldKey);
 assert.equal(a.speciesId,item.speciesId);
 assert.equal(b.speciesId,item.speciesId);
 assert.equal(c.speciesId,item.speciesId);
 assert.equal(a.existingReviewLane,item.existingReviewLane);
 assert.equal(a.sourceCandidateCount,a.sourceCandidates.length);
 assert.equal(item.sourceClues,a.sourceCandidateCount);
 assert.ok(isAquaM2Focus60Fish(item.speciesId));
 assert.ok(!['approved','reviewed_supported'].includes(a.existingReviewLane));
 const sourceRows=a.sourceCandidates.map((x:any)=>({
  sourceId:x.sourceId,
  sourceName:x.sourceName,
  originalPage:x.exactSpeciesPage,
  underlyingOriginal:x.sourceUnderlyingOriginal??null,
  claimedLicense:x.license,
  licenseEvidenceUrl:x.licenseEvidenceUrl??null,
  sourceContext:x.applicability,
  observedValue:x.originalValue??null,
  reuseStage:x.route,
  reviewedOrPublished:false
 }));
 const matched=licensedExact.get(item.fieldKey) as any|undefined;
 // Reading a publicly accessible reference and citing its URL is separate
 // from copyright permission to republish source prose, images or tables.
 // Access/site terms and scientific relevance still require checking.
 const referenceLinkCandidates=[
  ...sourceRows.map(x=>({sourceId:x.sourceId,url:x.originalPage})),
  ...(matched?[{sourceId:matched.sourceId,url:matched.sourcePage}]:[]),
 ].filter(x=>typeof x.url==='string'&&/^https:\/\/[^\s]+$/u.test(x.url))
  .filter((x,i,arr)=>arr.findIndex(y=>y.url===x.url)===i)
  .map(x=>({...x,usage:'READ_ONLY_REFERENCE_LINK',fieldClaimApproved:false}));
 const hasAnyPriorSource=(a.originalSourceCount>0||sourceRows.length>0||c.sourceCount>0);
 return {
  fieldKey:item.fieldKey,speciesId:item.speciesId,
  scientificName:item.scientificName,field:item.field,
  lane:item.existingReviewLane,originalReviewTaskId:c.parentReviewerTaskId??null,
  previousSourceCount:a.originalSourceCount,
  priorReviewerSourceCount:c.sourceCount,
  sourceClueCount:sourceRows.length,
  exactHomeAquariumSiteCandidate:matched?{
   sourceId:matched.sourceId,sourcePage:matched.sourcePage,
   candidateValue:matched.candidateValue,scientificScope:matched.applicability,
   unresolvedConflict:matched.conflict??null
  }:null,
  existingSourceClues:sourceRows,
  referenceLinkCandidates,
  referenceUsage:'INLINE_CITATION_AND_INDEPENDENT_FACT_CHECK_ONLY',
  referenceLinkDoesNotRequireWholeDatabaseReuseLicense:true,
  sourceTextOrTableReuseApproved:false,
  referenceDoesNotGrantFieldOrStockingAuthority:true,
  intakeLane:hasAnyPriorSource?'EXISTING_SOURCE_SCOPE_REVIEW':'BULK_EXACT_SOURCE_MATCH_REQUIRED',
  currentNoncommercialResearchUse:true,
  sourceDataIsNotApproved:true,
  exactPublisherByteRecordAndScientificContextMustBeProven:true,
  independentReviewerOriginalOnly:true,
  originalFieldAuthorityOnly:true,
  priorScienceApproval:false,
  newFieldApproval:false,
  mayCreatePositivePairRule:false,
  mayStockFish:false,
  mayAutoDispatchModel:false,
  nextStep:a.nextStep
 };
});
assert.equal(queue.length,26);
assert.equal(new Set(queue.map(q=>q.fieldKey)).size,26);
assert.equal(new Set(queue.map(q=>q.speciesId)).size,14);
const existing=queue.filter(q=>q.intakeLane==='EXISTING_SOURCE_SCOPE_REVIEW');
const lacking=queue.filter(q=>q.intakeLane==='BULK_EXACT_SOURCE_MATCH_REQUIRED');
const count=(key:string)=>queue.filter(q=>q.field===key).length;
const laneCount=(key:string)=>queue.filter(q=>q.lane===key).length;
const home=queue.filter(q=>q.exactHomeAquariumSiteCandidate);const linkedReferences=queue.filter(q=>q.referenceLinkCandidates.length>0);
assert.equal(existing.length,7);
assert.equal(lacking.length,19);
assert.equal(home.length,2);
assert.deepEqual([laneCount('no_review'),laneCount('reviewed_unknown'),laneCount('draft')],[14,7,5]);
assert.equal(count('ph')+count('predation')+count('social_behavior')+count('territoriality'),26);
assert.equal(queue.some(q=>q.speciesId==='sp_0458'),false,'NO_GLASSCATFISH_OUTSIDE_60');
const data={
 schemaVersion:1,
 kind:'AQUA_M2_FOCUS60_ORIGINAL_REVIEWER_EXACT_26_INTAKE_NOT_APPROVAL',
 asOf:'2026-11-30',
 activePriority:'EXACT_60_BIOLOGICAL_SPECIES_ONLY',
 provenance:{
  sourceSnapshots:[focusPath,original95Path,licensedPath,originalReviewerPath],
  sourceHashes: Object.fromEntries([focusPath,original95Path,licensedPath,originalReviewerPath].map((p,i)=>[
   p,createHash('sha256').update(raw[i]).digest('hex')]))
 },
 stats:{activeSpecies:60,deferredSpecies:248,
  activeDirectFields:26,deferredDirectFields:69,
  distinctSpeciesNeedingDirectFields:14,
  lanes:{no_review:14,reviewed_unknown:7,draft:5},
  fields:{ph:count('ph'),predation:count('predation'),social_behavior:count('social_behavior'),territoriality:count('territoriality')},
  existingSourceScopeReview:existing.length,unmatchedCurrentSourceClaims:lacking.length,
  exactHomeAquariumSiteCandidates:home.length,  fieldsWithReferenceLinks:linkedReferences.length,
  publisherByteAndIndependentScienceFullyApproved:0,
  newApprovedFields:0,newPositivePairRules:0,
  modelRequests:0,cloudWrites:0},
 notReviewerDispatch:true,
 safety:[
  'A professional website can be consulted and cited by a relevant link without acquiring rights to republish its entire database, subject to lawful access and site terms.',
  'Inline source links do not authorize copying source text, tables, images, scientific field approval, or stocking permission.',
  'CC BY-NC may be used in compliant noncommercial research; not blanket rights to copy third-party websites',
  'FishBase/BMELF 1998 descriptive group behavior does not prove modern minimum stocking number',
  'TankmateChecker own CC BY table remains dependent on independent upstream lineage and science review',
  'Never infer positive species-species compatibility from same temperature or similar grouping',
  'Paused 248 species remain in catalog and saved tanks with existing reviewed evidence unchanged'
 ],
 existingSourceFirst:existing.map(x=>x.fieldKey),
 sourceSearchBatch:lacking.map(x=>x.fieldKey),
 rows:queue,
 next:'Process 7 source-bearing slots by provenance and context once (not blind Reviewer retries). Search professional structured sources for other 19 exact field slots as a single join batch; only qualified specific claims may enter the original scientific Reviewer, then Field Authority and two/three-fish product validation.'
};
writeFileSync(outJson,JSON.stringify(data,null,2)+'\n');
const cols=['fieldKey','scientificName','field','lane','intakeLane','sourceClueCount','priorSourceCount','homeAquariumPage','sourcePages','nextStep'];
const cell=(x:unknown)=>'"'+String(x??'').replaceAll('"','""').replaceAll('\n',' ')+'"';
writeFileSync(outCsv,[cols.map(cell).join(','),...queue.map(q=>
 [q.fieldKey,q.scientificName,q.field,q.lane,q.intakeLane,q.sourceClueCount,q.previousSourceCount,
 q.exactHomeAquariumSiteCandidate?.sourcePage??'',
 q.existingSourceClues.map(s=>s.originalPage).join(' | '),q.nextStep].map(cell).join(',')
 )].join('\n')+'\n');
console.log('AQUA_M2_FOCUS60_26_SCIENCE_REVIEWER_INTAKE_SOURCE_SCOPE_PASS',JSON.stringify(data.stats));
