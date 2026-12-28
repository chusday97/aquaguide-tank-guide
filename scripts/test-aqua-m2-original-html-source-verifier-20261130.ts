import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {createHash} from 'node:crypto';
import { verifyAquaM2OriginalPublisherHtml } from '../src/services/compatibility/aqua-m2-original-publisher-html-evidence.service';
const preflight=JSON.parse(readFileSync('evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json','utf8'));
const shaOf=(slug:string)=>{
 const item=preflight.sourceFiles.find((s:any)=>s.slug===slug);
 assert.ok(item);
 return item.sha256 as string;
};
const rights=readFileSync('/tmp/aqua-m2-tmc-terms.html');
const lineage=readFileSync('/tmp/aqua-m2-tmc-how-we-check.html');
let pass=0;
let negative=0;
for(const [slug,index] of [['black-neon-tetra',0],['pencilfish',1]] as const){
 const entry=preflight.candidates[index];
 const species=readFileSync('/tmp/aqua-m2-tmc-fish-'+slug+'.html');
 const input={
   publisherUrl:entry.exactOriginalPage,
   originalPublisherSha256:entry.publisherPageSha256,
   scientificName:entry.scientificName,
   originalPassage:'Groups of 6+. They are schooling fish and stress when kept alone.',
   originalPassageSha256:entry.originalPublisherClaimSha256,
   termsUrl:entry.licenceDeclaration,termsSha256:shaOf('terms'),
   lineageUrl:entry.sourceLineage,lineageSha256:shaOf('how-we-check')
 };
 const evidence={species,terms:rights,lineage};
 const result=verifyAquaM2OriginalPublisherHtml(input,evidence);
 assert.equal(result.originalSourceTextVerified,true);
 assert.equal(result.originalPublisherSha256,entry.publisherPageSha256);
 assert.equal(result.upstreamRightsVerified,false);
 assert.equal(result.minimumGroupSizeApproved,null);
 assert.equal(result.stockingPermission,false);
 assert.equal(result.sourceScope,'household_husbandry_claim_only');
 assert.equal(result.publisherTableGroupRecordVerified,true);
 assert.equal(result.publisherTableFieldWithinDeclaredCCBYLicense,true);
 assert.equal(result.publisherFaqNarrativeLicenseIndependentlyVerified,false);
 assert.equal(result.publisherTableGroupValue,'Groups of 6+');
 console.log('AQUA_M2_ORIGINAL_HTML_REAL_PUBLISHER_PROOF_PASS',
   JSON.stringify({species:entry.speciesId,source:entry.canonicalRegisteredSourceId,
     sourceSha:result.originalPublisherSha256,claimSha:result.originalPassageSha256,
     rightsVerified:false,scienceApproved:false}));
 pass++;
 const mutants:Array<[string,typeof input,typeof evidence]>=[
  ['FAKE_PUBLISHER_SHA',{...input,originalPublisherSha256:'0'.repeat(64)},evidence],
  ['WRONG_TAXON',{...input,scientificName:'Paracheirodon innesi'},evidence],
  ['CROSS_PUBLISHER_PAGE',{...input,publisherUrl:'https://tankmatechecker.com/fish/wrong/'},evidence],
  ['WRONG_ORIGINAL_PASSAGE',{...input,originalPassage:'Group should have a lot of individuals: 12+'},evidence],
  ['FAKE_LICENSE_SHA',{...input,termsSha256:'0'.repeat(64)},evidence],
  ['FALSE_TERMS_URL',{...input,termsUrl:'https://tankmatechecker.com/contact/'},evidence],
  ['FAKE_LINEAGE_SHA',{...input,lineageSha256:'0'.repeat(64)},evidence],
  ['TAMPER_PUBLISHER_JSONLD',input,{...evidence,species:Buffer.from(species.toString().replace(entry.scientificName,'Fake fish scientific'))}],
  ['TAMPER_TERMS',input,{...evidence,terms:Buffer.from(rights.toString().replace('CC BY 4.0','CC BY-NC 4.0'))}],
  ['TAMPER_LINEAGE',input,{...evidence,lineage:Buffer.from(lineage.toString().replace('All rights reserved','Not restricted'))}],
  ['UNSUPPORTED_PUBLISHER',{...input,publisherUrl:'https://thirdparty.example/fish/black-neon-tetra/'},evidence],
 ];
 for(const [name,mutant,files] of mutants){
   assert.throws(()=>verifyAquaM2OriginalPublisherHtml(mutant,files),/AQUA_M2_HTML_/,
     'missing fail-closed rejection: '+name);
   negative++;
 }
 // More stringent: each forged publisher document carries its OWN updated SHA.
 // A checksum alone cannot establish scientific identity, claimed passage, or rights.
 const normSha=(bytes:Buffer)=>createHash('sha256').update(bytes).digest('hex');
 const semanticCases:Array<[string,Buffer,typeof input,typeof evidence,RegExp]>=[];
 const speciesSource=species.toString('utf8');
 const taxonSource='"name":"'+entry.scientificName+'"';
 assert.ok(speciesSource.includes(taxonSource),'JSONLD_TARGETED_TAXON_TEST_FIXTURE_CHANGED');
 const falseTaxon=Buffer.from(speciesSource.replace(taxonSource,'"name":"Fake species"'));
 semanticCases.push(['FORGED_JSONLD_TAXON_VALID_SHA',falseTaxon,
   {...input,originalPublisherSha256:normSha(falseTaxon)},
   {...evidence,species:falseTaxon},/AQUA_M2_HTML_PUBLISHER_TAXON_OR_PAGE_MISMATCH/]);
 assert.ok(speciesSource.includes(input.originalPassage),'ORIGINAL_FAQ_CLAIM_FIXTURE_CHANGED');
 const falseClaim=Buffer.from(speciesSource.replace(input.originalPassage,'Groups of 12+. They are schooling fish and stress when kept alone.'));
 semanticCases.push(['FORGED_FAQ_CLAIM_VALID_SHA',falseClaim,
   {...input,originalPublisherSha256:normSha(falseClaim)},
   {...evidence,species:falseClaim},/AQUA_M2_HTML_EXACT_PUBLISHER_PASSAGE_NOT_FOUND/]);
 const termsOriginal=rights.toString('utf8');
 assert.ok(speciesSource.includes('<dt>Group</dt><dd>Groups of 6+</dd>'));
 const forgedTableGroup=Buffer.from(speciesSource.replace(
   '<dt>Group</dt><dd>Groups of 6+</dd>',
   '<dt>Group</dt><dd>Groups of 12+</dd>'));
 semanticCases.push(['FORGED_LICENSED_GROUP_TABLE_VALID_SHA',forgedTableGroup,
   {...input,originalPublisherSha256:normSha(forgedTableGroup)},
   {...evidence,species:forgedTableGroup},
   /AQUA_M2_HTML_LICENSED_SPECIES_TABLE_GROUP_RECORD_MISSING/]);
 assert.ok(termsOriginal.includes('CC BY 4.0'),'PUBLISHER_TERMS_FIXTURE_CHANGED');
 const nonCommercialTerms=Buffer.from(termsOriginal.replaceAll('CC BY 4.0','CC BY-NC 4.0'));
 semanticCases.push(['FORGED_CC_BY_TERMS_VALID_SHA',nonCommercialTerms,
   {...input,termsSha256:normSha(nonCommercialTerms)},
   {...evidence,terms:nonCommercialTerms},/AQUA_M2_HTML_PUBLISHER_LICENSE_DECLARATION_MISSING/]);
 const originalLineage=lineage.toString('utf8');
 assert.ok(originalLineage.includes('All rights reserved'),'PUBLISHER_LINEAGE_FIXTURE_CHANGED');
 const falseLineage=Buffer.from(originalLineage.replaceAll('All rights reserved','Rights restriction not recorded'));
 semanticCases.push(['FORGED_UPSTREAM_RIGHTS_VALID_SHA',falseLineage,
   {...input,lineageSha256:normSha(falseLineage)},
   {...evidence,lineage:falseLineage},/AQUA_M2_HTML_SOURCE_LINEAGE_MISSING/]);
 for(const [name,_,changedInput,changedFiles,expected] of semanticCases){
   assert.throws(()=>verifyAquaM2OriginalPublisherHtml(changedInput,changedFiles),
     expected, 'valid SHA is not proof of legitimacy: '+name);
   negative++;
 }
}
assert.equal(pass,2);
assert.equal(negative,32);
console.log('AQUA_M2_ORIGINAL_HTML_REVIEWER_INPUT_SHA_TAXON_LICENSE_32_NEGATIVES_PASS',
 JSON.stringify({exactSpecies:2,negativeMutations:negative,publisherSHAValid:2,
  paidRequests:0,approvedFields:0}));
