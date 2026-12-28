/**
 * Original-publication acquisition gate for SP0021.
 * Never promotes a mirror or bibliography citation into scientific authority.
 * Offline test: no external requests, no model, no PDF parsing.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {evaluateSp0021PublicationAdmission} from '../apps/api/src/aquarium-qa-sp0021-original-publication-gate';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const prior=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/SP0021_BREEDING_SOURCE_SCOPE_REVIEW_2026-11-07.json','utf8'));
assert.equal(prior.currentApprovedReproductionUnits,0);
assert.equal(prior.claims.length,10);
const actual=canonicalAquariumRetrievalIndex.filter(x=>x.id.startsWith('species:sp_0021:'));
assert.ok(actual.some(x=>x.id.endsWith(':socialBehavior')));
assert.ok(!actual.some(x=>x.id.endsWith(':reproduction')));

const current=evaluateSp0021PublicationAdmission({
 journalCitation:{journal:'河北渔业',year:2019,issue:5,pages:'52-54',
  url:'https://rdswxb.hainanu.edu.cn/article/app/id/4c4c9e4b-e159-48f4-8dd1-7bc1274e59e0/reference'},
 alternateCitation:{pages:'52-55',type:'patent_non_primary_bibliography',
  url:'https://patents.google.com/patent/CN114375893B/zh'},
 syndicatedArticle:{title:'迷你鹦鹉鱼的饲养与繁育',
  url:'https://www.fx361.com/page/2019/0708/5291492.shtml',access:'excerpt_only'},
 mirror:{url:'https://m.yc6318.cn/aqwz/aritcle19581.html',access:'full_text_unverified'},
 originalJournalPages:null,
 independentScientificReview:null,
});
assert.equal(current.status,'HOLD_ORIGINAL_PAGES_UNVERIFIED');
assert.deepEqual(current.promotableClaimIds,[]);
assert.deepEqual(current.allowedProductChanges,[]);
assert.ok(current.blockers.includes('ORIGINAL_PAGES_NOT_AVAILABLE'));
assert.ok(current.blockers.includes('PAGE_RANGE_CONFLICT_UNRESOLVED'));
assert.ok(current.blockers.includes('INDEPENDENT_CLAIM_REVIEW_NOT_COMPLETED'));
assert.equal(current.originalPageCount,0);
assert.equal(current.authority,'RESEARCH_ONLY');
assert.equal(current.production,'BLOCKED');
assert.ok(current.nextAction.includes('52'));

const fabricatedOriginal=evaluateSp0021PublicationAdmission({
 journalCitation:{journal:'河北渔业',year:2019,issue:5,pages:'52-54',url:'https://rdswxb.hainanu.edu.cn/article/app/id/4c4c9e4b-e159-48f4-8dd1-7bc1274e59e0/reference'},
 alternateCitation:{pages:'52-55',type:'patent_non_primary_bibliography',url:'https://patents.google.com/patent/CN114375893B/zh'},
 syndicatedArticle:{title:'迷你鹦鹉鱼的饲养与繁育',url:'https://www.fx361.com/page/2019/0708/5291492.shtml',access:'excerpt_only'},
 mirror:{url:'https://m.yc6318.cn/aqwz/aritcle19581.html',access:'full_text_unverified'},
 originalJournalPages:{fileSha256:'0'.repeat(64),pages:[52,53,54],visuallyVerified:false},
 independentScientificReview:null,
});
assert.equal(fabricatedOriginal.status,'HOLD_ORIGINAL_VISUAL_VERIFICATION_REQUIRED');
assert.deepEqual(fabricatedOriginal.promotableClaimIds,[]);
assert.ok(fabricatedOriginal.blockers.includes('ORIGINAL_VISUAL_VERIFICATION_MISSING'));

// Even after seeing the original, user-facing scientific claims require an
// independently reviewed, species-scoped decision; presence alone isn't PASS.
const seenOriginal=evaluateSp0021PublicationAdmission({
 journalCitation:{journal:'河北渔业',year:2019,issue:5,pages:'52-54',url:'https://rdswxb.hainanu.edu.cn/article/app/id/4c4c9e4b-e159-48f4-8dd1-7bc1274e59e0/reference'},
 alternateCitation:{pages:'52-55',type:'patent_non_primary_bibliography',url:'https://patents.google.com/patent/CN114375893B/zh'},
 syndicatedArticle:{title:'迷你鹦鹉鱼的饲养与繁育',url:'https://www.fx361.com/page/2019/0708/5291492.shtml',access:'excerpt_only'},
 mirror:{url:'https://m.yc6318.cn/aqwz/aritcle19581.html',access:'full_text_unverified'},
 originalJournalPages:{fileSha256:'1'.repeat(64),pages:[52,53,54],visuallyVerified:true},
 independentScientificReview:null,
});
assert.equal(seenOriginal.status,'HOLD_INDEPENDENT_SCIENCE_REVIEW_REQUIRED');
assert.deepEqual(seenOriginal.promotableClaimIds,[]);
assert.deepEqual(seenOriginal.allowedProductChanges,[]);

console.log('AQUA_SP0021_ORIGINAL_PUBLICATION_NO_FALSE_PROMOTION_PASS',
 JSON.stringify({originalPages:current.originalPageCount,
 pageRangeConflict:true,candidateClaims:prior.claims.length,
 newReviewedReproductionUnits:0,modelCalls:0,production:'BLOCKED'}));
