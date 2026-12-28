/**
 * Aqua M2 active scope projection. Reuses the ORIGINAL 308-fish catalog audit
 * and ORIGINAL 95-field queue; creates a 60-only priority overlay.
 * Does not edit either parent artifact, does not call any model or database.
 */
import assert from 'node:assert/strict';
import { readFileSync,writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { AQUA_M2_FOCUS_60_GROUPS,AQUA_M2_FOCUS_60_IDS,
  AQUA_M2_FOCUS_60_TARGET,AQUA_M2_CATALOG_FISH_TARGET,
  AQUA_M2_NON_FOCUS_FISH_TARGET,isAquaM2Focus60Fish } from
  '../src/data/aquaM2Focus60';

const rosterFile='evaluation/product/aqua-m2-full-308-batch-20261128.json';
const gapFile='evaluation/product/aqua-m2-95-professional-source-scope-v2-20261129.json';
const outputFile='evaluation/product/aqua-m2-focus60-review-scope-20261129.json';
const csvFile='evaluation/product/aqua-m2-focus60-review-scope-20261129.csv';
const rawR=readFileSync(rosterFile),rawG=readFileSync(gapFile);
const roster=JSON.parse(rawR.toString('utf8')).roster as any[];
const gaps=JSON.parse(rawG.toString('utf8')).rows as any[];
const sha=(x:Buffer)=>createHash('sha256').update(x).digest('hex');

assert.equal(roster.length,AQUA_M2_CATALOG_FISH_TARGET);
assert.equal(new Set(roster.map(x=>x.speciesId)).size,AQUA_M2_CATALOG_FISH_TARGET);
assert.equal(gaps.length,95);
const byId=new Map<string,any>(roster.map(x=>[x.speciesId,x]));
const groupNames=Object.entries(AQUA_M2_FOCUS_60_GROUPS);
const groupById=new Map(groupNames.flatMap(([group,ids])=>ids.map(id=>[id,group] as const)));
assert.equal(AQUA_M2_FOCUS_60_IDS.length,AQUA_M2_FOCUS_60_TARGET);
assert.equal(groupById.size,AQUA_M2_FOCUS_60_TARGET);
const selected=AQUA_M2_FOCUS_60_IDS.map(speciesId=>{
 const x=byId.get(speciesId);
 assert.ok(x,'FOCUS_SPECIES_MISSING_'+speciesId);
 const direct=gaps.filter(g=>g.speciesId===speciesId);
 const expected=(x.directUnreadyFields as string[]).slice().sort();
 assert.deepEqual(direct.map(g=>g.field).sort(),expected,
   'FOCUS_GAP_SNAPSHOT_DRIFT_'+speciesId);
 const binomial=x.scientificName.trim().split(/\s+/).slice(0,2).join(' ');
 assert.ok(binomial.split(' ').length===2,'FOCUS_BINOMIAL_INVALID_'+speciesId);
 return {speciesId,name:x.name,scientificName:x.scientificName,
  biologicalSpecies:binomial,group:groupById.get(speciesId),
  identityReadiness:x.identityReadiness,
  sourceCoreReadiness:x.genericOnboardingReady?'EXISTING_CORE_REVIEW_READY':'PENDING_SCIENCE_OR_IDENTITY',
  currentDecisionReady:Boolean(x.decisionReady),
  directUnreadyFields:direct.map(g=>g.field),
  directGapCount:direct.length,
  sourceEvidenceHasNoAutomaticPairApproval:true,
  selectedForResearchOnly:false,
  priorityForM2:true,
  grantsPositiveCompatibility:false,
  grantsAquariumAddition:false};
});
assert.equal(selected.length,60);
assert.equal(new Set(selected.map(x=>x.biologicalSpecies)).size,60,
 'VARIANT_COUNTS_MUST_NOT_REPLACE_BIOLOGICAL_SPECIES');
const paused=roster.filter(r=>!isAquaM2Focus60Fish(r.speciesId)).map(r=>({
 speciesId:r.speciesId,scientificName:r.scientificName,name:r.name,
 existingApprovedFactsPreserved:true,existingUserAquariumRecordsPreserved:true,
 futureM2NewFieldReview:'DEFERRED_248_NOT_DELETED'}));
assert.equal(paused.length,AQUA_M2_NON_FOCUS_FISH_TARGET);
const priorityGaps=gaps.filter(g=>isAquaM2Focus60Fish(g.speciesId)).map(g=>({
 fieldKey:g.fieldKey,speciesId:g.speciesId,scientificName:g.scientificName,
 field:g.field,existingReviewLane:g.existingReviewLane,
 sourceClues:g.sourceCandidateCount,
 rightsAndScienceRequireOriginalFieldAuthority:true,
 reviewerTaskNotAutoDispatched:true,
 newReviewedFieldsApproved:0
}));
const pausedGaps=gaps.filter(g=>!isAquaM2Focus60Fish(g.speciesId));
assert.equal(priorityGaps.length+pausedGaps.length,95);
const ready=selected.filter(r=>r.sourceCoreReadiness==='EXISTING_CORE_REVIEW_READY');
const report={
 schemaVersion:1,kind:'AQUA_M2_ACTIVE_FOCUS60_OUT_OF_308',
 date:'2026-11-29',
 decision:'Prioritize exactly 60 distinct common home-aquarium biological species for NEW compatibility evidence, retain other 248 in original catalog with existing records and safety.',
 selectionMethod:'Product/editorial first-pass by familiar aquarium categories, not a proven sales/popularity ranking. Reviewable with original ID and SHA; duplicates of guppy/goldfish/other variants not counted as separate species.',
 scope:{activeM2Species:60,pausedNewM2Species:248,totalOriginalCatalogFish:308,
  uniqueBiologicalSpecies:60,
  groupCounts:Object.fromEntries(groupNames.map(([group,ids])=>[group,ids.length])),
  existingCoreReviewReady:ready.length,
  needsCoreScienceOrIdentity:60-ready.length,
  original95DirectFieldGaps:95,
  prioritizedUnreadyDirectFieldSlots:priorityGaps.length,
  deferredUnreadyDirectFieldSlots:pausedGaps.length,
  newScienceApproved:0,newPairRules:0,
  currentLiveAquariumRecordsDeleted:0,cloudWrites:0,modelCalls:0},
 provenance:{original308Roster:rosterFile,original308Sha256:sha(rawR),
  original95DirectFields:gapFile,original95Sha256:sha(rawG)},
 prioritySpecies:selected,
 priorityDirectFieldReviewScope:priorityGaps,
 deferredSpecies:paused,
 deferredDirectFieldKeys:pausedGaps.map(x=>x.fieldKey),
 scopeRules:{newM2FieldAcquisition:'ONLY_FOCUS_60',
  newM2ScienceQueue:'ONLY_FOCUS_60',
  legacyCatalogSearch:'PRESERVE_308',
  existingTankAndLegacyDirectLink:'PRESERVE_EXISTING_USER_STATE_AND_ORIGINAL_SAFETY',
  compatibilityCandidateDiscovery:'FOCUS_60_ONLY',
  legacy30LaunchCohort:'UNCHANGED_HISTORICAL',
  sixReviewEntry:'ORIGINAL_REVIEWER_AND_FIELD_AUTHORITY_ONLY',
  noAutogeneratedGreenVerdict:true,
  noIdentityOrVariantInheritance:true,
  noModelWithoutFinitePermission:true,
  freshwaterSaltwaterMustNeverBeConsideredCoStockable:true},
 next:'Start with 45 already reviewed core species for real two/three fish UI user acceptance; batch-review the 26 direct unready fields inside 60 using original Reviewer; 69 other direct gaps and 248 species deferred without deleting prior data.'};
writeFileSync(outputFile,JSON.stringify(report,null,2)+'\n');
const header=['speciesId','commonName','scientificName','biologicalSpecies','group','sourceCoreReadiness','identityReadiness','directGapCount','missingFields','positiveCompatibilityGranted'];
const esc=(v:unknown)=>'"'+String(v??'').replaceAll('"','""')+'"';
writeFileSync(csvFile,[
 header.map(esc).join(','),
 ...selected.map(s=>[s.speciesId,s.name,s.scientificName,s.biologicalSpecies,s.group,s.sourceCoreReadiness,s.identityReadiness,s.directGapCount,s.directUnreadyFields.join(';'),false].map(esc).join(','))
].join('\n')+'\n');
console.log('AQUA_M2_FOCUS60_ACTIVE_SCOPE_PASS',JSON.stringify(report.scope));
console.log('OUTPUT',outputFile,csvFile);
