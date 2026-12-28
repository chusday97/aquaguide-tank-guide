import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {
  getCatalogFieldReviews, getApprovedCatalogFieldReviews,
  catalogContentVerifiedSourceIds, applyApprovedCatalogFieldReviews,
} from '../src/data/catalogFieldReviews';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';
import {buildM2FieldGapTriage} from './aqua-m2-field-gap-67-25-triage-20261128';
import {fishData} from '../src/data/fishData';
import {speciesProfileFromFish} from '../src/services/catalog/species-profile.adapter';
import {readCompatibilityFieldReviewInbox} from '../apps/api/src/compatibility-field-review-inbox';

const sid='sp_0473',cid='m2-tankmatechecker-2026-nannostomus-beckfordi-social';
const reviews=getCatalogFieldReviews(sid).filter(r=>r.field==='social_behavior');
assert.equal(reviews.length,1,'New source is ONE draft on the existing exact species ID');
const r=reviews[0];
assert.equal(r.status,'draft');
assert.equal(r.resolution,null);
assert.equal(r.reviewedAt,null);
assert.equal(r.usageScope,'husbandry_decision');
assert.deepEqual(r.proposedValue,{mode:'group',minimumGroupSize:6});
assert.deepEqual(r.citationIds,[cid]);
assert.equal(r.conflictNotes.some(s=>s.includes('NOT proposed')),true);
const sources=getCatalogReviewSourceCandidates(sid).filter(s=>s.id===cid);
assert.equal(sources.length,1);
assert.equal(sources[0].reviewStatus,'draft');
assert.equal(sources[0].sourceType,'curated_husbandry');
assert.equal(sources[0].url,'https://tankmatechecker.com/fish/pencilfish/');
assert.equal(catalogContentVerifiedSourceIds.has(cid),false,'copyright authorisation is not field authority');
assert.equal(getApprovedCatalogFieldReviews(sid).some(x=>x.field==='social_behavior'),false);
const profile=fishData.find(x=>x.id===sid);
assert.ok(profile);
const before=JSON.stringify(profile);
const domainProfile=speciesProfileFromFish(profile);
const after=applyApprovedCatalogFieldReviews(domainProfile);
assert.equal(after.socialMode,domainProfile.socialMode,'draft group mode must not affect reviewed runtime');
assert.equal(after.minimumGroupSize,domainProfile.minimumGroupSize,'draft minGroup6 must not affect runtime');
assert.equal(JSON.stringify(profile),before,'data must be immutable');
const triage=buildM2FieldGapTriage();
assert.equal(triage.length,95);
assert.equal(triage.filter(r=>r.lane==='NEW_SOURCE_DISCOVERY').length,61);
assert.equal(triage.filter(r=>r.lane==='REVIEWED_UNKNOWN_SCOPE_REPAIR').length,25);
assert.equal(triage.filter(r=>r.lane==='EXISTING_DRAFT_REVIEWER').length,9);
assert.equal(triage.find(r=>r.speciesId===sid&&r.field==='social_behavior')?.lane,'EXISTING_DRAFT_REVIEWER');
assert.equal(triage.find(r=>r.speciesId===sid&&r.field==='territoriality')?.lane,'NEW_SOURCE_DISCOVERY');
const glassOriginal=getCatalogFieldReviews('sp_0458').find(r=>r.field==='social_behavior');
assert.ok(glassOriginal);
assert.deepEqual(glassOriginal.citationIds,[
 'm2-ccby-gong2025-kryptopterus-schooling',
 'm2-ccby-smith2023-kryptopterus-welfare'
]);
assert.deepEqual(glassOriginal.proposedValue,{mode:'group',minimumGroupSize:null});
const addGlass=getCatalogReviewSourceCandidates('sp_0458').filter(x=>x.id==='m2-tankmatechecker-2026-kryptopterus-vitreolus-social');
assert.equal(addGlass.length,1,'Corroboration is a source candidate on the EXISTING glasscatfish field, not a duplicate reviewer task');
assert.equal(addGlass[0].reviewStatus,'draft');
assert.equal(getApprovedCatalogFieldReviews('sp_0458').some(x=>x.field==='social_behavior'),false);
const queue=readCompatibilityFieldReviewInbox();
assert.equal(queue.taskId,'research-review-6a61099631b78e794b23');
assert.equal(queue.queue,'field_review');
assert.equal(queue.sources.length,2);
assert.equal(queue.approvalEnabled,false);
const rawQueue=JSON.parse(readFileSync('evaluation/product/compatibility-research-review-queue.v1.json','utf8'));
assert.equal(rawQueue.items.length,1);
assert.equal(rawQueue.items[0].verifiedSources.length,2);
console.log('AQUA_M2_LICENSED_PRESCRIPTIVE_BECKFORDI_DRAFT_PASS exact new social6 candidate; 61 no review/25 unknown/9 drafts; original glass task+2PDF preserved; 0 new approved fields');
