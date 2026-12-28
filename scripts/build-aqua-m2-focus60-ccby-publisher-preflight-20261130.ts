/**
 * Aqua M2 focus60: retain verifiable, exact-species CC BY publisher claims
 * as an ATTACHMENT to the original Reviewer intake, never a new pipeline.
 * Inputs: fetched public HTML in /tmp, not the live application or DB.
 */
import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {getCatalogReviewSourceCandidates} from '../src/data/catalogReviewSourceCandidates';

const sha=(x:Buffer|string)=>createHash('sha256').update(x).digest('hex');
const snapshot=[
 {role:'rights',slug:'terms',url:'https://tankmatechecker.com/terms/',temp:'/tmp/aqua-m2-tmc-terms.html'},
 {role:'source_lineage',slug:'how-we-check',url:'https://tankmatechecker.com/how-we-check/',temp:'/tmp/aqua-m2-tmc-how-we-check.html'},
 {role:'species',slug:'black-neon-tetra',url:'https://tankmatechecker.com/fish/black-neon-tetra/',temp:'/tmp/aqua-m2-tmc-fish-black-neon-tetra.html'},
 {role:'species',slug:'pencilfish',url:'https://tankmatechecker.com/fish/pencilfish/',temp:'/tmp/aqua-m2-tmc-fish-pencilfish.html'},
] as const;
const snapshots=snapshot.map(item=>{
 const bytes=readFileSync(item.temp);assert.ok(bytes.length>7000);
 const source=bytes.toString('utf8');
 assert.ok(source.includes('<html')||source.includes('<!doctype html>'),'HTML_ORIGIN_UNRECOGNIZED');
 return {role:item.role,slug:item.slug,sourceUrl:item.url,sha256:sha(bytes),bytes:bytes.length,contents:source};
});
const normalize=(s:string)=>s.replace(/<[^>]*>/gu,' ').replace(/&nbsp;/gu,' ').replace(/\s+/gu,' ');
const terms=normalize(snapshots[0].contents);
const sources=normalize(snapshots[1].contents);
assert.match(terms,/species table and the verdicts are shared under CC BY 4\.0/i);
assert.match(terms,/fish illustrations.*(belong|owned)/i);
assert.match(sources,/FishBase/);
assert.match(sources,/Seriously Fish/);
assert.match(sources,/CC BY-NC 4\.0/);
assert.match(sources,/All rights reserved/);
const intakePath='evaluation/product/aqua-m2-focus60-26-original-reviewer-intake-20261130.json';
const originalPath='evaluation/product/aqua-m2-full-308-existing-reviewer-pipeline-20261128.json';
const intakeRaw=readFileSync(intakePath),originalRaw=readFileSync(originalPath);
const intake=JSON.parse(intakeRaw.toString('utf8'));
const original=JSON.parse(originalRaw.toString('utf8'));
assert.equal(intake.stats.activeDirectFields,26);
assert.equal(original.independentReviewerWork.length,1);
assert.ok(original.independentReviewerWork.every((row:any)=>row.speciesId==='sp_0458'),
 'FOCUS60_READY_QUEUE_CHANGED_REAUDIT');
const exact=[
 {fieldKey:'sp_0470/social_behavior',scientificName:'Hyphessobrycon herbertaxelrodi',slug:'black-neon-tetra'},
 {fieldKey:'sp_0473/social_behavior',scientificName:'Nannostomus beckfordi',slug:'pencilfish'},
];
const fields=exact.map(item=>{
 const parent=intake.rows.find((row:any)=>row.fieldKey===item.fieldKey);
 const originalField=original.entries.find((entry:any)=>entry.fieldKey===item.fieldKey);
 assert.ok(originalField,'EXACT_ORIGINAL_REVIEWER_SLOT_MISSING');
 assert.ok(parent?.exactHomeAquariumSiteCandidate,'ORIGINAL_INTAKE_MISSING_EXACT_CANDIDATE');
 const page=snapshots.find(row=>row.slug===item.slug)!;
 assert.ok(page.contents.includes(item.scientificName),'PUBLISHER_EXACT_SCIENTIFIC_NAME_MISSING');
 assert.ok(page.contents.includes('Groups of 6+'),'PUBLISHER_GROUP_LINE_MISSING');
 assert.equal(parent.exactHomeAquariumSiteCandidate.sourcePage,page.sourceUrl);
 const registered=getCatalogReviewSourceCandidates(parent.speciesId)
   .filter(s=>s.url===page.sourceUrl && s.sourceType==='curated_husbandry');
 assert.equal(registered.length,1,'EXACT_PUBLISHER_CATALOG_SOURCE_NOT_UNIQUELY_REGISTERED');
 const canonicalSource=registered[0];
 assert.equal(canonicalSource.reviewStatus,'draft','PUBLISHER_SOURCE_NOT_DRAFT');
 const jsonldSource=page.contents.match(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/i);
 assert.ok(jsonldSource,'PUBLISHER_STRUCTURED_TAXON_NOT_FOUND');
 const jsonld=JSON.parse(jsonldSource[1]);
 const nodes:Record<string,any>[] = jsonld['@graph']||[];
 const taxon=nodes.find(node=>node['@type']==='Taxon');
 const faqPage=nodes.find(node=>Array.isArray(node['@type']) && node['@type'].includes('FAQPage'));
 assert.equal(taxon?.name,item.scientificName,'PUBLISHER_JSONLD_TAXON_MISMATCH');
 const groupFaq=faqPage?.mainEntity?.filter((q:any)=>/how many.*should i keep/i.test(q.name));
 assert.equal(groupFaq?.length,1,'EXACT_GROUP_CLAIM_FAQ_MISSING_OR_AMBIGUOUS');
 const claim=groupFaq[0]?.acceptedAnswer?.text;
 assert.equal(claim,'Groups of 6+. They are schooling fish and stress when kept alone.',
   'PUBLISHER_EXACT_GROUP_CLAIM_CHANGED_REVIEW_AGAIN');
 const originalRegistrySourceIds=originalField.sources.map((s:any)=>s.sourceId);
 const isCanonicalCitation=originalRegistrySourceIds.includes(canonicalSource.id);
 // Black neon is a Zenodo research-observation draft, not care guidance.
 // Adding the publisher source to candidate search does not change that review.
 if(item.slug==='black-neon-tetra'){
   assert.equal(isCanonicalCitation,false,'RESEARCH_CITATION_MUST_NOT_SILENTLY_BECOME_HUSBANDRY');
   assert.ok(originalRegistrySourceIds.some((id:string)=>id.startsWith('m2-zenodo-')));
 } else assert.ok(isCanonicalCitation,'BECKFORDI_ORIGINAL_REVIEWER_SOURCE_ID_MUST_MATCH');
 return {
  fieldKey:item.fieldKey,speciesId:parent.speciesId,
  scientificName:item.scientificName,field:'social_behavior',
  originalIntakeLane:parent.lane,
  originalCandidateSourceId:parent.exactHomeAquariumSiteCandidate.sourceId,
  canonicalRegisteredSourceId:canonicalSource.id,
  canonicalRegisteredSourceStatus:canonicalSource.reviewStatus,
  originalReviewerCitesCanonicalSource:isCanonicalCitation,
  separateUsageScopeRequired:!isCanonicalCitation,
  exactPublisherClaimPath:'JSON-LD @graph WebPage+FAQPage.mainEntity acceptedAnswer',
  originalPublisherClaimSha256:sha(claim),
  originalPublisherClaimLength:claim.length,
  originalPublisherClaimSummary:'Site recommends groups of six or more; independent minimum/safety validity is unreviewed.',
  publisherHtmlNotAcceptedAsNumberedPdf:true,
  existingOriginalReviewerLane:originalField.lane,
  existingOriginalReviewerSourceIds:originalField.sources.map((s:any)=>s.sourceId),
  existingOriginalReviewerSourceBlocks:originalField.sources.flatMap((s:any)=>s.reasons),
  requiresOriginalRegistryLinkage:!isCanonicalCitation,
  exactOriginalPage:page.sourceUrl,publisherPageSha256:page.sha256,
  publisherClaimedLicense:'CC BY 4.0',licenceDeclaration:snapshot[0].url,
  sourceLineage:snapshot[1].url,
  candidateClaim:'Publisher recommends a group of six or more for its care sheet.',
  purpose:'home_aquarium_source_claim_for_scientific_scope_review',
  explicitMinimumGroupSizeApproved:null,
  positivePairCompatibilityApproved:false,
  scientificHusbandryMinimumApproved:false,
  rawTextOrPhotoPermissionAutomaticallyGranted:false,
  upstreamReproductionIndependentlyVerified:false,
  recordLevelRightsReviewerSigned:false,
  independentScientificReviewerSigned:false,
  mayEnterOriginalReviewerPaidDispatch:false,
  newFieldApproval:false,
  riskDowngrade:false,
  userStockingPermission:false,
  unmetGates:[
   'Need original publication-context and independent upstream provenance validation; website reviewed FishBase CC-BY-NC and all-rights-reserved guidance.',
   'Need independent scientific review: descriptive peaceful/group tendencies are not biological minimum stocking number or cross-species compatibility.',
   'Canonical source ID is now registered as draft with original page; the original Reviewer PDF-only verified-passage runner still cannot consume HTML, and black-neon research observation remains separate.',
   'Original Field Authority final signoff separate from data-source CC BY claim.'
  ]
 };
});
assert.equal(fields.length,2);
const data={
 schemaVersion:1,
 kind:'AQUA_M2_FOCUS60_CC_BY_EXACT_SOURCE_PREFLIGHT_ATTACHMENT_NOT_REVIEW',
 observedDate:'2026-11-30',
 publisher:'TankmateChecker',
 sourceFiles:snapshots.map(({role,slug,sourceUrl,sha256,bytes})=>({role,slug,sourceUrl,sha256,bytes})),
 sourceRightsClaim:{license:'CC BY 4.0',covered:'site-owned species table and verdict data',excluded:'fish illustrations',attributionRequired:true,siteLineageDisclosesFishBaseNCAndSeriouslyFishCopyright:true,independentDerivativeRightsSigned:false},
 originalReviewerIntakePath:intakePath,originalReviewerIntakeSha256:sha(intakeRaw),
 originalReviewerPipelinePath:originalPath,originalReviewerPipelineSha256:sha(originalRaw),
 originalReadyReviewerTaskCountAcross95:original.independentReviewerWork.length,
 originalReadyReviewerTaskCountInFocus26:0,
 activeGapFields:26,sourceBearingGapFields:7,
 exactNewOriginalPublisherSnapshots:2,
 approvedScientificFields:0,dispatchedReviewerCalls:0,cloudWrites:0,productionWrites:0,
 candidates:fields,
 next:'Attach these two exact publisher fingerprints to the existing 26-slot original Reviewer intake; separately verify publisher-level upstream rights and husbandry scope before allowing a charged independent review. Do not create a new queue or Field Authority approval.'
};
const dest='evaluation/product/aqua-m2-focus60-ccby-exact-publisher-source-preflight-20261130.json';
writeFileSync(dest,JSON.stringify(data,null,2)+'\n');
console.log('AQUA_M2_FOCUS60_TWO_CCBY_PUBLISHER_ORIGINAL_SHA_PREFLIGHT_PASS',
 JSON.stringify({snapshots:data.sourceFiles.map(x=>[x.slug,x.sha256]),exactSpecies:fields.map(x=>x.scientificName),originalReady26:0,approved:0,paidCalls:0}));
