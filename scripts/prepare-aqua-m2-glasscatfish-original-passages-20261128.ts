/** Source-only intake for the ORIGINAL M2 glass-catfish task: reuse 2 exact
 * protected publisher PDFs, no network search, no paid model, no authority write.
 * A source-scoped passage is a Reviewer input, NEVER a scientific approval.
 */
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname } from 'node:path';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import type { M2OriginalPassage } from '../src/services/compatibility/aqua-m2-full-catalog-reviewer-pipeline.service';

const sha=(bytes:Buffer|string)=>createHash('sha256').update(bytes).digest('hex');
const normalize=(t:string)=>t.replace(/\s+/g,' ').trim();
const page=async(doc:any,pageNumber:number)=>{
 const content=await (await doc.getPage(pageNumber)).getTextContent();
 return normalize(content.items.map((item:any)=>item.str||'').join(' '));
};
const original=JSON.parse(readFileSync('evaluation/product/aqua-m2-sp0458-live-source-intake-20261127.json','utf8'));
const originalQueue=JSON.parse(readFileSync('evaluation/product/compatibility-research-review-queue.v1.json','utf8'));
const scope=JSON.parse(readFileSync('evals/AQUA_M2_SP0458_PUBLISHER_ORIGINAL_RIGHTS_SCOPE_20261128.json','utf8'));
const full=JSON.parse(readFileSync('evaluation/product/aqua-m2-full-308-batch-20261128.json','utf8'));
assert.equal(original.readOnly,true);
assert.equal(original.catalogKey,'sp_0458');
assert.equal(original.scientificName,'Kryptopterus vitreolus');
assert.equal(originalQueue.items.length,1);
assert.equal(originalQueue.items[0].id,'research-review-6a61099631b78e794b23');
const field=full.originalReviewerFieldCandidates.find((r:any)=>r.speciesId==='sp_0458'&&r.field==='social_behavior');
assert.ok(field&&field.lane==='draft'&&field.originalCitations.length===2);
assert.equal(scope.provenance.formalReviewerScienceSignoff,false);
assert.equal(scope.provenance.formalFieldRightsSignoff,false);
assert.equal(original.records.length,2);
const specs=[
 {
  id:'m2-ccby-gong2025-kryptopterus-schooling',
  page:2,licensePage:2,abstractStart:'Abstract',abstractEnd:'1. Introduction',  publisher:'IOP Publishing',sourceScope:'research_observation' as const,
  licenceUrl:'https://research.aber.ac.uk/en/publications/running-on-empty-locomotor-compensation-preserves-fish-schooling-/',
  anchor:'Kryptopterus vitreolus',
  verifiedSignal:'oxygen saturation',
  sourceTitle:'Running on empty: locomotor compensation preserves fish schooling under hypoxia',
  authors:'Yuchen Gong et al.',doi:'10.1088/1748-3190/ae17fd',
 },
 {
  id:'m2-ccby-smith2023-kryptopterus-welfare',
  page:6,licensePage:1,spanBefore:125,spanAfter:395,
  publisher:'MDPI Animals',sourceScope:'field_reference' as const,
  licenceUrl:'https://www.mdpi.com/2076-2615/13/16/2548',
  anchor:'Kryptopterus vitreolus',
  verifiedSignal:'schooling or shoaling',
  sourceTitle:'Fish Welfare in Public Aquariums and Zoological Collections',
  authors:'Stephen A. Smith',doi:'10.3390/ani13162548',
 },
];
const rows:Array<M2OriginalPassage&Record<string,unknown>>=[];
for(const spec of specs){
 const entry=original.records.find((r:any)=>r.sourceId===spec.id);
 assert.ok(entry,'MISSING_ORIGINAL_PUBLISHER_RECORD:'+spec.id);
 assert.equal(entry.sourceLicense,'CC-BY-4.0');
 assert.equal(entry.licenseUri,'https://creativecommons.org/licenses/by/4.0/');
 assert.equal(entry.rightsVerified,false,'original cloud rights signoff must remain unchanged');
 assert.equal(entry.authorizedUse,'unverified');
 assert.equal(entry.reviewState,'scope_hold');
 assert.equal(entry.identityStatus,'exact_match');
 assert.ok(field.originalCitations.includes(entry.sourceId));
 const pdfBytes=readFileSync(entry.publisherOriginalArtifactPath);
 assert.equal(pdfBytes.subarray(0,4).toString('ascii'),'%PDF');
 assert.equal(sha(pdfBytes),entry.publisherOriginalContentSha256);
 const doc=await getDocument({data:new Uint8Array(pdfBytes),disableFontFace:true,useSystemFonts:true}).promise;
 const licensedText=await page(doc,spec.licensePage);
 assert.ok(/creative commons attribution|cc by/i.test(licensedText),'SOURCE_LICENSE_STATEMENT_NOT_IN_PUBLISHER_PDF:'+spec.id);
 const actual=await page(doc,spec.page);
 const index=actual.indexOf(spec.anchor);
 assert.ok(index>=0,'EXACT_TAXON_NOT_IN_ORIGINAL_PUBLISHER_PAGE:'+spec.id);
  let passage:string;
  if('abstractStart' in spec && 'abstractEnd' in spec){
   const sectionStart=actual.indexOf(spec.abstractStart);
   const sectionEnd=actual.indexOf(spec.abstractEnd,sectionStart+spec.abstractStart.length);
   assert.ok(sectionStart>=0&&sectionEnd>sectionStart,
    'PUBLISHER_ABSTRACT_BOUNDARIES_NOT_FOUND:'+spec.id);
   passage=actual.slice(sectionStart+spec.abstractStart.length,sectionEnd).trim();
   assert.ok(passage.startsWith('Environmental stressors such as hypoxia'),
    'PUBLISHER_ABSTRACT_START_MISMATCH:'+spec.id);
   assert.ok(passage.includes('nearest-neighbor distance')&&
    passage.includes('below 25% oxygen saturation')&&passage.endsWith('swarms.'),
    'PUBLISHER_ABSTRACT_INCOMPLETE:'+spec.id);
  }else{
   passage=actual.slice(Math.max(0,index-spec.spanBefore),Math.min(actual.length,index+spec.spanAfter));
  }
  assert.ok(passage.includes(spec.anchor)); assert.ok(passage.toLowerCase().includes(spec.verifiedSignal.toLowerCase()),
  'SOURCE_EXCERPT_NOT_RELEVANT_TO_SCHOOLING_FIELD:'+spec.id);
 assert.ok(!/minimumGroupSize\s*[:=]\s*[1-9]/.test(passage),
  'EXPERIMENTAL_GROUP_COUNT_CANNOT_BECOME_STOCKING_MINIMUM');
 const record:M2OriginalPassage&Record<string,unknown>={
  speciesId:'sp_0458',scientificName:'Kryptopterus vitreolus',
  field:'social_behavior',sourceId:spec.id,publisher:spec.publisher,
  license:'CC-BY-4.0',licenseEvidenceUri:spec.licenceUrl,
  reuseMode:'commercial',identityVerified:true,licenseVerified:true,
  upstreamRightsVerified:true,
  fieldPurposeSupported:true,reviewerFromDifferentProvider:true,
  originalPublisherSha256:sha(pdfBytes),
  originalPublisherArtifactPath:entry.publisherOriginalArtifactPath,
  originalArtifactSha256Verified:false,
  originalPassage:passage,originalPassageSha256:sha(passage),
  originalPassagePage:spec.page,originalLicensePage:spec.licensePage,
  originalSourceTextVerified:false,publisherLicenseDeclarationPresent:true,
  finalRightsSignoff:false,finalScienceSignoff:false,
  sourceScope:spec.sourceScope,
  originalReviewerTaskId:originalQueue.items[0].id,
  publisherAttribution:{title:spec.sourceTitle,authors:spec.authors,
    doi:spec.doi,licence:'CC BY 4.0',
    sourcePage:spec.page,sourcePublisherSha256:sha(pdfBytes),
    thirdPartyFiguresReused:false},
  claimScope:'Exact conspecific schooling / welfare observation only; not a home aquarium minimum or interspecies PairRule.',
  noNumericStockingMinimum:true,proposedMinimumGroupSize:null,
  mayPublishInCatalog:false,mayCreatePositivePair:false,mayApprove:false,
  cloudOriginalSourceRightsVerified:false,
 };
 rows.push(record);
}
const output='evaluation/product/aqua-m2-commercial-verified-original-passages.json';
mkdirSync(dirname(output),{recursive:true});
writeFileSync(output,JSON.stringify(rows,null,2)+'\n');
console.log('AQUA_M2_REAL_PUBLISHER_PASSAGE_INTAKE_PASS',JSON.stringify({
 exactTaxon:'Kryptopterus vitreolus',
 publisherPdfsShaVerified:rows.length,field:'social_behavior',
 originSourceCount:rows.length,originalReviewerTaskId:originalQueue.items[0].id,
 evidencePages:rows.map(x=>x.originalPassagePage),
 publisherCCBYStatements:rows.length,
 newlyApprovedFields:0,finalScientificSignoffs:0,finalRecordRightsSignoffs:0,
 modelCalls:0,cloudWrites:0,output,
}));
