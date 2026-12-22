import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { buildM2FieldGapTriage } from './aqua-m2-field-gap-67-25-triage-20261128';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getApprovedCatalogFieldReviews, getCatalogFieldReviews, catalogContentVerifiedSourceIds } from '../src/data/catalogFieldReviews';
import { readCompatibilityFieldReviewInbox } from '../apps/api/src/compatibility-field-review-inbox';

const full=JSON.parse(readFileSync('evaluation/product/aqua-m2-full-308-batch-20261128.json','utf8'));
const ui=JSON.parse(readFileSync('src/data/generated/aqua-m2-95-field-review-batch-20261128.json','utf8'));
const check=full.summary;
assert.equal(full.kind,'AQUA_M2_FULL_308_CATALOG_95_FIELD_BATCH_PREVIEW');
assert.equal(ui.kind,'AQUA_M2_FULL_308_95_EXISTING_REVIEW_PROJECTION');
assert.equal(check.totalCatalogRecords,486,'do not mistake full Aqua catalog for fish-only domain');
assert.equal(check.fish,308);
assert.equal(check.coreFields,8);
assert.equal(check.coreFieldSlots,2464);
assert.equal(check.reviewed,1271);
assert.equal(check.unready,1193);
assert.deepEqual(check.unreadyBreakdown,{identityOrDomain:728,variantScope:370,directScientific:95});
assert.equal(check.directGapFish,39);
assert.equal(check.directGapSlots,95);
assert.deepEqual(check.directGapsByLane,{no_review:61,reviewed_unknown:25,draft:9});
assert.deepEqual(check.directFieldStatuses,{reviewed_unknown:88,needs_research:7});
assert.equal(check.currentPriority20,20);
assert.equal(check.openSourceClaimSlots,6,'source licence claim is not scientific signoff');
assert.equal(check.sourceRegistryCount,10);
assert.equal(check.sourceRegistryFilesHashChecked,3);
assert.equal(check.approvedNewScientificFields,0);
assert.equal(check.positivePairRulesAdded,0);
assert.equal(check.productionWrites,0);
assert.equal(full.roster.length,308);
assert.equal(full.coreFieldRows.length,2464);
assert.equal(full.originalReviewerFieldCandidates.length,95);
assert.equal(ui.rows.length,95);
assert.equal(new Set(ui.rows.map((v:any)=>v.speciesId+'/'+v.field)).size,95);
assert.equal(new Set(full.roster.map((v:any)=>v.speciesId)).size,308);
assert.equal(full.auditConclusions.registeredReviewerTasksCreated,0);
assert.equal(full.auditConclusions.allFieldActionsMustUseExistingReviewer,true);
assert.equal(full.auditConclusions.noCopyingNoncommercialThirdPartyData,true);
assert.equal(full.auditConclusions.experimentalGroupSizeNotHusbandryMinimum,true);
assert.equal(full.auditConclusions.noCloudWrites,true);
assert.equal(full.auditConclusions.newApprovalRequiresRecordRightsAndIndependentScienceAndFieldAuthority,true);
const live=buildCompatibilityCoreFieldCoverage();
const currentFish=live.rows.filter(row=>row.lifeType==='fish');
assert.equal(currentFish.length,308);
const currentGaps=buildM2FieldGapTriage();
assert.equal(currentGaps.length,95);
const sourcePaths=[
 'evaluation/product/aqua-m2-2464-bulk-source-field-diff-20261123.json',
 'evaluation/product/aqua-m2-commercial-bulk-net-gain-20261123.json',
 'evaluation/product/aqua-m2-husbandry-net-gain-gate-20261123.json',
 'evaluation/product/aqua-m2-commercial-bulk-source-registry-20261123.json',
];
for(const p of sourcePaths){
 const actual=createHash('sha256').update(readFileSync(p)).digest('hex');
 assert.equal(actual,full.sourceInputSHA256[p],'must not present a stale source audit as current');
 assert.equal(actual,ui.sourceInputSHA256[p]);
}
const liveKeys=new Set(currentGaps.map(x=>x.speciesId+'/'+x.field));
const fullKeys=new Set(full.originalReviewerFieldCandidates.map((x:any)=>x.speciesId+'/'+x.field));
assert.deepEqual(ui.rows.filter((r:any)=>r.speciesId==='sp_0047').map((r:any)=>r.field).sort(),['ph','tank_size','social_behavior','territoriality','predation'].sort());
for(const row of ui.rows){
 const key=row.speciesId+'/'+row.field;
 assert.ok(liveKeys.has(key));
 assert.ok(fullKeys.has(key));
 assert.equal(row.independentScienceApproved,false);
 assert.equal(row.recordRightsFinallyApproved,false);
 assert.equal(row.fieldAuthorityApproved,false);
 assert.equal(row.mayAutoApprove,false);
 assert.equal(row.mayChangePairRules,false);
 assert.equal(row.mayAddFish,false);
 assert.equal(getApprovedCatalogFieldReviews(row.speciesId).some(x=>x.field===row.field),false);
 const fish=currentFish.find(x=>x.speciesId===row.speciesId)!;
 // Keep the historical roster unchanged; exactly five unapproved fields for
 // the same catalog ID retain the historical synonym in the November snapshot.
 if(row.speciesId==='sp_0047'){
  assert.equal(row.scientificName,'Pseudobagrus fulvidraco');
  assert.equal(fish.scientificName,'Tachysurus fulvidraco');
  const identity=getApprovedCatalogFieldReviews(row.speciesId).find(x=>x.field==='identity');
  assert.ok(identity);
  assert.deepEqual(identity.proposedValue,{scientificName:'Tachysurus fulvidraco',baseSpeciesKey:'Tachysurus fulvidraco',variantKey:null});
  assert.deepEqual(identity.citationIds,['batch18-fishbase-tachysurus-fulvidraco']);
  assert.ok(['ph','tank_size','social_behavior','territoriality','predation'].includes(row.field));
  assert.equal(row.currentFieldStatus,'reviewed_unknown');
 }else assert.equal(fish.scientificName,row.scientificName);
 assert.equal(fish.fields[row.field].status,row.currentFieldStatus);
 const review=getCatalogFieldReviews(row.speciesId).filter(x=>x.field===row.field);
 if(row.lane==='no_review') assert.equal(review.length,0);
 else assert.ok(review.length>0);
 assert.ok(row.nextStep.length>15);
 assert.equal(row.originalCitations.length,row.sourceLinks.length+row.unmappedOldCitationCount);
 for(const s of row.sourceLinks){
  assert.ok(s.url.startsWith('https://'));
  assert.equal(s.mayPublish,false);
  assert.equal(catalogContentVerifiedSourceIds.has(s.id),false);
  if(s.licenseClaim)assert.notEqual(row.recordRightsFinallyApproved,true);
 }
}
assert.equal(ui.rows.filter((x:any)=>x.priorityCohort20).length,20);
assert.equal(ui.rows.filter((x:any)=>x.lane==='no_review').length,61);
assert.equal(ui.rows.filter((x:any)=>x.lane==='reviewed_unknown').length,25);
assert.equal(ui.rows.filter((x:any)=>x.lane==='draft').length,9);
const sp0458=ui.rows.find((x:any)=>x.speciesId==='sp_0458'&&x.field==='social_behavior');
const sp0470=ui.rows.find((x:any)=>x.speciesId==='sp_0470'&&x.field==='social_behavior');
const sp0472=ui.rows.find((x:any)=>x.speciesId==='sp_0472'&&x.field==='social_behavior');
assert.ok(sp0458&&sp0470&&sp0472);
assert.match(sp0458.nextStep,/SHA 2\/2 已核/);
assert.equal(sp0458.sourceLinks.length,2);
assert.equal(sp0470.sourceLinks.length,1);
assert.equal(sp0470.sourceLinks[0].evidenceScope,'experiment_observation_only');
assert.equal(sp0472.openCommercialSourceClaims,1);
assert.equal(sp0472.fieldAuthorityApproved,false);
const original=readCompatibilityFieldReviewInbox();
assert.equal(original.taskId,full.auditConclusions.existingGlassCatfishTaskId);
assert.equal(original.sources.length,full.auditConclusions.existingGlassCatfishOriginalPdfCount);
assert.equal(original.approvalEnabled,false);
const src=readFileSync('src/pages/CompatibilityAdmin.tsx','utf8');
assert.ok(src.includes('data-testid="compatibility-full-review-95"'));
assert.ok(src.includes('data-testid="compatibility-full-review-row"'));
assert.ok(src.includes('visibleM2Rows.map'));
assert.ok(src.includes('data-testid="compatibility-review-lane-filters"'));
assert.ok(!src.includes('compatibility-fast-review-20'),'old 20 UI must not remain duplicated');
assert.ok(!src.includes('bulkApproveM2Fields'));
console.log('AQUA_M2_FULL_308_95_BATCH_EVIDENCE_SAFETY_PASS',JSON.stringify({
 fish:308,slots:2464,reviewed:1271,unready:1193,
 identity:728,variant:370,direct:95,
 existingDrafts:9,unknowns:25,noReview:61,openCommercialClaimsForDistinctSlots:6,
 prior20Retained:true,noAdditionalReviewer:true,originalGlassCatfishPdfSources:2,
 newApproved:0,cloudWrites:0
}));
