/**
 * Aqua M2 full-catalog batch adapter: one invocation, ALL 308 fish x 8 facts,
 * plus the EXACT 95 direct unready fields and existing field-review evidence.
 *
 * This is a projector onto the ORIGINAL CatalogFieldReviews / Field Authority,
 * NOT a second Reviewer, not a scraper, and not a source of new biological facts.
 * Existing provider registry is hash-checked, and source licence != scientific
 * use permission. Only record-specific approved fields may change runtime.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { fishData } from '../src/data/fishData';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getApprovedCatalogFieldReviews, getCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { buildM2FieldGapTriage } from './aqua-m2-field-gap-67-25-triage-20261128';
import { M2_FAST_REVIEW_20_KEYS, buildM2FastReview20 } from '../src/data/m2FastReview20';

const read = (name:string) => JSON.parse(readFileSync(name,'utf8'));
const sha = (input:Buffer|string) => createHash('sha256').update(input).digest('hex');
const docHashes=(names:string[])=>Object.fromEntries(names.map(name=>[name,sha(readFileSync(name))]));
const absoluteFieldKeys=['water','temperature','ph','adult_size','tank_size','social_behavior','territoriality','predation'];
const resultFull='evaluation/product/aqua-m2-full-308-batch-20261128.json';
const resultUi='src/data/generated/aqua-m2-95-field-review-batch-20261128.json';
const registryPath='evaluation/product/aqua-m2-commercial-bulk-source-registry-20261123.json';
const oldDiff='evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json';
const oldGate='evaluation/product/aqua-m2-commercial-bulk-net-gain-20261123.json';
const oldDirect='evaluation/product/aqua-m2-husbandry-net-gain-gate-20261123.json';

const coverage=buildCompatibilityCoreFieldCoverage();
const fish=coverage.rows.filter(row=>row.lifeType==='fish');
assert.equal(fish.length,308);
assert.deepEqual([...coverage.summary.coreFields],absoluteFieldKeys);
const currentById=new Map(fish.map(row=>[row.speciesId,row]));
assert.equal(currentById.size,308,'Catalog IDs must be unique');
const rosterById=new Map(fishData.filter(row=>currentById.has(row.id)).map(row=>[row.id,row]));
assert.equal(rosterById.size,308);
const coreRows=fish.flatMap(row=>absoluteFieldKeys.map(field=>{
 const current=row.fields[field];
 return {
  speciesId:row.speciesId,scientificName:row.scientificName,field,
  reviewStatus:current.status,authoritySource:current.authoritySource,
  reasonCode:current.reasonCode || null,
  currentEvidenceIds:current.evidenceIds,
  disposition:current.disposition,
 };
}));
assert.equal(coreRows.length,2464);
const byStatus=Object.fromEntries([...new Set(coreRows.map(row=>row.reviewStatus))].sort().map(status=>[
 status,coreRows.filter(row=>row.reviewStatus===status).length,
]));
assert.equal(byStatus.reviewed_supported,1181);
assert.equal(byStatus.reviewed_neutral_or_negative,90);
assert.equal(byStatus.missing_identity_or_domain,728);
assert.equal(byStatus.reviewed_unknown,416);
assert.equal(byStatus.needs_research,49);
const reviewed=byStatus.reviewed_supported+byStatus.reviewed_neutral_or_negative;
const unready=byStatus.missing_identity_or_domain+byStatus.reviewed_unknown+byStatus.needs_research;
assert.equal(reviewed,1271);assert.equal(unready,1193);
assert.equal(728+370+95,1193);
const gaps=buildM2FieldGapTriage();
assert.equal(gaps.length,95);
const gapKeys=new Set(gaps.map(gap=>gap.speciesId+'/'+gap.field));
assert.equal(gapKeys.size,95);
assert.equal(new Set(gaps.map(gap=>gap.speciesId)).size,39);
for(const g of gaps){
 const live=currentById.get(g.speciesId);
 assert.ok(live && live.scientificName===g.scientificName,'Catalog exact identity '+g.speciesId);
 assert.ok(['reviewed_unknown','needs_research'].includes(live.fields[g.field].status),'Direct source gap cannot be approved');
 assert.equal(getApprovedCatalogFieldReviews(g.speciesId).filter(v=>v.field===g.field).length,0);
}
const old=read(oldDiff);
assert.equal(old.summary.catalogFish,308);
assert.equal(old.summary.coreFieldSlots,2464);
assert.equal(old.summary.coreReviewed,reviewed);
assert.equal(old.summary.coreUnready,unready);
const before=read(oldGate), direct=read(oldDirect);
assert.equal(before.target.fish,39);
assert.equal(before.target.directCoreSlots,95);
assert.equal(before.perFieldDecisions.length,95);
assert.equal(direct.targetFieldRows.length,95);
for(const r of before.perFieldDecisions)assert.ok(gapKeys.has(r.speciesId+'/'+r.field));
const prevSources=new Map(before.perFieldDecisions.map((r:any)=>[r.speciesId+'/'+r.field,r]));
const oldReportSources=new Map(before.sourceScreening.map((r:any)=>[r.id,r]));
const registry=read(registryPath);
assert.equal(registry.schemaVersion,1);
assert.equal(registry.sources.length,10);
const sourceRegistry=registry.sources.map((source:any)=>{
 const oldCheck=oldReportSources.get(source.id) as any;
 assert.ok(oldCheck,'Existing source-screening receipt missing '+source.id);
 const result:any={
  id:source.id,license:source.license,url:source.url,
  format:source.format, priorDecision:oldCheck.decision,
  sourceFieldQualified:false, allowedToPublish:false, mayAutoApprove:false,
 };
 if(source.path && source.sha256){
  const exists=existsSync(source.path);
  if(exists){
   const actual=sha(readFileSync(source.path));
   assert.equal(actual,source.sha256,'Source hash drift: '+source.id);
   result.fileHashMatches=true;
   result.publisherFileSha256=actual;
   result.fileByteCount=readFileSync(source.path).length;
  }else{
   assert.equal(oldCheck.downloadedAndHashVerified,false,
    'Source formerly verified but bytes disappeared: '+source.id);
   result.fileHashMatches=false;
  }
 }else result.fileHashMatches=null;
 result.licenseUseLane=/NONCOMMERCIAL|CC-BY-NC|PROPRIETARY|UNKNOWN/.test(source.license)
   ? 'REFERENCE_OR_RIGHTS_HOLD'
   : ['CC0-1.0','CC-BY-4.0','CC-BY-3.0','PUBLIC-DOMAIN'].includes(source.license)
   ? 'OPEN_LICENSE_CLAIM_RECORD_AND_SCOPE_REVIEW_REQUIRED'
   : 'PROVIDER_RECORD_NOT_AVAILABLE';
 return result;
});
const officialCitationLicense=new Map<string,{license:string,scope:string}>([
 ['m2-ccby-gong2025-kryptopterus-schooling',{license:'CC BY 4.0',scope:'research_shoaling_observation_only'}],
 ['m2-ccby-smith2023-kryptopterus-welfare',{license:'CC BY 4.0',scope:'welfare_observation_not_household_minimum'}],
 ['m2-zenodo-17141691-h-herbertaxelrodi-shoaling',{license:'CC BY 4.0',scope:'experiment_observation_only'}],
 ['m2-aquariumhq-cc0-202608-rope-fish-social',{license:'CC0 claimed own material',scope:'editorial_care_minimum_unverified'}],
 ['m2-aquariumhq-cc0-202608-threadfin-rainbowfish-social',{license:'CC0 claimed own material',scope:'editorial_care_minimum_unverified'}],
 ['m2-aquariumhq-cc0-202608-penguin-tetra-social',{license:'CC0 claimed own material',scope:'editorial_care_minimum_unverified'}],
 ['m2-tankmatechecker-2026-nannostomus-beckfordi-social',{license:'CC BY 4.0 claimed',scope:'upstream_mixed_provenance_hold'}],
]);
const priority=new Map(buildM2FastReview20().rows.map(row=>[row.speciesId+'/'+row.field,row]));
const priorityKeys=new Set<string>(M2_FAST_REVIEW_20_KEYS);
assert.equal(priorityKeys.size,20);
const laneLabel=(lane:string)=>
 lane==='EXISTING_DRAFT_REVIEWER'?'draft'
 :lane==='REVIEWED_UNKNOWN_SCOPE_REPAIR'?'reviewed_unknown':'no_review';
const candidates=gaps.map(gap=>{
 const key=gap.speciesId+'/'+gap.field;
 const active=getCatalogFieldReviews(gap.speciesId).filter(review=>review.field===gap.field);
 const original=active.filter(review=>review.status==='draft'||(review.status==='reviewed'&&review.resolution==='unknown'));
 const ids=[...new Set(original.flatMap(review=>review.citationIds))];
 const sourceLeads=getCatalogReviewSourceCandidates(gap.speciesId);
 const mapped=ids.map(id=>sourceLeads.find(src=>src.id===id)).filter(Boolean);
 const citationLinks=mapped.map((src:any)=>({
  id:src.id,url:src.url,title:src.title,sourceType:src.sourceType,
  catalogueReviewStatus:src.reviewStatus,
  licenseClaim:officialCitationLicense.get(src.id)?.license??null,
  evidenceScope:officialCitationLicense.get(src.id)?.scope??'rights_or_scientific_scope_unknown',
  mayPublish:false,
 }));
 const unique=new Set(citationLinks.map(x=>x.id));
 assert.equal(unique.size,citationLinks.length);
 const unmappedCount=ids.length-citationLinks.length;
 const pre=prevSources.get(key) as any;
 assert.ok(pre);
 const faster=priority.get(key);
 const nextStep=faster?.nextStep||gap.missingEvidence;
 const lane=laneLabel(gap.lane);
 const reviewAction=lane==='draft'
  ? 'ORIGINAL_REVIEWER_EXISTING_DRAFT_SCIENCE_AND_RIGHTS_CHECK'
  :lane==='reviewed_unknown'
  ? 'EXISTING_REVIEWED_UNKNOWN_ONLY_NEW_INDEPENDENT_SOURCE_MAY_REOPEN'
  :'FIND_EXACT_RECORD_LICENSED_COMMERCIAL_HUSBANDRY_SOURCE';
 const commercialSourceClaimCount=citationLinks.filter(source=>source.licenseClaim).length;
 const category=gap.field==='predation'||gap.field==='territoriality'
  ? 'RISK_RELATION_REQUIRES_INDEPENDENT_CONTEXT'
  :['ph','temperature'].includes(gap.field)
  ? 'RANGE_NEEDS_VERIFIED_HUSBANDRY_SCOPE'
  :'ANIMAL_WELFARE_NEEDS_CONTEXT_AND_REVIEW';
 return {
  speciesId:gap.speciesId,
  commonName:rosterById.get(gap.speciesId)?.name||gap.speciesId,
  scientificName:gap.scientificName,field:gap.field,
  currentFieldStatus:currentById.get(gap.speciesId)!.fields[gap.field].status,
  lane,priorityCohort20:priorityKeys.has(key),
  reviewAction,category,reasonCode:gap.reasonCode,
  nextStep,originalCitations:ids,originalReviewNotes:gap.originalReviewNotes,
  sourceLinks:citationLinks,unmappedOldCitationCount:unmappedCount,
  openCommercialSourceClaims:commercialSourceClaimCount,
  fieldPurposeCommerciallyLicensed:false,independentScienceApproved:false,
  recordRightsFinallyApproved:false,fieldAuthorityApproved:false,
  newActionableDataFromThisBatch:false,
  mayAutoApprove:false,mayChangePairRules:false,mayAddFish:false,
 };
});
assert.equal(candidates.length,95);
const laneCount=Object.fromEntries(['no_review','reviewed_unknown','draft'].map(lane=>[lane,candidates.filter(r=>r.lane===lane).length]));
assert.deepEqual(laneCount,{no_review:61,reviewed_unknown:25,draft:9});
assert.equal(candidates.filter(c=>c.priorityCohort20).length,20);
const directStatuses=Object.fromEntries(['reviewed_unknown','needs_research'].map(status=>[
 status,candidates.filter(c=>c.currentFieldStatus===status).length,
]));
assert.deepEqual(directStatuses,{reviewed_unknown:88,needs_research:7});
const sourceClaimSlots=candidates.filter(c=>c.openCommercialSourceClaims>0);
const sourceScopeBlocked=candidates.filter(c=>c.openCommercialSourceClaims>0 && !c.recordRightsFinallyApproved);
assert.equal(sourceClaimSlots.length,sourceScopeBlocked.length);
const summary={
 totalCatalogRecords:coverage.summary.speciesCount,
 fish:308,coreFields:8,coreFieldSlots:2464,
 reviewed,unready,
 unreadyBreakdown:{
  identityOrDomain:728,variantScope:370,directScientific:95,
 },
 directGapFish:39,directGapSlots:95,
 directFieldStatuses:directStatuses,
 directGapsByLane:laneCount,
 currentPriority20:20,
 openSourceClaimSlots:sourceClaimSlots.length,
 sourceClaimDoesNotGrantScientificOrLegalFinalApproval:true,
 sourceRegistryCount:sourceRegistry.length,
 sourceRegistryFilesHashChecked:sourceRegistry.filter(s=>s.fileHashMatches===true).length,
 sourceRegistryRightsOrNetworkHeld:sourceRegistry.filter(s=>s.fileHashMatches!==true).length,
 approvedNewScientificFields:0,positivePairRulesAdded:0,productionWrites:0,
};
const roster=fish.map(row=>({
 speciesId:row.speciesId,scientificName:row.scientificName,
 name:rosterById.get(row.speciesId)?.name,
 eightCoreStatuses:Object.fromEntries(absoluteFieldKeys.map(field=>[field,row.fields[field].status])),
 identityReadiness:row.identityReadiness,
 genericOnboardingReady:row.genericOnboardingReady,
 decisionReady:row.decisionReady,
 directUnreadyFields:candidates.filter(gap=>gap.speciesId===row.speciesId).map(gap=>gap.field),
}));
assert.equal(roster.length,308);
const full={
 schemaVersion:1,kind:'AQUA_M2_FULL_308_CATALOG_95_FIELD_BATCH_PREVIEW',
 derivedFrom:'CURRENT CatalogFieldReviews + current FieldCoverage + existing licensed-source registry and original 95 direct gaps',
 asOf:'2026-11-28',sourceInputSHA256:docHashes([oldDiff,oldGate,oldDirect,registryPath]),
 summary,roster,coreFieldRows:coreRows,originalReviewerFieldCandidates:candidates,
 licensedStructuredSourcePreflight:sourceRegistry,
 auditConclusions:{
  registeredReviewerTasksCreated:0,
  allFieldActionsMustUseExistingReviewer:true,
  existingGlassCatfishTaskId:'research-review-6a61099631b78e794b23',
  existingGlassCatfishOriginalPdfCount:2,
  commercialNoncommercialSourceDataSegregated:true,
  noCopyingNoncommercialThirdPartyData:true,
  unknownNotAutoPromoted:true,experimentalGroupSizeNotHusbandryMinimum:true,
  noCloudWrites:true,noPairRuleWrites:true,noProductionDeploys:true,
  newApprovalRequiresRecordRightsAndIndependentScienceAndFieldAuthority:true,
 },
};
const ui={
 schemaVersion:1,kind:'AQUA_M2_FULL_308_95_EXISTING_REVIEW_PROJECTION',
 summary:{
  ...summary,
  newIndependentReviewerTasks:0,newFormalApprovedFields:0,
  missingDataNotNecessarilyMissingSources:true,
  oneReviewRecordPerExistingField: true,
 },
 rows:candidates.map(({speciesId,commonName,scientificName,field,lane,priorityCohort20,
  reviewAction,category,reasonCode,nextStep,originalCitations,
  sourceLinks,unmappedOldCitationCount,openCommercialSourceClaims,
  currentFieldStatus,recordRightsFinallyApproved,independentScienceApproved,
  fieldAuthorityApproved,mayAutoApprove,mayChangePairRules,mayAddFish})=>({
   speciesId,commonName,scientificName,field,lane,priorityCohort20,
   reviewAction,category,reasonCode,nextStep,originalCitations,
   sourceLinks,unmappedOldCitationCount,openCommercialSourceClaims,
   currentFieldStatus,recordRightsFinallyApproved,independentScienceApproved,
   fieldAuthorityApproved,mayAutoApprove,mayChangePairRules,mayAddFish,
  })),
 sourceInputSHA256:full.sourceInputSHA256,
 };
mkdirSync(dirname(resultFull),{recursive:true});mkdirSync(dirname(resultUi),{recursive:true});
writeFileSync(resultFull,JSON.stringify(full,null,2)+'\n','utf8');
writeFileSync(resultUi,JSON.stringify(ui,null,2)+'\n','utf8');
console.log('AQUA_M2_FULL_CATALOG_BATCH_PREVIEW_PASS',JSON.stringify({
 ...summary,sourceRecordsWithExplicitOpenClaim:sourceClaimSlots.map(r=>r.speciesId+'/'+r.field),
 fullReport:resultFull,uiProjection:resultUi,sourceAndScienceApproval:0,
 automaticReviewerPromotion:0,modelCalls:0,cloudWrites:0,
}));
