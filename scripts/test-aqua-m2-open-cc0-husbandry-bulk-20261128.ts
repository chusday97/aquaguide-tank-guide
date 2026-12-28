import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { speciesProfileFromFish } from '../src/services/catalog/species-profile.adapter';
import {
  getCatalogFieldReviews, getApprovedCatalogFieldReviews,
  catalogContentVerifiedSourceIds, applyApprovedCatalogFieldReviews,
} from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { buildM2FieldGapTriage } from './aqua-m2-field-gap-67-25-triage-20261128';
import { readCompatibilityFieldReviewInbox } from '../apps/api/src/compatibility-field-review-inbox';

const openRows = [
  { id: 'sp_0106', name: 'Erpetoichthys calabaricus', mode:'variable', min:null, url:'https://aquariumhq.app/fish/rope-fish', citation:'m2-aquariumhq-cc0-202608-rope-fish-social' },
  { id: 'sp_0134', name: 'Iriatherina werneri', mode:'group', min:null, url:'https://aquariumhq.app/fish/threadfin-rainbowfish', citation:'m2-aquariumhq-cc0-202608-threadfin-rainbowfish-social' },
  { id: 'sp_0472', name: 'Thayeria boehlkei', mode:'group', min:6, url:'https://aquariumhq.app/fish/penguin-tetra', citation:'m2-aquariumhq-cc0-202608-penguin-tetra-social' },
];
for(const c of openRows){
  const profile = fishData.find(x=>x.id===c.id);
  assert.equal(profile?.scientificName,c.name, 'exact binomial, not genus, common name, or species variant');
  const reviews=getCatalogFieldReviews(c.id).filter(x=>x.field==='social_behavior');
  assert.equal(reviews.length,1, 'one new review per catalog ID/field, no duplicate');
  const r=reviews[0];
  assert.equal(r.status,'draft');
  assert.equal(r.resolution,null);
  assert.equal(r.reviewedAt,null);
  assert.equal(r.usageScope,'husbandry_decision');
  assert.deepEqual(r.proposedValue,{mode:c.mode,minimumGroupSize:c.min});
  if(c.id==='sp_0106') assert.ok(r.conflictNotes.some(x=>x.includes('NO DEFINED SOCIAL SYSTEM')),'must preserve independent FWS uncertainty vs source minimum 2');
  if(c.id==='sp_0134') assert.ok(r.conflictNotes.some(x=>x.includes('5+')&&x.includes('6+')&&x.includes('8+')),'reviewer must see independent minimum disagreement');
  if(c.id==='sp_0472') assert.ok(r.conflictNotes.some(x=>x.includes('reference-only')&&x.includes('Seriously Fish')),'reviewer must not ingest restricted corroboration');
  assert.equal(r.confidence,'low');
  assert.deepEqual(r.citationIds,[c.citation]);
  assert.ok(r.conflictNotes.some(x=>x.toLowerCase().includes('editorial')),'must explicitly label editor-derived advice, not science');
  assert.ok(r.conflictNotes.some(x=>x.includes('HTTP 429')),'missing raw HTML receipt blocks final source approval');
  const registered=getCatalogReviewSourceCandidates(c.id).filter(x=>x.id===c.citation);
  assert.equal(registered.length,1);
  assert.equal(registered[0].sourceType,'curated_husbandry');
  assert.equal(registered[0].reviewStatus,'draft');
  assert.equal(registered[0].url,c.url);
  assert.equal(catalogContentVerifiedSourceIds.has(c.citation),false);
  assert.equal(getApprovedCatalogFieldReviews(c.id).some(x=>x.field==='social_behavior'),false);
  const before=JSON.stringify(profile);
  assert.ok(profile);
  const domainProfile=speciesProfileFromFish(profile);
  const reviewed=applyApprovedCatalogFieldReviews(domainProfile);
  assert.equal(reviewed.socialMode,domainProfile.socialMode,'draft social mode must not affect live profile');
  assert.equal(reviewed.minimumGroupSize,domainProfile.minimumGroupSize,'draft minimum group must not affect live profile');
  assert.equal(JSON.stringify(profile),before,'review cannot mutate catalog record');
}
const triage=buildM2FieldGapTriage();
assert.equal(triage.length,95);
assert.equal(triage.filter(x=>x.lane==='NEW_SOURCE_DISCOVERY').length,61);
assert.equal(triage.filter(x=>x.lane==='REVIEWED_UNKNOWN_SCOPE_REPAIR').length,25);
assert.equal(triage.filter(x=>x.lane==='EXISTING_DRAFT_REVIEWER').length,9);
for(const c of openRows) assert.equal(triage.find(x=>x.speciesId===c.id && x.field==='social_behavior')?.lane,'EXISTING_DRAFT_REVIEWER');
assert.equal(triage.find(x=>x.speciesId==='sp_0106' && x.field==='territoriality')?.lane,'NEW_SOURCE_DISCOVERY');
assert.equal(triage.find(x=>x.speciesId==='sp_0472' && x.field==='territoriality')?.lane,'NEW_SOURCE_DISCOVERY');
assert.equal(getCatalogFieldReviews('sp_0473').filter(x=>x.field==='social_behavior').length,1,'existing TankmateChecker draft still present');
const inbox=readCompatibilityFieldReviewInbox();
assert.equal(inbox.taskId,'research-review-6a61099631b78e794b23');
assert.equal(inbox.sources.length,2,'original glasscatfish PDFs untouched');
assert.equal(inbox.approvalEnabled,false);
console.log('AQUA_M2_OPEN_CC0_BULK_EXACT_HUSBANDRY_BATCH_PASS 3 exact editorial care facts; 61 noReview 25 unknown 9 draft; 95 still unready; no false reviewed/PairRule');
