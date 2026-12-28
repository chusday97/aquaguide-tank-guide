/**
 * Evidence-only M2 scientific source bridge. Original research PDF + repository
 * rights metadata are read from controlled /tmp after authenticated retrieval.
 * The artifact stores SHA, scope, and concise paraphrases, not full article
 * bytes or third-party restricted prose.
 *
 * Scientific observation != a stocking prescription. No Field Authority change.
 */
import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { getDocument } from 'pdfjs-dist/legacy/build/pdf.mjs';
import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { getApprovedCatalogFieldReviews, getCatalogFieldReviews } from '../src/data/catalogFieldReviews';

const sha=(raw:Buffer|string)=>createHash('sha256').update(raw).digest('hex');
const pdfBytes=readFileSync('/tmp/aqua-m2-naturalis-504704-wickler1957.pdf');
const metadataBytes=readFileSync('/tmp/aqua-m2-naturalis-504704-landing.html');
const pdfSha='b73f731e5444e55966e2a1c8e009fe97c14f6787ba77f4635e1a64c3ad9c3e35';
const metaSha='4ea6c49a15250dc49508887b7f06704cc503406926b20d3e24e6db1445b8478f';
assert.equal(sha(pdfBytes),pdfSha,'PRIMARY_SOURCE_PDF_SHA_DRIFT');
assert.equal(sha(metadataBytes),metaSha,'PUBLISHER_LICENSE_HTML_SHA_DRIFT');
assert.equal(pdfBytes.subarray(0,4).toString('ascii'),'%PDF');
const rights=metadataBytes.toString('utf8').replace(/<[^>]+>/g,' ').replace(/\s+/g,' ');
assert.match(rights,/Released under the CC-BY 4\.0/);
assert.match(rights,/Wolfgang Wickler/);
assert.match(rights,/Beaufortia/);
const doc=await getDocument({data:new Uint8Array(pdfBytes),disableFontFace:true,useSystemFonts:true}).promise;
assert.equal(doc.numPages,18);
const page=async(number:number)=>{
 const text=await(await doc.getPage(number)).getTextContent();
 return text.items.map((item:any)=>item.str||'').join(' ').replace(/\s+/g,' ');
};
const title=await page(1), context=await page(3), school=await page(4),
      fighting=await page(5), conclusion=await page(16);
assert.match(title,/Nannostomus beckfordi aripiragensis/);
assert.match(context,/75 cm/);
assert.match(context,/800 [1l]/);
assert.match(context,/24°C/);
assert.match(school,/Schwarmfische/);
assert.match(fighting,/Männchen kämpfen/);
assert.match(fighting,/keine Reviere/);
assert.match(conclusion,/keine Reviere/);
const sourceId='m2-naturalis-beaufortia-1957-beckfordi-aripirangensis-territoriality';
const registry=getCatalogReviewSourceCandidates('sp_0473');
const matches=registry.filter(x=>x.id===sourceId);
assert.equal(matches.length,1,'PRIMARY_SOURCE_MUST_USE_ONE_EXISTING_REGISTRY');
assert.equal(matches[0].reviewStatus,'draft');
assert.equal(matches[0].sourceType,'peer_reviewed');
assert.equal(matches[0].url,'https://repository.naturalis.nl/pub/504704');
assert.equal(getApprovedCatalogFieldReviews('sp_0473').some(r=>r.field==='territoriality'),false);
assert.equal(getCatalogFieldReviews('sp_0473').filter(r=>r.field==='territoriality').length,0,
 'source-only intake, no unreviewed scientific claim silently added as field');
const originalFocus=JSON.parse(readFileSync('evaluation/product/aqua-m2-focus60-26-original-reviewer-intake-20261130.json','utf8'));
assert.equal(originalFocus.stats.activeDirectFields,26);
assert.equal(originalFocus.stats.unmatchedCurrentSourceClaims,19);
const targetGap=originalFocus.rows.find((row:any)=>row.fieldKey==='sp_0473/territoriality');
assert.ok(targetGap);
assert.equal(targetGap.sourceClueCount,0,'NEW_PRIMARY_SOURCE_SHOULD_ADDRESS_ORIGINAL_NO_SOURCE_GAP');
const groupSourceIds=[
 'm2-tankmatechecker-2026-nannostomus-beckfordi-social',
 'm2-tankmatechecker-2026-h-herbertaxelrodi-care-social'
];
for(const [i,slug] of ['fish-pencilfish','fish-black-neon-tetra'].entries()){
 const full=readFileSync('/tmp/aqua-m2-tmc-'+slug+'.html','utf8');
 assert.equal((full.match(/<dt>Group<\/dt><dd>Groups of 6\+<\/dd>/g)||[]).length,1,
  'Group must be in publisher CC BY species table, not just FAQ');
}
const work={
 schemaVersion:1,
 kind:'AQUA_M2_ORIGINAL_CC_BY_PRIMARY_TERRITORIALITY_SCOPE_AND_TABLE_RIGHTS_REVIEW_PACKET',
 asOf:'2026-11-30',
 status:'PRIMARY_ORIGINAL_PDF_AND_PUBLISHER_LICENSE_HASH_VERIFIED_BUT_SCIENCE_REVIEW_HOLD',
 projectP0:'Compatibility M1→M2; 60 priority species, 26 direct gaps',
 sourceDiscoveryDelta:{
   originalFocusDirectFieldGaps:26,
   previouslyNoExactOriginalSources:19,
   newlyRegisteredScopedPrimaryScientificSourceCandidates:1,
   previouslyUnmatchedWithNewScopeLimitedCandidate:'sp_0473/territoriality',
   nowWithoutAnyKnownScopedCandidate:18,
   formalOriginalReviewerEligibleGapsStill:0,
   scientificFieldCoverageApprovedByThisWork:0,
   caveat:'18 counts newly found source leads only, not verified full-species science or authorized field facts',
 },
 primaryEvidence:{
  fieldKey:'sp_0473/territoriality',canonicalTaxon:'Nannostomus beckfordi',
  historicalStudyTaxon:'Nannostomus beckfordi aripirangensis',
  historicalAlternateSpelling:'Nannostomus beckfordi aripiragensis',
  acceptedTaxonomyFromITIS:{tsn:'163100',
   source:'https://www.itis.gov/servlet/SingleRpt/SingleRpt?search_topic=TSN&search_value=163100',
   standing:'invalid junior synonym',validName:'Nannostomus beckfordi Günther, 1872',
   scientificExtensionToAllPopulationsApproved:false},
  sourceRegistryId:sourceId,sourcePage:'https://repository.naturalis.nl/pub/504704',
  originalPdf:'https://repository.naturalis.nl/pub/504704/BEAU1957006075001.pdf',
  originalPdfSha256:pdfSha,originalPdfBytes:pdfBytes.length,
  originalRepositoryMetadataSha256:metaSha,originalPages:18,
  citation:'Wickler, W. (1957). Beaufortia 6(75):203–220.',
  publisherRights:{declaration:'CC BY 4.0',url:'https://repository.naturalis.nl/pub/504704',
    attributionRequired:true,publisherMetadataVerified:true,finalRecordRightsSignoff:false},
  exactReadPages:[
    {pdfPage:1,originalPage:203,subject:'historic population named N. b. aripiragensis'},
    {pdfPage:3,originalPage:205,subject:'75-cm-deep 800-L mixed planted aquarium maintained at 24°C'},
    {pdfPage:4,originalPage:206,subject:'Nannostominae group behavior and adult male position differs'},
    {pdfPage:5,originalPage:207,subject:'male fighting, no territories recognized in study aquarium'},
    {pdfPage:16,originalPage:218,subject:'summary reiterates males fought but lacked observed territories'},
  ],
  observationalStatement:'Historic aripirangensis population: adult males fought frequently in one very large mixed-species aquarium; territorial occupation was not observed.',
  observedHabitat:'800-L, 75-cm-deep planted aquarium with other characins, at about 24°C',
  relation:'conspecific adult male fighting and social organization in one context',
  lifeStage:'adult males, not fry or whole species',
  claimStatus:'SOURCE_READ_AND_SCOPE_INDEXED_NOT_SCIENTIFICALLY_APPROVED',
  cannotEstablish:[
   'all modern Nannostomus beckfordi lack territories',
   'all Nannostomus beckfordi are non-aggressive in breeding periods',
   'the group size a household tank must keep',
   'positive compatibility with any other species',
   'safe stocking in tanks much smaller than the 800-L observation setup'
  ]
 },
 independentReference:{
  fieldKey:'sp_0473/territoriality',
  publisherPage:'https://onlinelibrary.wiley.com/doi/abs/10.1111/j.1439-0310.1982.tb00311.x',
  citation:'Kuenzer, P. (1982). Zeitschrift für Tierpsychologie 58:89–118.',
  exactStudiedSpecies:'Nannostomus beckfordi',
  researchContext:'Monospecific aquarium groups of 10–120 fish, with conspecific male territorial behaviors and reproduction-related displays.',
  groupCountIsExperimentalNotMinimum:true,
  copyrightedArticleTextImported:false,
  sourceReusePermissionUnverified:true,
  role:'reference_only_comparison_not_Field_Authority_fact',
  comparison:'1957 male fights without territories in a specific historical strain and 800-L mixed tank vs 1982 male territories in different conspecific captive groups. Do not infer a universal yes/no territoriality rule.'
 },
 groupSizeRightsScope:{
  sourceIds:groupSourceIds,
  publisherSource:'https://tankmatechecker.com/terms/',
  declaredLicense:'CC BY 4.0 for own species table and pair verdicts',
  forEachSpeciesTheRenderedTableIncludes:'Group: Groups of 6+',
  publisherTableFieldsMatch:true,faqProseAutomaticallyLicensed:false,
  sourceLineagePage:'https://tankmatechecker.com/how-we-check/',
  upstreamReferenceConstraints:['FishBase CC BY-NC fact-check source','Seriously Fish all rights reserved fact-check source'],
  publisherClaimsFactsCheckedNotCopied:true,
  independentlyProvenUpstreamRights:false,
  scientificallyProvenMinimumGroupNumber:false,
  cautiousReuseRecommendation:'Only eligible for record-level review of own Group table datum with proper attribution; never reproduce FAQ prose or claim the 6+ recommendation is a verified welfare minimum without independent review.'
 },
 reviewerAuthority:{
  newCatalogFieldReviewsApproved:0,
  originalReviewerPaidCalls:0,
  independentTerritorialityScienceSignoff:false,
  finalRightsSignoff:false,
  originalReviewerReadyForNewFields:0,
  proposedMinimumGroupSize:null,
  mayChangePairRules:false,
  mayAuthorizeNewFish:false,
  currentStatus:'DRAFT_SOURCE_CONTEXT_CONFLICT_HOLD',
 },
 next:'Original Reviewer must resolve historical population identity, biological conditions and Kuenzer1982 difference before accepting a LIMITED territoriality observation; independently verify publisher rights for Tankmate Group table cell; avoid six-fish minimum and do not change compatibility rules.'
};
const output='evaluation/product/aqua-m2-focus60-beckfordi-primary-territoriality-license-scope-20261130.json';
writeFileSync(output,JSON.stringify(work,null,2)+'\n');
console.log('AQUA_M2_BECKFORDI_NATURALIS_1957_ORIGINAL_CC_BY_PDF_PROOF_PASS',
 JSON.stringify({id:sourceId,pdfSHA:pdfSha,pages:18,originalPublisherRights:'CC BY 4.0',sampleContext:'800L 24C historical subspecies',scientificSignoff:false,pairRules:0,modelCalls:0}));
