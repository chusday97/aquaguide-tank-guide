import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { buildM2FastReview20, M2_FAST_REVIEW_20_KEYS } from '../src/data/m2FastReview20';
import { buildM2FieldGapTriage } from './aqua-m2-field-gap-67-25-triage-20261128';
import { getCatalogFieldReviews, getApprovedCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { readCompatibilityFieldReviewInbox } from '../apps/api/src/compatibility-field-review-inbox';

const before = JSON.stringify(M2_FAST_REVIEW_20_KEYS.flatMap(key => {
  const [id,field] = key.split('/');
  return getCatalogFieldReviews(id).filter(item => item.field === field);
}));
const x = buildM2FastReview20();
assert.equal(x.kind,'aqua_m2_existing_field_review_readonly_batch');
assert.equal(x.count,20);
assert.equal(M2_FAST_REVIEW_20_KEYS.length,20);
assert.equal(new Set(M2_FAST_REVIEW_20_KEYS).size,20);
assert.equal(x.existingDrafts,9);
assert.equal(x.existingUnknowns,11);
assert.equal(x.changedOrApproved,0);
assert.equal(x.newApprovalsByThisProjection,0);
assert.equal(x.writesAuthority,false);
assert.equal(x.createsReviewerTasks,false);
assert.equal(x.writesCloud,false);
assert.equal(x.writesPairRules,false);
assert.equal(x.rows.length,20);

const allGaps = buildM2FieldGapTriage();
assert.equal(allGaps.length,95);
const gapKeys = new Set(allGaps.map(x => x.speciesId+'/'+x.field));
for(const row of x.rows){
  const key = row.speciesId+'/'+row.field;
  assert.ok(gapKeys.has(key),'must be one of the ORIGINAL 95 direct field gaps '+key);
  assert.ok(row.scientificName.trim()!==row.speciesId, 'must match exact existing catalog species');
  assert.equal(row.mayApprove,false);
  assert.equal(row.mayPublish,false);
  assert.equal(row.mayWriteAquarium,false);
  assert.ok(row.nextStep.length>=24, 'every item must have a concrete next action');
  assert.ok(row.reasons.length>0, 'review provenance notes preserved, not invented');
  assert.ok(row.citationIds.length>0, 'review citation references preserved');
  assert.ok(row.citationIds.length>=row.sourceLinks.length);
  assert.equal(row.citationWithoutCandidateLink,row.citationIds.length-row.sourceLinks.length);
  assert.equal(getApprovedCatalogFieldReviews(row.speciesId).some(item=>item.field===row.field),false);
  const reviews=getCatalogFieldReviews(row.speciesId).filter(item=>item.field===row.field);
  assert.ok(reviews.length>=1);
  if(row.lane==='draft') assert.ok(reviews.some(item=>item.status==='draft'));
  if(row.lane==='reviewed_unknown') assert.ok(reviews.some(item=>item.status==='reviewed' && item.resolution==='unknown'));
  for(const source of row.sourceLinks) {
    assert.ok(source.url.startsWith('https://'),'no fake/offsite file paths or static code bundle links');
    assert.equal(source.reviewStatus,'draft','existing citation candidates must not be falsely marked reviewed');
  }
}
const sp0458=x.rows.find(row=>row.speciesId==='sp_0458' && row.field==='social_behavior');
assert.ok(sp0458);
assert.match(sp0458.nextStep,/SHA 2\/2 已核/);
assert.match(sp0458.nextStep,/独立科学／字段使用权签核/);
assert.equal(sp0458.mayApprove,false);
assert.equal(x.rows.filter(item=>item.field==='ph').length,5);
assert.equal(x.rows.filter(item=>item.field==='tank_size').length,5);
assert.equal(x.rows.filter(item=>item.field==='territoriality').length,1);
assert.equal(x.rows.filter(item=>item.field==='social_behavior').length,9);
assert.equal(JSON.stringify(M2_FAST_REVIEW_20_KEYS.flatMap(key => {
  const [id,field] = key.split('/');
  return getCatalogFieldReviews(id).filter(item => item.field === field);
})),before,'reading batch must not modify original reviewer data');
const glass=readCompatibilityFieldReviewInbox();
assert.equal(glass.taskId,'research-review-6a61099631b78e794b23');
assert.equal(glass.sources.length,2);
assert.equal(glass.approvalEnabled,false);
const adminPage=readFileSync('src/pages/CompatibilityAdmin.tsx','utf8');
assert.ok(adminPage.includes('data-testid="compatibility-full-review-95"'));
assert.ok(adminPage.includes('data-testid="compatibility-full-review-row"'));
assert.ok(adminPage.includes('visibleM2Rows.map'));
assert.ok(!adminPage.includes('bulkApproveM2Fields'),'admin presentation must not create a hidden shortcut');
console.log('AQUA_M2_FAST_REVIEW_20_EXISTING_SOURCE_ADMIN_PROJECTION_PASS',JSON.stringify({
  selected:x.count,existingDrafts:x.existingDrafts,existingUnknowns:x.existingUnknowns,
  phMissing:x.rows.filter(item=>item.field==='ph').length,
  minTankMissing:x.rows.filter(item=>item.field==='tank_size').length,
  groupOrTerritorial:x.rows.filter(item=>['social_behavior','territoriality'].includes(item.field)).length,
  originalReviewTask:glass.taskId,originalGlassCatfishPDFs:glass.sources.length,
  newReviewerTasks:0,approvedNewFields:0,cloudWrites:0
}));
