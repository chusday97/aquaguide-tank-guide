#!/usr/bin/env node
// Aqua M2 source-only record audit. Facts are transcribed from individually inspected
// exact-species pages; provenance is a live page link, NOT a licensed bulk dataset.
// No original passage copying, no field authority, no paid reviewer requests.
import assert from 'node:assert/strict';
import {readFileSync,writeFileSync,createReadStream} from 'node:fs';
import {createHash} from 'node:crypto';
const input='evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.json';
const target='evaluation/product/aqua-m2-19-exact-numeric-source-claims-20261129.json';
const csv='evaluation/product/aqua-m2-19-exact-numeric-source-claims-20261129.csv';
const read=p=>JSON.parse(readFileSync(p,'utf8'));
const sha=p=>createHash('sha256').update(readFileSync(p)).digest('hex');
const base=read(input);
const targetFields=new Set(['temperature','ph','tank_size']);
const slots=base.rows.filter(r=>targetFields.has(r.field));
assert.equal(slots.length,19);
const keys=new Set(slots.map(r=>r.fieldKey));
assert.equal(keys.size,19);
const byName=new Map();
for(const row of slots) {
  const k=row.scientificName;
  if(!byName.has(k))byName.set(k,new Set());
  byName.get(k).add(row.speciesId);
}
assert.equal(byName.size,12);
const make=(speciesId,field,sourceName,url,values,unit,context,licenseStatus,independenceNote='')=>({
  speciesId,field,fieldKey:speciesId+'/'+field,sourceName,originalPage:url,
  publisherFileSha256:null,originalPageTextBytesStored:false,
  recordOrigin:'LIVE_EXACT_SPECIES_PAGE_REVIEWED_2026_11_29',
  unit,values,context,licenseStatus,commercialReuseVerified:false,
  sourceClaimAcceptedAsHusbandryRecommendation:false,
  reviewerReady:false,fieldAuthorityApproved:false,independenceNote
});
const claims=[
  make('sp_0040','temperature','Lotix Nature','https://lotixnature.org/zh/species/cobitis-sinensis',{min:18,max:26},'°C','General care-page temperature, provenance not supplied for record','PAGE_CONTENT_LICENSE_NOT_VERIFIED'),
  make('sp_0040','temperature','Aquarist Atlas','https://www.aquaristatlas.com/loaches/cobitis-sinensis/',{min:5,max:23},'°C','Broad species tolerance in atlas; narrower preferred 15–20°C described separately','COPYRIGHTED_ATLAS_COMMERCIAL_REUSE_REQUIRES_PERMISSION'),
  make('sp_0040','ph','Lotix Nature','https://lotixnature.org/zh/species/cobitis-sinensis',{min:6.5,max:7.5},'pH','Care-page range, primary support and copyright grant unverified','PAGE_CONTENT_LICENSE_NOT_VERIFIED'),
  make('sp_0040','ph','Aquarist Atlas','https://www.aquaristatlas.com/loaches/cobitis-sinensis/',{min:6.5,max:7.5},'pH','Care-page claim, original source-level permission unverified','COPYRIGHTED_ATLAS_COMMERCIAL_REUSE_REQUIRES_PERMISSION'),
  make('sp_0040','tank_size','Lotix Nature','https://lotixnature.org/zh/species/cobitis-sinensis',{min:153},'L','Single 153 L claim, unusual precision; no independently verified husbandry derivation','PAGE_CONTENT_LICENSE_NOT_VERIFIED'),
  make('sp_0039','tank_size','The Fish Barn','https://thefishbarn.co.uk/product/pseudogastromyzon-fangi/',{min:75},'L','Small-group retail care suggestion; original record rights not granted','PROPRIETARY_RETAIL_PAGE_NO_BULK_LICENSE'),
  make('sp_0039','tank_size','FishieTales','https://fishietales.com/products/pseudogastromyzon-fangi-fang-s-hillstream-loach-5-6-cm',{min:20,max:30},'US gal','Retail guidance for a small group; a 20–30 gallon recommendation band, not a single certified minimum','PROPRIETARY_RETAIL_PAGE_NO_BULK_LICENSE'),
  make('sp_0186','tank_size','Fishy Friends','https://www.fishyfriends.ca/saltwater/threadfin-butterflyfish-chaetodon-auriga',{min:100},'US gal','Care guide adult marine species, 100 gallons described as minimum','ALL_RIGHTS_RESERVED_WEBSITE_CONTENT'),
  make('sp_0186','tank_size','AquaInfo narrative','https://aquainfo.nl/en/article/chaetodon-auriga-threadfin-butterflyfish/',{min:110},'US gal','Article prose declares 110 gallon minimum','PROPRIETARY_EDITORIAL_RIGHTS_UNVERIFIED','Same website structured field says 500 L'),
  make('sp_0186','tank_size','AquaInfo structured field','https://aquainfo.nl/en/article/chaetodon-auriga-threadfin-butterflyfish/',{min:500},'L','Species record Minimum volume in liter = 500; differs from same-page 110 gallons','PROPRIETARY_STRUCTURED_RECORD_RIGHTS_UNVERIFIED','Same source prose says 110 gallons'),
  make('sp_0186','ph','Fishy Friends','https://www.fishyfriends.ca/saltwater/threadfin-butterflyfish-chaetodon-auriga',{min:8.1,max:8.4},'pH','General marine captive care advice; no publisher source-to-field or legal grant','ALL_RIGHTS_RESERVED_WEBSITE_CONTENT'),
  make('sp_0452','ph','Roux et al. 2021 original Wiley page','https://onlinelibrary.wiley.com/doi/10.1002/jez.b.23028',{min:8,max:8.5},'pH','Laboratory breeding-pair husbandry conditions only, not universal home-aquarium tolerance','OPEN_ACCESS_NOT_EQUAL_CC_BY_LICENSE','Independent original publication; rights/record scope require independent review'),
  make('sp_0452','ph','Reef Network secondary care guide','https://reefnetwork.com/ocellaris-clownfish-amphiprion-ocellaris/',{min:8,max:8.5},'pH','Secondary citation to Roux 2021 laboratory reproduction system','ALL_RIGHTS_RESERVED_WEBSITE_CONTENT','Not an independent corroborating source for the same Roux 2021 claim'),
];
assert.equal(claims.length,13);
assert.ok(claims.every(x=>keys.has(x.fieldKey)));
const valuesEqual=(a,b)=>JSON.stringify(a)===JSON.stringify(b);
const fishbaseExactNames=['Acrossocheilus fasciatus','Amphiprion ocellaris','Aphyocypris chinensis',
 'Chaetodon auriga','Channa diplogramma','Cobitis sinensis','Opsariichthys bidens',
 'Paracanthurus hepatus','Pomacanthus annularis','Pseudogastromyzon fangi','Zacco platypus'];
const fishbaseMiss=['Pseudobagrus fulvidraco'];
assert.equal(fishbaseExactNames.length+fishbaseMiss.length,byName.size);
const rowResults=slots.map(r=>{
 const c=claims.filter(v=>v.fieldKey===r.fieldKey);
 const statuses=[];
 if(r.identityCrossRecordHold)statuses.push('DUPLICATE_SCIENTIFIC_NAME_IDENTITY_HOLD');
 if(!c.length)statuses.push('NO_NUMERIC_PAGE_CLAIM_VERIFIED_IN_THIS_PASS');
 else statuses.push('EXACT_SPECIES_NUMERIC_SOURCE_LEAD_RIGHTS_AND_SCIENCE_HOLD');
 if(r.fieldKey==='sp_0040/temperature')statuses.push('TEMPERATURE_RANGE_CONTEXT_DIVERGENCE_18_26_VS_5_23');
 if(r.fieldKey==='sp_0186/tank_size')statuses.push('CROSS_SOURCE_100_VS_110_GAL_AND_WITHIN_PAGE_110_GAL_VS_500_L');
 if(r.fieldKey==='sp_0039/tank_size')statuses.push('MINIMUM_VS_RECOMMENDATION_BAND_75_L_VS_20_30_US_GAL');
 if(r.fieldKey==='sp_0452/ph')statuses.push('LAB_BREEDING_PAIR_ONLY_NOT_GENERAL_HUSBANDRY_RANGE');
 if(r.fieldKey==='sp_0040/tank_size')statuses.push('UNEXPLAINED_PRECISE_SINGLE_VALUE_153_L');
 return {fieldKey:r.fieldKey,speciesId:r.speciesId,scientificName:r.scientificName,
  field:r.field,existingReviewLane:r.existingReviewLane,
  sourceClaimCount:c.length,claims:c,dispositions:statuses,
  maySendToOriginalReviewer:false,commercialRecordRightsVerified:false,scientificApplicabilityVerified:false,
  finalFieldAuthorityApproved:false,positivePairRuleAllowed:false};
});
const withLeads=rowResults.filter(r=>r.sourceClaimCount);
const flags=rowResults.filter(r=>r.dispositions.some(x=>x.includes('VS_')||x.includes('CONTEXT_DIVERGENCE')||x.includes('LAB_')||x.includes('SINGLE_VALUE')));
const report={schemaVersion:1,kind:'AQUA_M2_19_EXACT_NUMERIC_SOURCE_CLAIMS_INTERNAL_HOLD',
 asOf:'2026-11-29',baseline:{report:input,sha256:sha(input),totalDirectMissing:95},
 summary:{targetSlots:19,uniqueScientificNames:12,uniqueCatalogIds:13,exactSourceClaims:claims.length,
   targetSlotsWithExactPageNumericClaims:withLeads.length,
   targetSlotsWithoutAnyExactPageNumericClaim:slots.length-withLeads.length,
   sourceClaimsWithCommercialReuseProof:0,
   qualifiedForOriginalReviewer:0,
   newlyApprovedFieldCount:0,remaining19Unready:19,remaining95Unready:95,
   referenceNoncommercialFishBaseExactSpeciesRows:11,referenceNoncommercialFishBaseUnmatchedScientificNames:1,
   recordedConflictOrScopeWarnings:flags.length,paidModelCalls:0,productionWrites:0},
 sourceAudit:{fishbase:'fb/v24.07 CC-BY-NC-4.0; local original parquet 11/12 exact target scientific names; species.parquet has no pH, aquarium-temperature, or minimum-tank-size field. No commercial transfer or stock threshold.',
   fishbaseUnmatchedName:fishbaseMiss,
   proprietarySources:'Observed individual factual claims only, no website-wide copying, no claim that photo CC licences cover website care data',
   originalPublisherNote:'Roux et al. 2021 scientific publication is open access; exact CC BY licence and original-page bytes are not established in this batch; laboratory breeding-pair range is not universal stocking advice.'},
 rows:rowResults,exceptions:{duplicateScientificNameIds:base.distinctNameMultiIdRisk,
   existingChannaTankVolumeDisagreement:'sp_0198/tank_size: 500 versus 3000 L existing discrepancy; original evidence not revalidated; no selection'},
 nextGate:'Obtain legitimately commercially reusable publisher record bytes, exact source passage and independent science+rights scope for any candidate, then submit through original Reviewer. Research-only or proprietary fact leads cannot bypass this.'};
assert.equal(report.summary.targetSlotsWithExactPageNumericClaims,7);
assert.equal(report.summary.targetSlotsWithoutAnyExactPageNumericClaim,12);
assert.equal(new Set(withLeads.map(x=>x.speciesId)).size,4);
const header=['fieldKey','scientificName','field','originalPage','publisher','numericValues','unit','applicability','rights','scopeWarnings','canReview','approved'];
const escape=s=>'"'+String(s??'').replaceAll('"','""')+'"';
const csvRows=[header.map(escape).join(',')];
for(const r of rowResults){
 if(!r.claims.length){csvRows.push([r.fieldKey,r.scientificName,r.field,'','NO_EXACT_NUMERIC_CLAIM','','','', 'MISSING_SOURCE',r.dispositions.join(';'),false,false].map(escape).join(','));continue;}
 for(const c of r.claims){
  csvRows.push([r.fieldKey,r.scientificName,r.field,c.originalPage,c.sourceName,JSON.stringify(c.values),c.unit,c.context,c.licenseStatus,r.dispositions.join(';'),false,false].map(escape).join(','));
 }
}
writeFileSync(target,JSON.stringify(report,null,2)+'\n');
writeFileSync(csv,csvRows.join('\n')+'\n');
console.log('AQUA_M2_19_EXACT_SOURCE_NUMERIC_CLAIMS_PASS',JSON.stringify(report.summary));
console.log('FILES',target,csv,'expandedRows',csvRows.length-1);
