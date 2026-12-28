/** Aqua DATASET-FIRST read-only acceptance. All 308 fish are
 * accounted for; exact COL match is taxonomy ONLY, variants HOLD.
 * This test NEVER certifies any husbandry/compatibility statement. */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import {fishData} from '../src/data/fishData';
import {getLifeType} from '../src/modules/species/species.service';
import {getCatalogIdentityBoundary} from '../src/data/catalogIdentityBoundaries';
import {classifyAquaDatasetScientificName,
 parseAquaGbifColTaxonResponse}
 from '../src/services/compatibility/gbif-col-v2-dataset.service';

const read=(path:string)=>JSON.parse(readFileSync(path,'utf8'));
const output=read('evaluation/product/aqua-dataset-first-gbif-col-xr-all-308-20261118.json');
const cached=read('evaluation/product/aqua-dataset-first-gbif-col-xr-cache-20261118.json');
const sample=read('evaluation/product/aqua-dataset-first-gbif-col-xr-pilot-30-20261118.json');
const eligible=fishData.filter(x=>getLifeType(x)==='fish');
assert.equal(output.summary.eligibleFishCatalog,308);
assert.equal(output.summary.wholeCatalog,486);
assert.equal(output.summary.matchedRows,308);
assert.equal(output.rows.length,eligible.length);
assert.equal(new Set(output.rows.map((r:any)=>r.aquaSpeciesId)).size,308);
assert.ok(sample.rows.length===30);
assert.ok(output.summary.strictExactSpeciesTaxonCandidates>90,
 'real data queries must be present, not fabricated tests');
assert.equal(output.summary.currentAuthorityCatalogMutations,0);
assert.equal(output.summary.reviewedHusbandryFieldsAdded,0);
assert.equal(output.summary.directMixedPairPermissionsAdded,0);
assert.equal(output.details.noLLMCalls,true);
assert.equal(output.details.noPublisherArticleScraping,true);
assert.equal(output.licenseAndCapabilityRegistry.FISHBASE_R_FISHBASE_5.canCommerciallyCopyIntoAqua,
 'NO_WITHOUT_SEPARATE_AUTHORIZATION');
assert.equal(output.licenseAndCapabilityRegistry.SERIOUSLY_FISH_LICENSED_FEED.status,
 'REQUEST_LICENCE_FIRST_NO_SCRAPE_OR_ARTICLE_EXTRACTION');
const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
for(const [name,row] of Object.entries(cached) as Array<[string,any]>){
 assert.equal(typeof row.rawResponseText,'string');
 assert.equal(hash(row.rawResponseText),row.responseSha256,
  'taxonomic API responses are content-addressed, no handwritten source facts');
 const reParsed=parseAquaGbifColTaxonResponse(name,JSON.parse(row.rawResponseText));
 assert.deepEqual(reParsed,row.parsed,'snapshot parser must reproduce verified metadata');
 assert.match(row.url,/^https:\/\/api\.gbif\.org\/v2\/species\/match\?/u);
 assert.match(row.url,/checklistKey=7ddf754f/u);
}
for(const item of output.rows){
 const original=eligible.find(f=>f.id===item.aquaSpeciesId);
 assert.ok(original);
 assert.equal(item.scientificName,original.scientificName);
 assert.equal(item.noCatalogIdentityOverwrite,true);
 assert.equal(item.noReviewedFieldPromotion,true);
 assert.equal(item.noCompatibilityAuthorization,true);
 assert.equal(item.candidateMetadataUseOnly,true);
 assert.equal(item.existingIdentityHold,Boolean(getCatalogIdentityBoundary(item.aquaSpeciesId)));
 const nameClass=classifyAquaDatasetScientificName(item.scientificName);
 if(nameClass.status!=='binomial'||item.existingIdentityHold){
  assert.equal(item.disposition,'identity_hold');
  if(nameClass.status!=='binomial')assert.equal(item.gbifCol,null);
  // An exact-binomial catalog key can itself be identity-held for other
  // scientific reasons; GBIF taxon metadata is only a candidate in that case.
  if(item.baseTaxonHint){
   assert.equal(item.baseTaxonHint.variantIdentityProven,false);
   assert.equal(item.baseTaxonHint.speciesTraitsInheritable,false);
   assert.equal(item.baseTaxonHint.compatibilityAutoApproval,false);
   assert.ok(item.baseTaxonHint.sourceUrl.startsWith('https://www.gbif.org/taxon/'));
  }
 }
 if(item.disposition==='exact_taxon_candidate'){
  assert.equal(item.gbifCol.status,'exact_species_taxon');
  assert.equal(item.gbifCol.canonicalName.toLowerCase(),item.scientificName.toLowerCase());
  assert.equal(item.gbifCol.acceptedRank,'SPECIES');
  assert.equal(item.gbifCol.acceptedStatus,'ACCEPTED');
  assert.equal(item.gbifCol.husbandryTraitsVerified,false);
  assert.equal(item.gbifCol.directPairCompatibilityVerified,false);
  assert.ok(item.originalApiResponseSha256);
  assert.ok(cached[item.scientificName]);
 }
}
for(const id of ['sp_0016','sp_0021']){
 const variant=output.rows.find((r:any)=>r.aquaSpeciesId===id);
 assert.ok(variant&&variant.disposition==='identity_hold',
  'Gold Ram and commercial parrot strains may never inherit identity from match');
}
for(const id of ['sp_0017','sp_0436']){
 const species=output.rows.find((r:any)=>r.aquaSpeciesId===id);
 assert.equal(species?.disposition,'exact_taxon_candidate');
}
console.log('AQUA_DATASET_FIRST_COMPLETE_308_GBIF_COL_V2_CACHE_SHA_LICENSE_HOLDS_PASS',
 JSON.stringify({fullFish:output.rows.length,
 exactTaxonCandidates:output.summary.strictExactSpeciesTaxonCandidates,
 variantIdentityHolds:output.summary.existingIdentityOrVariantHolds,
 taxonomyReview:output.summary.taxonomyManualReview,
 baseOnlyNotVariantApproved:output.summary.baseOnlyHintsWithoutVariantPromotion,
 apiEntries:Object.keys(cached).length,
 husbandryFactsPromoted:0}));
