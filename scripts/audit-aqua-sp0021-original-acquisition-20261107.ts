/**
 * Offline publication acquisition report for the known 2019 Hebei Fisheries
 * paper. The paper's bibliographic metadata is independently cross-cited, but
 * a syndicated excerpt and 2024 mirror are NOT the original page images.
 * No network/model calls, no publication/knowledge promotion.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';
import {evaluateSp0021PublicationAdmission} from '../apps/api/src/aquarium-qa-sp0021-original-publication-gate';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const root='evals/aquarium-qa';
const originalExpected=path.join(root,'originals','hebei-fisheries-2019-05-52-54.pdf');
const available=fs.existsSync(originalExpected);
const fileSha256=available
 ?crypto.createHash('sha256').update(fs.readFileSync(originalExpected)).digest('hex'):null;
const prior=JSON.parse(fs.readFileSync(path.join(root,'SP0021_BREEDING_SOURCE_SCOPE_REVIEW_2026-11-07.json'),'utf8'));
const inputs={
 journalCitation:{journal:'河北渔业',year:2019,issue:5,pages:'52-54',
  url:'https://rdswxb.hainanu.edu.cn/article/app/id/4c4c9e4b-e159-48f4-8dd1-7bc1274e59e0/reference'},
 alternateCitation:{pages:'52-55',type:'patent_non_primary_bibliography',
  url:'https://patents.google.com/patent/CN114375893B/zh'},
 syndicatedArticle:{title:'迷你鹦鹉鱼的饲养与繁育',
  url:'https://www.fx361.com/page/2019/0708/5291492.shtml',
  access:'excerpt_only' as const},
 mirror:{url:'https://m.yc6318.cn/aqwz/aritcle19581.html',
  access:'full_text_unverified' as const},
 originalJournalPages:available?{
  fileSha256:fileSha256!,pages:[],visuallyVerified:false,
 }:null,
 independentScientificReview:null,
};
const gate=evaluateSp0021PublicationAdmission(inputs);
assert.equal(gate.promotableClaimIds.length,0);
assert.equal(gate.allowedProductChanges.length,0);
assert.ok(gate.status.startsWith('HOLD_'));
assert.equal(prior.currentApprovedReproductionUnits,0);
assert.equal(canonicalAquariumRetrievalIndex.filter(u=>u.id==='species:sp_0021:reproduction').length,0);
const output={
 schemaVersion:1,
 documentType:'source_acquisition_and_claim_admission_hold',
 date:'2026-11-07',
 journalPaper:{title:'迷你鹦鹉鱼的饲养与繁育',
  authors:['闫少静','李欣宇','孙慧'],year:2019,journal:'河北渔业',
  issue:5,primaryCitationPages:'52-54',
  alternatePatentCitationPages:'52-55'},
 acquisition:{
  originalExpected,
  originalAvailableInAquaProject:available,
  originalSha256:fileSha256,
  originalPageImagesVisuallyCompared:false,
  mirrorComparedToOriginal:false,
  copyrightRestrictedAccessBypassed:false,
  sourceObservations:[
   {level:'independent_scholarly_bibliography',
    result:'PAPER_BIBLIOGRAPHY_CONFIRMED_NOT_ARTICLE_FULLTEXT',
    url:inputs.journalCitation.url},
   {level:'third_party_patent_bibliography',
    result:'PAGE_RANGE_CONFLICT_52_55_NOT_AUTHORITATIVE_PAGE_CORRECTION',
    url:inputs.alternateCitation.url},
   {level:'publication_synidcated_excerpt',
    result:'2019_ARTICLE_EXCERPT_ONLY_ORIGINAL_PAGE_IMAGES_NOT_AVAILABLE',
    url:inputs.syndicatedArticle.url},
   {level:'third_party_mirror',
    result:'REPRINTED_FULL_TEXT_UNVERIFIED_AGAINST_2019_PUBLISHED_PAGES',
    url:inputs.mirror.url},
   {level:'journal_catalogue_search',
    result:'YEAR_INDEX_FOUND_NO_ORIGINAL_ARTICLE_PAGES_RETRIEVED',
    url:'https://www.cqvip.com/journal/97830X/97830X/2019'},
  ],
 },
 gate,
 caseStudy:{speciesId:'sp_0021',identityScope:'commercial_lineage_only',
  reviewedReproductionFacetCount:0,
  priorRealAnswerClaimCount:prior.claims.length,
  originalMissingClaimsNotPromotable:true},
 researchOnlyPossibleStatements:[
  'The 2024 mirror attributes possible early-spawn egg consumption to the 2019 article; not a frequency statistic.',
  'A cited bibliography confirms 2019(5):52-54 but not that the mirror wording matches the original.',
 ],
 rejectedUserAdvice:[
  'egg-eating is common in this fish',
  'a pair guarding a nest has definitely spawned',
  'raise water temperature to a fixed breeding target',
  'add antibiotics or dye to incubation water',
  'use sacrificial fish to cycle a new aquarium',
 ],
 nextAction:'Acquire a publisher/library scan of 河北渔业 2019(5) pp.52–54, verify the correct terminal page against the conflicting patent citation, visually compare exact relevant lines with the mirror, then obtain independent species-scoped scientific/safety review. No automated approval.',
 productStatus:{scientificContent:'FAILED',M0:'FAILED',production:'BLOCKED'},
};
const outputPath=path.join(root,'SP0021_2019_ORIGINAL_PUBLICATION_ACQUISITION_GATE_2026-11-07.json');
fs.writeFileSync(outputPath,JSON.stringify(output,null,2)+'\n');
console.log('AQUA_SP0021_2019_ORIGINAL_PUBLICATION_HOLD_VERIFIED',JSON.stringify({
 output:outputPath,status:gate.status,originalAvailable:available,
 bibliographyConflict:gate.blockers.includes('PAGE_RANGE_CONFLICT_UNRESOLVED'),
 promotions:gate.promotableClaimIds.length,
 newRealModelCalls:0,productM0:'FAILED',
}));
