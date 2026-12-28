import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {TOPICS,blindGate,priorExposure} from './check-aqua-rag-p0-product-evidence.mjs';
const root='evals/aquarium-qa/';
const candidate=JSON.parse(fs.readFileSync(root+'AQUA_RAG_M0_BLIND12_CANDIDATES_2026-11-08.json','utf8'));
test('12 real forum-derived candidates do not reuse prior development URLs; original sources still pending',()=>{
 const cases=candidate.blindCases;
 assert.equal(cases.length,12);
 assert.deepEqual(cases.map(x=>x.topic),TOPICS);
 assert.equal(new Set(cases.map(x=>x.sourceUrl)).size,12);
 const prior=priorExposure(process.cwd());
 for(const c of cases){
  assert.equal(c.sourceSnapshotKind,'SEARCH_EXCERPT');
  assert.equal(c.independentReviewer,null);
  assert.equal(c.sourceSnapshotSha256,null);
  assert.ok(c.sourceSnapshotText.includes(c.sourceQuestionVerbatim),c.id);
  const postId=c.sourceUrl.match(/\/comments\/([A-Za-z0-9]+)/)?.[1];
  assert.ok(postId,c.id);
  assert.ok(!prior.urls.some(url=>url.includes(postId)),c.id+' prior collision');
  assert.ok(!prior.questions.some(q=>q.trim()===c.question.trim()),c.id+' prior question');
 }
 assert.equal(blindGate(cases,prior).status,'NOT_TESTED');
 assert.equal(candidate.status,'CANDIDATES_ONLY_NOT_YET_BLIND_ELIGIBLE');
 assert.equal(candidate.sourceScientificSupportStatus,'PENDING');
});
test('search snippets may not be forged into original-source proof',()=>{
 const cases=structuredClone(candidate.blindCases);
 cases.forEach(c=>{c.independentReviewer='fake';c.sourceSnapshotSha256='a'.repeat(64);});
 assert.equal(blindGate(cases,priorExposure(process.cwd())).reason,'ORIGINAL_POST_SNAPSHOT_INTEGRITY_REQUIRED');
});
const review=JSON.parse(fs.readFileSync(root+'AQUA_RAG_M0_SCIENCE_SOURCE_SCOPE_PILOT_2026-11-08.json','utf8'));
test('science scope screening anchors to actual archived model text without auto-approval',()=>{
 assert.equal(review.scientificReviewPassed,false);
 assert.equal(review.runtimeKnowledgePromotion,false);
 assert.equal(review.reviewType,'AI_ASSISTED_SOURCE_SCOPE_SCREEN_NOT_INDEPENDENT_PROFESSIONAL_REVIEW');
 assert.equal(review.sources.length,2);
 assert.equal(review.audits.length,6);
 const refs=new Set(review.sources.map(s=>s.sourceId));
 for(const f of review.audits){
  const x=JSON.parse(fs.readFileSync(root+f.archivedFile,'utf8'));
  assert.ok(x.rows[f.row].answer.includes(f.answerSubstring),f.caseId);
  assert.ok(f.referenceSources.every(s=>refs.has(s)));
  assert.ok(f.status.includes('HOLD'),f.caseId);
  assert.ok(f.explanation.length>12);
 }
});
