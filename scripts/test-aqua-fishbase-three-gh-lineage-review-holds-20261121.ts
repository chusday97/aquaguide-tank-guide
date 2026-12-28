import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { fishData } from '../src/data/fishData';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getPositiveCompatibilityProofGaps } from '../src/services/compatibility/compatibility-positive-proof-gate';

const file = 'evaluation/product/aqua-fishbase-three-gh-source-lineage-20261121.json';
const data = JSON.parse(readFileSync(file,'utf8'));
assert.equal(data.schemaVersion,1);
assert.equal(data.results.length,3);
assert.equal(data.summary.exactSpecies,3);
assert.equal(data.summary.sourceHtml200,3);
assert.equal(data.summary.sourceHtmlSha256,3);
assert.equal(data.summary.versionedStocksRecordMatches,3);
assert.equal(data.summary.hardnessRefNoResolved,3);
assert.equal(data.summary.referenceBooksIdentified,3);
assert.equal(data.summary.originalBookPageAccessible,0);
assert.equal(data.summary.approvedForLongTermHusbandry,0);
assert.equal(data.summary.reviewedRuntimeFieldPromotions,0);
assert.equal(data.summary.approvedPositivePairRules,0);
assert.equal(data.summary.productionWrites,0);
assert.equal(data.sourceLicense.license,'CC BY-NC 4.0');
assert.equal(data.sourceLicense.noncommercialReuseAllowedWithAttributionAndSourceLink,true);
assert.equal(data.sourceLicense.commercialReuseAllowed,false);
assert.equal(data.sourceLicense.imagesAndOriginalBooksIncludedInReuse,false);
assert.equal(data.sourceLicense.officialSite.httpStatus,200);
assert.match(data.sourceLicense.officialSite.sha256Html,/^[a-f0-9]{64}$/);
assert.equal(data.noBulkMirror,true);
assert.equal(data.noFullPageBodiesPersisted,true);

const expected = new Map([
  ['sp_0013',{binomial:'Otocinclus vittatus',range:[2,18],ref:2059,year:1991,tempRef:2059}],
  ['sp_0451',{binomial:'Astronotus ocellatus',range:[5,19],ref:30491,year:1992,tempRef:1672}],
  ['sp_0475',{binomial:'Rhodeus ocellatus',range:[10,15],ref:2060,year:1985,tempRef:2060}],
]);
assert.equal(new Set(data.results.map((x:any)=>x.catalogSpeciesId)).size,3);
for (const row of data.results) {
  const expectedRow = expected.get(row.catalogSpeciesId);
  assert(expectedRow,'unexpected new species in a frozen science review cohort');
  const fish = fishData.find(f=>f.id===row.catalogSpeciesId);
  assert(fish);
  assert.equal(fish.scientificName,expectedRow.binomial);
  assert.equal(row.scientificName,expectedRow.binomial);
  assert.deepEqual([row.field.min,row.field.max],expectedRow.range);
  assert.equal(row.field.unit,'degrees_German_hardness_dH');
  assert.equal(row.field.referenceNo,expectedRow.ref);
  assert.equal(row.field.originalReference.refNo,expectedRow.ref);
  assert.equal(row.field.originalReference.year,expectedRow.year);
  assert.equal(row.field.temperatureReferenceNo,expectedRow.tempRef);
  assert.match(row.field.originalReference.title,/Aquarien|Aquarium/i);
  assert.equal(row.sourceWebsitePage.httpStatus,200);
  assert(row.sourceWebsitePage.bytes>10000);
  assert(row.sourceWebsitePage.url.startsWith('https://www.fishbase.se/summary/'));
  assert.match(row.sourceWebsitePage.sha256Html,/^[a-f0-9]{64}$/);
  assert.equal(row.bibliographyStatus,'REFERENCE_ID_IDENTIFIED_BUT_ORIGINAL_BOOK_PAGE_NOT_CHECKED');
  assert.equal(row.publishAsAquariumSuitabilityGH,false);
  assert.equal(row.addAsReviewedCompatibilityGH,false);
  assert.equal(row.positivePairRuleGranted,false);
  assert.match(row.fieldReviewerStatus,/^HOLD_/);
  for(const name of ['species','refrens']){
    const path = 'evaluation/product/source-samples-20261118/fishbase-noncommercial-fb-v24.07/'+name+'.parquet';
    const raw=readFileSync(path);
    const digest=createHash('sha256').update(raw).digest('hex');
    assert.equal(row.sourceSnapshotFileSha256[name],digest,'versioned source content unexpectedly changed');
  }
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish);
  assert(!knowledge?.environment?.hardnessDgh,
    'FishBase environmental provenance must not silently become reviewed husbandry GH');
}
const pair = [
  fishData.find(f=>f.id==='sp_0013')!,
  fishData.find(f=>f.id==='sp_0475')!,
];
assert(getPositiveCompatibilityProofGaps(pair).some((x:any)=>x.code==='positive_pair_direct_evidence_missing'));
console.log('AQUA_FISHBASE_3_DH_FIELD_BOOK_REF_LICENSE_AND_REVIEW_HOLD_PASS',
  JSON.stringify({sourcePages:3,sourceShas:3,exactRefIds:3,
    noncommercialSiteRights:'CC_BY_NC_4_WITH_ATTRIBUTION_LINK',
    bookPagesExamined:0,publishedGH:0,positivePairs:0}));
