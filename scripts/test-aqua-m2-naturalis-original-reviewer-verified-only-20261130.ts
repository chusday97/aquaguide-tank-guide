/**
 * ORIGINAL Reviewer --verify-only integration for one genuinely licensed
 * historical PDF whose official CC BY licence is on a publisher landing page.
 * This does NOT dispatch any inference, issue science/rights signoff, change
 * Field Authority, or update the production/attempt ledger.
 *
 * Original publisher bytes are ephemeral test artifacts, deleted in finally.
 */
import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {copyFileSync,existsSync,mkdtempSync,readFileSync,rmSync,writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {spawnSync} from 'node:child_process';
import {getDocument} from 'pdfjs-dist/legacy/build/pdf.mjs';
import {verifyAquaM2NaturalisBeaufortiaSourceRights} from '../src/services/compatibility/aqua-m2-naturalis-original-pdf-license-sidecar.service';

const sha=(b:Buffer|string)=>createHash('sha256').update(b).digest('hex');
const report=JSON.parse(readFileSync('evaluation/product/aqua-m2-focus60-beckfordi-primary-territoriality-license-scope-20261130.json','utf8'));
const details=report.primaryEvidence;
const originalPdf=readFileSync('/tmp/aqua-m2-naturalis-504704-wickler1957.pdf');
const publisherRecord=readFileSync('/tmp/aqua-m2-naturalis-504704-landing.html');
const officialRights={
  speciesId:'sp_0473',
  sourceId:details.sourceRegistryId,
  scientificName:'Nannostomus beckfordi',
  sourceScope:'research_observation',
  originalPublisherUrl:details.originalPdf,
  originalPublisherSha256:details.originalPdfSha256,
  license:'CC-BY-4.0',
  licenseEvidenceUri:details.publisherRights.url,
  originalRightsSha256:details.originalRepositoryMetadataSha256
};
assert.equal(sha(originalPdf),details.originalPdfSha256);
assert.equal(sha(publisherRecord),details.originalRepositoryMetadataSha256);
const rights=verifyAquaM2NaturalisBeaufortiaSourceRights(officialRights,originalPdf,publisherRecord);
assert.equal(rights.recordSpecificOpenLicenseDeclaration,true);
assert.equal(rights.scientificFieldSignoff,false);
let mutants=0;
for(const [name,mutated,files] of [
  ['MISMATCH_TAXON',{...officialRights,scientificName:'Nannostomus marginatus'},[originalPdf,publisherRecord]],
  ['UNAUTHORIZED_SCOPE',{...officialRights,sourceScope:'household_husbandry'},[originalPdf,publisherRecord]],
  ['FORGED_ORIGINAL_PDF',{...officialRights,originalPublisherSha256:'0'.repeat(64)},[originalPdf,publisherRecord]],
  ['FORGED_METADATA_SHA',{...officialRights,originalRightsSha256:'0'.repeat(64)},[originalPdf,publisherRecord]],
  ['CROSS_PUBLISHER_URI',{...officialRights,licenseEvidenceUri:'https://other.example/article'},[originalPdf,publisherRecord]],
  ['CROSS_PAPER_SOURCE_ID',{...officialRights,sourceId:'m2-other'},[originalPdf,publisherRecord]],
  ['INVALID_STOCKING_LICENSE',{...officialRights,license:'CC BY-NC 4.0'},[originalPdf,publisherRecord]],
  ['MUTATED_BODY_CORRECT_SHA',{...officialRights,originalRightsSha256:sha(Buffer.from(publisherRecord.toString().replace('CC-BY 4.0','CC-BY-NC 4.0')))},[originalPdf,Buffer.from(publisherRecord.toString().replace('CC-BY 4.0','CC-BY-NC 4.0'))]],
] as const){
  assert.throws(()=>verifyAquaM2NaturalisBeaufortiaSourceRights(mutated as any,files[0],files[1]),
    /AQUA_M2_NATURALIS_/,name);
  mutants++;
}
const doc=await getDocument({data:new Uint8Array(originalPdf),disableFontFace:true,useSystemFonts:true}).promise;
assert.equal(doc.numPages,18);
const page16=(await(await doc.getPage(16)).getTextContent()).items.map((x:any)=>x.str||'').join(' ').replace(/\s+/g,' ');
const start=page16.indexOf('Das Verhalten von Nannostomus beckfordi aripirangensis');
const end=page16.indexOf('LITERATUR.',start);
assert.ok(start>=0&&end>start);
const exactOriginalPassage=page16.slice(start,end).trim();
assert.match(exactOriginalPassage,/keine Reviere/);
assert.match(exactOriginalPassage,/Laichgeschäft/);
assert.match(exactOriginalPassage,/Männchen/);
assert.match(exactOriginalPassage,/Nannostomus beckfordi aripirangensis/);
const dir=mkdtempSync(join(process.cwd(),'evaluation/product/.aqua-m2-naturalis-reviewer-qa-'));
const attempts='evaluation/product/aqua-m2-independent-field-review-attempts.json';
const before=existsSync(attempts)?sha(readFileSync(attempts)):'MISSING';
const write=(name:string,obj:any)=>{
 const file=join(dir,name+'.json');
 writeFileSync(file,JSON.stringify(obj,null,2)+'\n');return file;
};
try{
  const pdf=join(dir,'naturalis-beaufortia-original.pdf');
  const html=join(dir,'naturalis-licensed-article.html');
  copyFileSync('/tmp/aqua-m2-naturalis-504704-wickler1957.pdf',pdf);
  copyFileSync('/tmp/aqua-m2-naturalis-504704-landing.html',html);
  const taskId='aqua-m2-research-only-1957-beckfordi-territoriality';
  const batch=write('batch',{
    kind:'AQUA_M2_ORIGINAL_REVIEWER_SOURCE_QUALIFIED_PRECHECK_ONLY',
    useMode:'commercial',writesRuntime:false,writesCatalogAuthority:false,
    newlyApprovedFields:0,
    independentReviewerWork:[{
      taskId,sourceId:details.sourceRegistryId,
      speciesId:'sp_0473',scientificName:'Nannostomus beckfordi',
      field:'territoriality',reasons:['HISTORICAL_POPULATION_OBSERVATION_ONLY',
        'ANOTHER_1982_SPECIES_REPORTS_TERRITORIES',
        'NO_SPECIESWIDE_OR_HUSBANDRY_GENERALIZATION']
    }]
  });
  const trueSource={
    taskId,sourceId:details.sourceRegistryId,
    speciesId:'sp_0473',scientificName:'Nannostomus beckfordi',field:'territoriality',
    publisher:'Naturalis Biodiversity Center / Beaufortia',
    reuseMode:'commercial',license:'CC-BY-4.0',
    licenseEvidenceUri:details.publisherRights.url,
    // Source-level provenance proven by original publisher bytes and exact
    // license. Final record-level Field Authority signoff stays false.
    licenseVerified:true,upstreamRightsVerified:true,
    identityVerified:true,fieldPurposeSupported:true,
    reviewerFromDifferentProvider:true,
    originalPublisherFormat:'pdf',originalPublisherUrl:details.originalPdf,
    originalPublisherArtifactPath:pdf,originalPublisherSha256:details.originalPdfSha256,
    originalRightsArtifactPath:html,originalRightsSha256:details.originalRepositoryMetadataSha256,
    originalPassage:exactOriginalPassage,
    originalPassageSha256:sha(exactOriginalPassage),
    originalPassagePage:16,originalLicensePage:0,
    originalArtifactSha256Verified:true,
    originalSourceTextVerified:true,
    publisherLicenseDeclarationPresent:true,
    sourceScope:'research_observation',
    finalRightsSignoff:false,finalScienceSignoff:false,
  };
  const sourceFile=write('sources',[trueSource]);
  const call=(rows:any[])=>{
    const filename=write('sources-mutated',rows);
    return spawnSync(process.execPath,['--import','tsx',
      'scripts/run-aqua-m2-independent-field-review.ts',
      '--batch='+batch,'--verified-sources='+filename,
      '--verify-only=true','--provider=ollama'],
      {cwd:process.cwd(),encoding:'utf8',timeout:55000,maxBuffer:3_000_000});
  };
  const valid=call([trueSource]);
  assert.equal(valid.status,0,valid.stderr);
  assert.match(valid.stdout,/AQUA_M2_INDEPENDENT_REVIEWER_SOURCE_PRECHECK_PASS/);
  assert.match(valid.stdout,/"inputTasks":1/);
  assert.match(valid.stdout,/"modelCalls":0/);
  for(const [name,modify,error] of [
    ['NO_OFFICIAL_RIGHTS',{...trueSource,originalRightsSha256:'0'.repeat(64)},
      /AQUA_M2_NATURALIS_ORIGINAL_PDF_OR_LICENSE_SHA_MISMATCH/],
    ['OTHER_PDF',{...trueSource,originalPublisherUrl:'https://other.example/original.pdf'},
      /AQUA_M2_NATURALIS_ORIGINAL_RIGHTS_SCOPE_OR_URL_DENIED/],
    ['HUSBANDRY_INSTEAD_OF_RESEARCH',{...trueSource,sourceScope:'household_husbandry'},
      /AQUA_M2_NATURALIS_ORIGINAL_RIGHTS_SCOPE_OR_URL_DENIED/],
    ['FORGED_ARTICLE_CLAIM',{...trueSource,originalPassage:exactOriginalPassage.replace('keine Reviere','viele Reviere')},
      /AQUA_M2_UNVERIFIED_OR_MISMATCHED_REAL_SOURCE/],
    ['MISSING_CITATION',{...trueSource,scientificName:'Nannostomus marginatus'},
      /AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
    ['PREMATURE_FINAL_APPROVAL',{...trueSource,finalScienceSignoff:true},
      /AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
    ['NONCOMMERCIAL_SOURCE',{...trueSource,license:'CC-BY-NC-4.0'},
      /AQUA_M2_COMMERCIAL_REVIEW_REQUIRES_EXACT_RECORD_RIGHTS/],
    ['WRONG_HISTORIC_PDF_PAGE',{...trueSource,originalPassagePage:12},
      /AQUA_M2_REVIEWER_PASSAGE_NOT_IN_PUBLISHER_PDF/],
  ] as Array<[string,any,RegExp]>){
    const rejected=call([modify]);
    assert.notEqual(rejected.status,0,name);
    assert.match(rejected.stderr,error,name);
    mutants++;
  }
  const after=existsSync(attempts)?sha(readFileSync(attempts)):'MISSING';
  assert.equal(after,before,'the original paid/partial reviewer ledger is immutable in this precheck');
  const receipt={
    schemaVersion:1,
    kind:'AQUA_M2_ORIGINAL_REVIEWER_ONE_NATURALIS_PDF_SOURCE_VERIFY_ONLY',
    date:'2026-11-30',
    status:'EXISTING_REVIEWER_VERIFY_ONLY_PASS_NOT_IN_FORMAL_95_QUEUE',
    originalReviewerScript:'scripts/run-aqua-m2-independent-field-review.ts',
    taskId,sourceId:details.sourceRegistryId,fieldKey:'sp_0473/territoriality',
    fieldPurpose:'research_observation_historic_adult_male_only',
    speciesId:'sp_0473',scientificName:'Nannostomus beckfordi',
    historicalPopulation:'Nannostomus beckfordi aripirangensis',
    originalArticlePdfSha256:details.originalPdfSha256,
    originalPublisherLicenceMetadataSha256:details.originalRepositoryMetadataSha256,
    publisherArticleLicence:'CC BY 4.0',
    publisherProof:{
      exactOriginalPage:16,originalPassageSha256:sha(exactOriginalPassage),
      publisherOriginalPdfVerified:true,recordSpecificOriginalPublisherLicenceVerified:true,
      originalRegistrySourceIdReused:true,
      publisherPdfAndLicenceHtmlEphemeral:true,ephemeralFilesRemoved:true
    },
    originalReviewerResult:{verifyOnly:true,sourceInputAccepted:true,
      signedScienceDecision:null,finalRecordRightsSignoff:false,
      modelCalls:0,publisherBytesValidated:1},
    sourceContext:'1957 study of historic aripirangensis population; adult male fighting without recognised territories in an approx 800 L mixed planted aquarium',
    contraryScope:{
      source:'Kuenzer 1982 publisher abstract, DOI 10.1111/j.1439-0310.1982.tb00311.x',
      exactSpecies:'Nannostomus beckfordi',
      observation:'Males defended overlapping territories in monospecific captive groups; experimental group count 10-120 is not a husbandry minimum.',
      copyrightStatus:'READ_ONLY_REFERENCE_NO_THIRD_PARTY_ARTICLE_REUSE',
    },
    fieldAuthorityApproved:false,scientificMinimumGroupSizeApproved:null,
    productionCompatibilityRuleChanged:false,original95QueueChanged:false,
    originalAttemptLedgerUnchanged:true,
    reviewerPaidDispatchNotAttempted:true,modelDispatchBlockedUnlessExplicitTwoQualifiedTaskAuthorization:true,
    negativeTests:mutants,
    next:'Original science Reviewer may assess conditional behavior only after real independent provider and exact original field authority intake with two qualified tasks; no default stock permission. Separately verify competing Kuenzer source context without copying restricted body.'
  };
  writeFileSync('evaluation/product/aqua-m2-beckfordi-original-reviewer-verified-only-receipt-20261130.json',
    JSON.stringify(receipt,null,2)+'\n');
  console.log('AQUA_M2_NATURALIS_ORIGINAL_REVIEWER_VERIFY_ONLY_ONE_SOURCE_PASS',
    JSON.stringify({taskId,sourceId:details.sourceRegistryId,
      type:'research_observation',originalPdfPages:doc.numPages,
      publisherCCBY4:true,reviewerPrecheck:true,
      evidenceRightsSignoff:false,scienceSignoff:false,
      modelCalls:0,ledgerWrites:0,negativeTests:mutants,
      rawPublisherFilesDeletedAfterQA:true}));
}finally{rmSync(dir,{force:true,recursive:true});}
