import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import type { Aquarium } from '../src/types';
import {
  getCatalogFieldReviews, getApprovedCatalogFieldReviews,
  catalogContentVerifiedSourceIds, isCatalogFieldReviewValueValid,
} from '../src/data/catalogFieldReviews';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { getCompatibilitySpeciesOverview, getCompatibilitySharedWaterConditions } from '../src/services/compatibility/compatibility-species-overview.service';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';

const snapshot = JSON.parse(readFileSync(
  'evaluation/product/aqua-m2-open-licensed-308-20261130/tankmate-manifest.json', 'utf8',
));
const id = 'sp_0432', sourceId = 'm2-tankmatechecker-2026-paracheirodon-axelrodi-household-ph';
const match = snapshot.rows.find((row: any) => row.catalog_key === id);
assert.ok(match);
assert.equal(match.scientific_name, 'Paracheirodon axelrodi');
assert.equal(match.raw_row.sourcePageSha256,
  'ae05ed28291cac1eda80db55016c8b54281da01341d360175890e7a870c88a8b');
assert.deepEqual([match.raw_row.fieldCandidates.ph.min, match.raw_row.fieldCandidates.ph.max], [4.6, 7]);
assert.equal(snapshot.licenseSpdx, 'CC-BY-4.0');
assert.equal(snapshot.rightsVerified, false, 'Site CC BY cannot supersede upstream rights clearance');
assert.equal(snapshot.authorizedUse, 'unverified');
const source = getCatalogReviewSourceCandidates(id).find(x => x.id === sourceId);
assert.ok(source, 'Candidate must be reachable in ORIGINAL source-review queue');
assert.equal(source.reviewStatus, 'draft');
assert.equal(source.sourceType, 'curated_husbandry');
assert.equal(source.url, match.raw_row.sourceUri);
const reviews = getCatalogFieldReviews(id).filter(x => x.field === 'ph' && x.citationIds.includes(sourceId));
assert.equal(reviews.length, 1);
const candidate = reviews[0];
assert.equal(candidate.usageScope, 'husbandry_decision');
assert.deepEqual(candidate.proposedValue, {min:4.6,max:7});
assert.equal(candidate.status, 'draft');
assert.equal(candidate.resolution, null);
assert.equal(candidate.confidence, 'low');
assert.equal(candidate.reviewedAt, null);
assert.ok(candidate.conflictNotes.some(x => x.includes('rightsVerified=false')));
assert.ok(candidate.conflictNotes.some(x => x.includes('Yes With Care')));
assert.equal(catalogContentVerifiedSourceIds.has(sourceId), false);
assert.equal(isCatalogFieldReviewValueValid(candidate), true);
assert.equal(getApprovedCatalogFieldReviews(id).some(x => x.citationIds.includes(sourceId)), false);
const pick=(sid: string)=>{
  const fish=fishData.find(x=>x.id===sid);
  assert.ok(fish);
  return fish;
};
const cardinal=pick('sp_0432'),panda=pick('sp_0443');
const reviewed=getCompatibilitySpeciesOverview(cardinal);
assert.deepEqual(reviewed.reviewedRanges.ph,{min:4,max:6},
  'Draft must not replace reviewed pH or silently grant positive compatibility');
const shared=getCompatibilitySharedWaterConditions([reviewed,getCompatibilitySpeciesOverview(panda)]);
assert.equal(shared.find(x=>x.key==='ph')?.status,'boundary_only');
const tank: Aquarium = {
  id:'qa-no-db-write',name:'QA',fishes:[],waterType:'Freshwater',targetTemperature:'24',
  dimensions:{length:'120',width:'45',height:'45'},
};
const d=evaluateCompatibilityDecision({tank,items:[
  {species:cardinal,quantity:8,origin:'existing'},
  {species:panda,quantity:6,origin:'candidate'},
]});
assert.equal(d.status,'caution');
assert.ok(d.warningRules.some(x=>x.code==='ph_range_edge_overlap'));
assert.ok(getCatalogIdentityBoundary('sp_0021'));
assert.equal(snapshot.rows.some((x:any)=>x.catalog_key==='sp_0021'),false,
  'Commercial mini parrot variant cannot be matched as a base species');
assert.equal(snapshot.rows.some((x:any)=>x.catalog_key==='sp_0433'),false,
  'Petitella bleheri cannot provide source authority for Petitella rhodostoma');
console.log('AQUA_HOME_CARDINAL_EXISTING_REVIEWER_DRAFT_SAFETY_PASS',JSON.stringify({
 id,sourceId,pendingRange:[4.6,7],reviewedRangeUnchanged:[4,6],
 realVerdictUnchanged:d.status,sourceAccess:'existing_Reviewer',
 scientificApprovals:0,rightsApproved:false,fishPairApprovals:0,
 miniParrotIdentityHeld:true,rummyWrongTaxonRejected:true,
}));
