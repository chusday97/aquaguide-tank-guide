/**
 * Aqua M2 Focus60: ONE exact-field join across existing 26 intake, licensed
 * structured inventories, archived publisher evidence and original Reviewer.
 * This generates a private, read-only triage projection. No model/network/
 * Field Authority/PairRule/database writes. No new Reviewer or paid dispatch.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';

const paths = {
  intake: 'evaluation/product/aqua-m2-focus60-26-original-reviewer-intake-20261130.json',
  original: 'evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json',
  wikidata: 'evaluation/product/aqua-m2-open-licensed-308-20261130/wikidata-manifest.json',
  tankmate: 'evaluation/product/aqua-m2-open-licensed-308-20261130/tankmate-manifest.json',
  numeric: 'evaluation/product/aqua-m2-19-exact-numeric-source-claims-20261129.json',
  historic: 'evaluation/product/aqua-m2-beckfordi-original-reviewer-verified-only-receipt-20261130.json',
  historicPublisher: 'evaluation/product/aqua-m2-focus60-beckfordi-primary-territoriality-license-scope-20261130.json',
} as const;
const out = 'evaluation/product/aqua-m2-focus60-26-source-authority-differential-20261201.json';
const outCsv = 'evaluation/product/aqua-m2-focus60-26-source-authority-differential-20261201.csv';
const raw = Object.fromEntries(Object.entries(paths).map(([k, p]) => [k, readFileSync(p)]));
const all:any = Object.fromEntries(Object.entries(raw).map(([k, b]) => [k, JSON.parse(b.toString('utf8'))]));
const {intake, original, wikidata, tankmate, numeric, historic, historicPublisher} = all;
const hash = (s:Buffer|string) => createHash('sha256').update(s).digest('hex');
assert.equal(intake.rows.length, 26);
assert.equal(original.entries.length, 95);
assert.equal(wikidata.licenseSpdx, 'CC0-1.0');
assert.equal(wikidata.rightsVerified, true);
assert.equal(tankmate.licenseSpdx, 'CC-BY-4.0');
assert.equal(tankmate.rightsVerified, false);
assert.equal(tankmate.authorizedUse, 'unverified');
assert.equal(historic.fieldKey, 'sp_0473/territoriality');
assert.equal(historic.publisherArticleLicence, 'CC BY 4.0');
assert.equal(historic.originalReviewerResult.verifyOnly, true);
assert.equal(historic.originalReviewerResult.sourceInputAccepted, true);
assert.equal(historic.originalReviewerResult.modelCalls, 0);
assert.equal(historic.fieldAuthorityApproved, false);
assert.equal(historic.sourceId, historicPublisher.primaryEvidence.sourceRegistryId);
assert.equal(historic.originalArticlePdfSha256, historicPublisher.primaryEvidence.originalPdfSha256);
const byKey = (rows:any[], key:string) => new Map(rows.map(x => [x[key],x]));
const originalRows = byKey(original.entries,'fieldKey');
const identityRows = byKey(wikidata.rows,'catalog_key');
const careRows = byKey(tankmate.rows,'catalog_key');
const numericRows = byKey(numeric.rows,'fieldKey');
const ready = new Set((original.independentReviewerWork||[]).map((x:any) => x.speciesId+'/'+x.field));
const validFields = new Set(['ph','predation','social_behavior','territoriality']);
const rows = intake.rows.map((item:any) => {
  const key=item.fieldKey;
  const current=originalRows.get(key) as any;
  assert.ok(current && current.speciesId===item.speciesId && current.field===item.field, 'ORIGINAL_REVIEWER_FIELD_MISMATCH:'+key);
  assert.ok(validFields.has(item.field));
  assert.equal(item.newFieldApproval,false);
  assert.equal(item.mayAutoDispatchModel,false);
  assert.equal(current.mayApprove,false);
  const wiki=identityRows.get(item.speciesId) as any;
  assert.ok(wiki && wiki.scientific_name===item.scientificName && wiki.raw_row.taxon.rankEvidence==='P105=Q7432','TAXON_IDENTITY_NOT_EXACT:'+key);
  const care=careRows.get(item.speciesId) as any;
  if(care)assert.equal(care.scientific_name,item.scientificName,'CARE_PROFILE_SPECIES_MISMATCH:'+key);
  const candidate=care?.raw_row?.fieldCandidates?.[item.field]??null;
  const numerical=numericRows.get(key) as any|undefined;
  if(numerical)assert.equal(numerical.scientificName,item.scientificName,'NUMERIC_REFERENCE_SPECIES_MISMATCH:'+key);
  const externalNumericalClaims=numerical?.claims?.length??0;
  const researchVerified=key===historic.fieldKey;
  const researchSource=researchVerified ? {
    sourceId:historic.sourceId,
    publisherOriginalUrl:historicPublisher.primaryEvidence.originalPdf,
    rightsDeclarationUrl:historicPublisher.primaryEvidence.publisherRights.url,
    originalPdfSha256:historic.originalArticlePdfSha256,
    originalRightsRecordSha256:historic.originalPublisherLicenceMetadataSha256,
    license:'CC BY 4.0',
    stage:'ORIGINAL_RESEARCH_SOURCE_VERIFY_ONLY_PASS__NOT_IN_ORIGINAL_95_QUEUE',
    permittedClaimScope:'1957 historic aripirangensis male fighting/territory observations only',
    conflictingScope:'Other source describes territorial males; do not generalize to all beckfordi',
    homeAquariumMinimumOrPairRiskApproved:false,
    independentScientificSignoff:false,
    rightsOfFinalFieldRecordSigned:false,
  }:null;
  const noExactPriorSource=item.intakeLane==='BULK_EXACT_SOURCE_MATCH_REQUIRED';
  const sourceReferenceOnly=externalNumericalClaims>0 && (numerical.claims as any[]).every(x=>x.commercialReuseVerified===false && x.fieldAuthorityApproved===false);
  if(externalNumericalClaims)assert.equal(sourceReferenceOnly,true,'UNLICENSED_NUMERIC_CLAIM_MUST_BE_REFERENCE_ONLY:'+key);
  assert.ok(!ready.has(key),'EXISTING_SCIENCE_REVIEWER_HAS_READY_FOCUS26_FIELD__RESCAN_REQUIRED:'+key);
  let nextGate;
  if(researchVerified)nextGate='REGISTER_VERIFIED_OBSERVATION_IN_ORIGINAL_REVIEWER_SCOPE_AND_INDEPENDENT_SCIENCE__NOT_HUSBANDRY';
  else if(item.intakeLane==='EXISTING_SOURCE_SCOPE_REVIEW')
    nextGate='REVIEW_EXACT_PUBLISHER_CLAIM_RIGHTS_AND_HOUSEHOLD_APPLICABILITY_IN_ORIGINAL_REVIEWER';
  else if(externalNumericalClaims)nextGate='INDEPENDENT_RIGHTS_AND_NON_GENERALIZABLE_PH_LAB_CONTEXT_REVIEW__NO_HUSBANDRY_NUMBER';
  else nextGate='BATCH_SEARCH_FIELD_SPECIFIC_OPEN_LICENSED_ORIGINAL_SOURCE';
  return {
    fieldKey:key,speciesId:item.speciesId,scientificName:item.scientificName,field:item.field,
    existingReviewLane:item.lane,originalReviewerLane:current.lane,
    priorSourceIntake:item.intakeLane,existingSourceClues:item.existingSourceClues,
    directStructuredCareMatch:Boolean(candidate),
    structuredCareCandidate: candidate?{candidateValue:candidate,sourceUri:care.raw_row.sourceUri,licenseClaim:tankmate.licenseSpdx,recordRightsVerified:false,scientificApplicabilityApproved:false}:null,
    identityEvidence:{sourceUri:wiki.raw_row.sourceUri,license:wiki.raw_row.license,rank:'species',onlyIdentityNotHusbandry:true},
    independentReferenceClaims:externalNumericalClaims?{count:externalNumericalClaims,sourceUris:numerical.claims.map((x:any)=>x.originalPage),rightsVerified:false,universalHomeAquariumToleranceApproved:false}:null,
    originalPublisherResearchObservation:researchSource,
    sourceLeadNowKnown: item.intakeLane==='EXISTING_SOURCE_SCOPE_REVIEW' || researchVerified || externalNumericalClaims>0,
    reviewerEligibleUnderOriginal26Queue:false,
    independentScienceSigned:false,finalRightsSigned:false,finalFieldAuthorityApproved:false,
    mayChangeCompatibilityJudgement:false,mayCreatePositivePairRule:false,mayAutoStock:false,
    nextGate,
  };
});
assert.equal(new Set(rows.map((r:any)=>r.fieldKey)).size,26);
assert.equal(new Set(rows.map((r:any)=>r.speciesId)).size,14);
const count=(cb:(r:any)=>boolean)=>rows.filter(cb).length;
const summary={
  activeSpecies:60,distinctGapSpecies:14,reviewedCoreBaselineUnchanged:true,
  focusFieldSlots:26,
  originalIntakeExistingSourceClues:count((x:any)=>x.priorSourceIntake==='EXISTING_SOURCE_SCOPE_REVIEW'),
  originalIntakeNoSource:count((x:any)=>x.priorSourceIntake==='BULK_EXACT_SOURCE_MATCH_REQUIRED'),
  verifiedHistoricResearchObservationReconciledFromExistingFile:count((x:any)=>!!x.originalPublisherResearchObservation),
  newReferenceOnlyNumericLeadReconciledFromExistingFile:count((x:any)=>!!x.independentReferenceClaims),
  sourceLeadsIncludingReferenceOnly:count((x:any)=>x.sourceLeadNowKnown),
  remainWithNoExactFieldClaimInTheseInventories:count((x:any)=>!x.sourceLeadNowKnown),
  CC0IdentityMatches:14,
  exactStructuredCareFieldCandidates:count((x:any)=>x.directStructuredCareMatch),
  careFieldRightsIndependentlyVerified:0,
  originalReviewerReadyForFocus26:0,
  modelCalls:0,newlyEnteredFormalFieldAuthority:0,
  newlyApprovedScientificFields:0,
  newlyCreatedCandidateReviewRows:0,
  newPairRules:0,cloudWrites:0,productionWrites:0,
  note:'Only research-only historical observation and an unlicensed numeric reference were reconciled from existing files. Neither is a newly approved field or new acquired source.',
};
assert.deepEqual([summary.originalIntakeExistingSourceClues,summary.originalIntakeNoSource,summary.verifiedHistoricResearchObservationReconciledFromExistingFile,summary.newReferenceOnlyNumericLeadReconciledFromExistingFile,summary.sourceLeadsIncludingReferenceOnly,summary.remainWithNoExactFieldClaimInTheseInventories,summary.exactStructuredCareFieldCandidates,summary.originalReviewerReadyForFocus26],[7,19,1,1,9,17,2,0]);
const output={
  schemaVersion:1,kind:'AQUA_M2_FOCUS60_26_SINGLE_BATCH_EXACT_SOURCE_RIGHTS_AND_ORIGINAL_REVIEWER_DIFFERENTIAL',
  asOf:'2026-12-01',originalTask:'Focus60 26/308 field slots, no second reviewer',
  sourceFiles:Object.fromEntries(Object.entries(paths).map(([k,p])=>[k,{path:p,sha256:hash(raw[k] as Buffer)}])),
  summary,rows,
  formalFieldApproval: {accepted:[],rejectedToHold:rows.map((r:any)=>r.fieldKey),reason:'No independent-science+record-rights signed field in Focus26 original Reviewer; never promote a reference/source-match to Field Authority.'},
  twoThreeFishAction:'RUN_UNCHANGED_COMPATIBILITY_AND_SOURCE_VISIBILITY_REGRESSION_ONLY__NO_NEW_FIELD_DELTA',
  next:'Batch seek real original field-specific open-license records for 17 with no current claim. Bring the 7 known leads plus 1 historically verified research observation and 1 unlicensed numeric reference through original source-scope and original Reviewer gates only when eligible; do not call model or alter Field Authority without signoff.'
};
if(process.argv.includes('--verify-only')){
 const actual=JSON.parse(readFileSync(out,'utf8'));
 assert.deepEqual(actual,output,'BATCH_REPORT_SOURCE_OR_OUTPUT_DRIFT');
 console.log('AQUA_M2_FOCUS60_26_BATCH_DIFFERENTIAL_VERIFY_ONLY_PASS',JSON.stringify(summary));
}else{
 writeFileSync(out,JSON.stringify(output,null,2)+'\n');
 const escape=(v:any)=>'"'+String(v??'').replace(/"/g,'""')+'"';
 const header=['fieldKey','scientificName','field','originalReviewerLane','priorSourceIntake','directStructuredCareMatch','hasNumericReferenceOnly','hasVerifiedResearchObservation','reviewerEligible','approved','nextGate'];
 const values=rows.map((r:any)=>[r.fieldKey,r.scientificName,r.field,r.originalReviewerLane,r.priorSourceIntake,r.directStructuredCareMatch,!!r.independentReferenceClaims,!!r.originalPublisherResearchObservation,false,false,r.nextGate]);
 writeFileSync(outCsv,[header,...values].map(a=>a.map(escape).join(',')).join('\n')+'\n');
 console.log('AQUA_M2_FOCUS60_26_SINGLE_BATCH_RIGHTS_FIRST_DIFFERENTIAL_PASS',JSON.stringify(summary));
}
