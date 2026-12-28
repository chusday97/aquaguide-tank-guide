#!/usr/bin/env node
// Aqua M2: license-aware source triage for the EXISTING 95-field denominator.
// This is a source-only report, not a Reviewer dispatch, field approval, or runtime import.
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';

const INPUT = 'evaluation/product/aqua-m2-95-licensed-source-match-batch-20261129.json';
const REVIEWER = 'evaluation/product/aqua-m2-full-308-existing-reviewer-batch-20261128.json';
const OUTPUT = 'evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.json';
const CSV = 'evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.csv';
const sha = bytes => createHash('sha256').update(bytes).digest('hex');
const read = path => JSON.parse(readFileSync(path, 'utf8'));
const base = read(INPUT);
const reviewer = read(REVIEWER);
assert.equal(base.rows.length, 95);
assert.equal(base.summary.uniqueSpecies, 39);
assert.equal(reviewer.independentReviewerWork.length, 1);
assert.equal(reviewer.independentReviewerWork[0].speciesId, 'sp_0458');
assert.equal(reviewer.independentReviewerWork[0].field, 'social_behavior');

const germanSourcePage = 'https://tierschutz.hessen.de/sites/tierschutz.hessen.de/files/2022-11/gutachten_ueber_die_anforderung_an_die_haltung_v.zierfischen_suesswasser_v.30.12.1998_-_120710.pdf';
const BMELF = new Map([
  ['sp_0132', 10130], ['sp_0134', 22673], ['sp_0467', 10658],
  ['sp_0470', 10654], ['sp_0471', 10664], ['sp_0472', 10716], ['sp_0473', 10750],
]);
const nameGroups = new Map();
for (const r of base.rows) {
  if (!nameGroups.has(r.scientificName)) nameGroups.set(r.scientificName, new Set());
  nameGroups.get(r.scientificName).add(r.speciesId);
}
const ambiguousNameGroups = [...nameGroups.entries()]
  .filter(([, ids]) => ids.size > 1)
  .map(([scientificName, ids]) => {
    const speciesIds = [...ids].sort();
    return { scientificName, speciesIds,
      affectedFieldSlots: base.rows.filter(r => speciesIds.includes(r.speciesId)).length,
      disposition: 'DO_NOT_AUTO_JOIN_OR_CROSS_APPROVE_BY_SCIENTIFIC_NAME',
      next: 'Resolve identity and variant boundaries with original CatalogIdentity review before a source claim is copied to both IDs' };
  }).sort((a,b) => a.scientificName.localeCompare(b.scientificName));
assert.deepEqual(ambiguousNameGroups.map(x => x.scientificName).sort(),
  ['Opsariichthys bidens','Semaprochilodus insignis','Sphaerichthys osphromenoides'].sort());

const sources = [
  { name:'FishTraits / Open Traits Network', url:'https://opentraits.org/datasets/fish-traits.html',
    licenseClaim:'CC-BY (dataset registry)', licenseEvidenceUrl:'https://opentraits.org/datasets/fish-traits.html',
    scope:'809 US freshwater fish species; ecology, diet guilds, temperature tolerance and habitat; no aquarium stocking instructions',
    status:'RESEARCH_ONLY_EXACT_39_TAXA_RECORDS_NOT_OBTAINED',
    eligible95FieldClaims:0, decision:'No matching taxonomy and exact-value files verified; do not derive a household predation or temperature decision' },
  { name:'Fishes of Australia (Museums Victoria/OzFishNet)', url:'https://fishesofaustralia.net.au/home/rights',
    licenseClaim:'CC BY 3.0 Australia for site content unless otherwise indicated; third-party photos have separate rights',
    licenseEvidenceUrl:'https://fishesofaustralia.net.au/home/rights',
    scope:'Species ecology and accepted-name accounts; exact pages observed for Amphiprion ocellaris, Paracanthurus hepatus, Chaetodon auriga',
    exactPages:[{scientificName:'Amphiprion ocellaris',url:'https://fishesofaustralia.net.au/home/species/1275'},
      {scientificName:'Paracanthurus hepatus',url:'https://fishesofaustralia.net.au/home/species/2203'},
      {scientificName:'Chaetodon auriga',url:'https://fishesofaustralia.net.au/home/species/2375'}],
    status:'LICENSED_CONTEXT_ONLY_NO_EXACT_HUSBANDRY_FIELD_MATCH',
    eligible95FieldClaims:0, decision:'No named prey/predator household relation or pH/tank minimum on those species pages; do not promote field conclusions' },
  { name:'Aqua Life (aquajoy.club)', url:'https://aquajoy.club/en/terms-of-use',
    licenseClaim:'Personal noncommercial transitory viewing only under public website terms',
    licenseEvidenceUrl:'https://aquajoy.club/en/terms-of-use',
    scope:'300+ fish species profiles, but public project repository does not automatically relicense website contents',
    status:'EXCLUDED_FROM_COMMERCIAL_BULK_REUSE', eligible95FieldClaims:0,
    decision:'Do not copy profiles or structured values into commercial baseline' },
  { name:'AquariDex', url:'https://www.aquaridex.com/terms',
    licenseClaim:'Proprietary site original text/data; prohibits bots or automated copying at scale',
    licenseEvidenceUrl:'https://www.aquaridex.com/terms',scope:'Aquatic species profiles, care params',
    status:'EXCLUDED_FROM_BULK_REUSE',eligible95FieldClaims:0,decision:'No automated extraction or commercial reuse under current terms' },
  { name:'TroPhish trophic observations (Scientific Data 2025 / Zenodo)',
    url:'https://www.nature.com/articles/s41597-024-04211-1',
    licenseClaim:'Article CC BY-NC-ND 4.0; separate underlying Zenodo dataset license has not been independently established',
    licenseEvidenceUrl:'https://www.nature.com/articles/s41597-024-04211-1',
    scope:'Fish diet observations, partly integrated with FishBase; not household predation safety',
    status:'NONCOMMERCIAL_OR_UNVERIFIED_DATASET_RIGHTS_HOLD',eligible95FieldClaims:0,
    decision:'Do not infer named aquarium prey risks, or treat article license as license for dataset' },
  { name:'Aquareap', url:'https://aquareap.com/',
    licenseClaim:'Species API available; commercial data redistribution grant not verified',
    licenseEvidenceUrl:null, scope:'Aquarium profiles and water ranges; no confirmed reuse license for those values',
    status:'HOLD_COMMERCIAL_RIGHTS',eligible95FieldClaims:0,decision:'Request or verify actual data record rights before import' },
  { name:'Aquarium Compass', url:'https://aquariumcompass.com/dataset',
    licenseClaim:'Public JSON download advertised; explicit commercial redistribution licence not verified',
    licenseEvidenceUrl:null, scope:'75 reviewed aquarium profile records with tank and water parameters',
    status:'HOLD_COMMERCIAL_RIGHTS',eligible95FieldClaims:0,decision:'Public download does not establish commercial redistribution rights' },
  { name:'ITIS (USGS), species taxonomy', url:'https://doi.org/10.5066/F7KH0KBK',
    licenseClaim:'CC0 (US public taxonomic records)', licenseEvidenceUrl:'https://allaboutfish.org/en/directory/sources/',
    scope:'Accepted species names, synonyms; identity-only separate review',
    status:'IDENTITY_ONLY_NO_HUSBANDRY_FIELD',eligible95FieldClaims:0,decision:'May support identity bridge after exact taxonomy checks; never generate stocking thresholds' },
];
const rows = base.rows.map(row => {
  const existing = base.candidates.filter(c => c.speciesId === row.speciesId && c.field === row.field);
  const clues = existing.map(c => ({
    sourceName:'TankmateChecker', sourceId:c.sourceId,
    exactSpeciesPage:c.sourcePage,
    originalValue:c.candidateValue,license:'CC-BY-4.0 (site-owned table)',
    licenseEvidenceUrl:base.candidateSource.licenseEvidence,
    applicability:c.applicability,
    route:'COMMERCIAL_CLAIM_UPSTREAM_RIGHTS_AND_SCIENTIFIC_SCOPE_PENDING',
    approved:false }));
  if (row.field === 'social_behavior' && BMELF.has(row.speciesId)) {
    const code = BMELF.get(row.speciesId);
    clues.push({sourceName:'FishBase historical BMELF 1998 trace',
      sourceId:'fishbase-fb-v24.07-bmelf51539-'+code,
      exactSpeciesPage:'https://www.fishbase.se/summary/'+code,
      sourceUnderlyingOriginal:germanSourcePage, originalValue:null,
      sourceObservation:'1998 qualitative gregarious classification; FishBase notes are not independently authorized 2026 husbandry minimums',
      license:'CC-BY-NC-4.0 FishBase snapshot (noncommercial only)',
      licenseEvidenceUrl:'https://creativecommons.org/licenses/by-nc/4.0/',
      applicability:'Historical observation only; no 2026 minimum school size or tank threshold',
      route:'NONCOMMERCIAL_HISTORICAL_SOURCE_ONLY',approved:false});
  }
  if (row.speciesId === 'sp_0458' && row.field === 'social_behavior') {
    clues.push({sourceName:'IOP Publishing / Gong 2025',
      sourceId:'m2-ccby-gong2025-kryptopterus-schooling',
      exactSpeciesPage:'https://research.aber.ac.uk/en/publications/running-on-empty-locomotor-compensation-preserves-fish-schooling-/',
      originalValue:null,license:'CC-BY-4.0 publisher PDF',
      licenseEvidenceUrl:'https://research.aber.ac.uk/en/publications/running-on-empty-locomotor-compensation-preserves-fish-schooling-/',
      applicability:'Observed shoaling experiment only; no general minimum stocking count',
      route:'ORIGINAL_INDEPENDENT_REVIEWER_READY_SOURCE_OBSERVATION_ONLY',approved:false});
  }
  const ambiguousGroup=ambiguousNameGroups.find(g => g.speciesIds.includes(row.speciesId));
  return {
    fieldKey:row.fieldKey,speciesId:row.speciesId,scientificName:row.scientificName,field:row.field,
    existingReviewLane:row.existingReviewLane,originalSourceCount:row.sourceCount,
    sourceCandidates:clues,sourceCandidateCount:clues.length,
    identityCrossRecordHold:Boolean(ambiguousGroup),
    relatedSpeciesIds:ambiguousGroup?.speciesIds.filter(x=>x!==row.speciesId)??[],
    candidateValuesAreUnapproved:true,
    mayPassScienceReviewAsHusbandryMinimum:false,
    formalScienceApproval:false,recordRightsApproved:false,fieldAuthorityApproved:false,
    compatiblePairRuleAllowed:false,
    nextStep:row.nextStep,
    disposition:clues.some(x=>x.route==='ORIGINAL_INDEPENDENT_REVIEWER_READY_SOURCE_OBSERVATION_ONLY')
      ? 'READY_ORIGINAL_REVIEWER_RESEARCH_OBSERVATION_ONLY'
      : clues.some(x=>x.route.startsWith('COMMERCIAL_CLAIM'))
        ? 'LICENSED_SITE_CLAIM_SCOPE_AND_UPSTREAM_HOLD'
        : clues.length
          ? 'NONCOMMERCIAL_HISTORICAL_SOURCE_ONLY'
          : 'NO_NEW_QUALIFIED_HUSBANDRY_SOURCE_IN_SCREEN'
  };
});
assert.equal(rows.length,95);
assert.equal(new Set(rows.map(r=>r.fieldKey)).size,95);
const reviewed = rows.filter(r=>r.disposition==='READY_ORIGINAL_REVIEWER_RESEARCH_OBSERVATION_ONLY');
const cited = rows.filter(r=>r.sourceCandidateCount);
const commercialCandidatePairs = rows.reduce((n,r)=>n+r.sourceCandidates.filter(c=>c.sourceName==='TankmateChecker').length,0);
const historic = rows.reduce((n,r)=>n+r.sourceCandidates.filter(c=>c.route==='NONCOMMERCIAL_HISTORICAL_SOURCE_ONLY').length,0);
assert.equal(reviewed.length,1);
assert.equal(commercialCandidatePairs,2);
assert.equal(historic,7);
assert.equal(cited.length,8);
assert.equal(ambiguousNameGroups.length,3);
assert.equal(ambiguousNameGroups.reduce((n,g)=>n+g.affectedFieldSlots,0),14);
const report={
  schemaVersion:1,kind:'AQUA_M2_95_LICENCE_FIELD_SCOPE_BULK_TRIAGE_V2',
  asOf:'2026-11-29',
  sourceInput:{previous95SourceBatch:INPUT,sha256:sha(readFileSync(INPUT)),reviewerBatch:REVIEWER},
  summary:{speciesCatalog:308,fieldGaps:95,speciesIdsWithGaps:39,uniqueScientificNamesWithGaps:nameGroups.size,
    duplicatedScientificNameGroups:ambiguousNameGroups.length,atRiskFieldSlotsIfJoinedByName:14,
    fieldBreakdown:Object.fromEntries([...new Set(rows.map(r=>r.field))].sort().map(field=>[field,rows.filter(r=>r.field===field).length])),
    existingReviewerLanes:Object.fromEntries([...new Set(rows.map(r=>r.existingReviewLane))].sort().map(lane=>[lane,rows.filter(r=>r.existingReviewLane===lane).length])),
    existingCommercialSourcePageCandidatePairs:commercialCandidatePairs,
    historicalNoncommercialSourceOnlyPairs:historic,
    originalCommercialReviewerReadyObservationTasks:reviewed.length,
    distinctGapFieldsWithTheseSourceClues:cited.length,
    otherGapFieldsWithoutNewSourceClues:rows.length-cited.length,
    newCommercialHusbandrySourceMatchesVerifiedThisPass:0,
    newPendingFieldsAddedToOriginalReview:0,
    newlyFormalApprovedFields:0,
    remainingUnreadyGapFields:95,
    modelCalls:0,cloudWrites:0,pairRuleWrites:0},
  distinctNameMultiIdRisk:ambiguousNameGroups,
  newProfessionalDataSourceScreen:sources,
  rows,
  constraints:{doNotMergeSpeciesIds:true,noCommercialImportFromNoncommercialSources:true,
    noSourceRightsExtrapolation:true,noSourceOnlyPositiveCompatibility:true,
    noReviewerDispatchWithoutSeparateFiniteAuthorization:true},
  next:['Independent scientific review for already ready commercial observation task sp_0458/social_behavior under original Reviewer with finite cost authorization',
    'For 2 TankmateChecker source claims, verify exact upstream lineage and species-level applicability; do not treat the stated 6+ as science-established stocking threshold',
    'For 7 BMELF rows, keep FishBase CC BY-NC facts private and historic; seek independent commercially usable present-day husbandry evidence',
    'For three duplicate scientific names, audit identity/variant relationship before broadcasting any source claims to both species IDs',
    'Use professional structured datasets first, but only promote exact species+field matches with actual record and commercial reuse proof'],
};
mkdirSync(dirname(OUTPUT),{recursive:true});
writeFileSync(OUTPUT,JSON.stringify(report,null,2)+'\n');
const esc = value => '"'+String(value??'').replaceAll('"','""')+'"';
const header=['speciesId','scientificName','field','existingReviewLane','disposition','sourceName','candidateValue','originalPage','license','applicability','identityCrossRecordHold','fieldAuthorityApproved','nextStep'];
const lines=[header.map(esc).join(',')];
for(const r of rows){
  const choices=r.sourceCandidates.length?r.sourceCandidates:[null];
  for(const c of choices){
    const data=[r.speciesId,r.scientificName,r.field,r.existingReviewLane,r.disposition,c?.sourceName??'NO_VERIFIED_MATCH',c?.originalValue?JSON.stringify(c.originalValue):'NOT_ESTABLISHED',c?.exactSpeciesPage??'',c?.license??'',c?.applicability??'',r.identityCrossRecordHold,r.fieldAuthorityApproved,r.nextStep];
    lines.push(data.map(esc).join(','));
  }
}
writeFileSync(CSV,lines.join('\n')+'\n');
console.log('AQUA_M2_95_PROFESSIONAL_SOURCE_SCOPE_BATCH_PASS',JSON.stringify(report.summary));
console.log('OUTPUTS',OUTPUT,CSV,'rowsCSV',lines.length-1);
