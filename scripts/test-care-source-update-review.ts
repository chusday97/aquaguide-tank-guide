import assert from 'node:assert/strict';
import { existsSync, readFileSync, unlinkSync, writeFileSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';
import { careTopicsData } from '../src/data/careTopicsData';
import { getCareActionEvidence, careActionReviewRegistry } from '../src/data/careEvidence';
import { buildCareSourceUpdateReviewQueue } from '../src/modules/knowledge/retrieval/care-source-update-review';
import type { AquariumNormalizedExternalEvidence } from '../src/modules/knowledge/retrieval/external-evidence.runtime';

const guideId='care_19';
const topic=careTopicsData.find(t=>t.id===guideId)!;
const currentAction=getCareActionEvidence(topic).find(a=>a.id==='care_19:immediate:1')!;
const version=careGuideVersionManifest[guideId].textSha256;
const initialRegistry=JSON.stringify(careActionReviewRegistry);
const initialText=currentAction.text;

const evidence: AquariumNormalizedExternalEvidence = {
  id:'test-external-1',
  source:{id:'academic-1',title:'External source fixture',publisher:'UF/IFAS',
    url:'https://edis.ifas.ufl.edu/publication/FA999',
    publishedAt:'2026-09-18',publicationDateEvidence:'server_page_metadata'},
  resolvedSourceType:'university',sourceTier:'authoritative',
  claim:'Fixture candidate disputes the named Care action.',
  evidenceText:'Synthetic excerpt in a fetched source fixture; reviewer must examine exact passage.',
  queryRelevance:'direct',claimSupport:'contradicts',
  sourceOrigin:'external_ephemeral',reviewStatus:'unknown',authorityUse:'citation_only',
};
const good={
  targetActionId:currentAction.id,
  expectedGuideTextSha256:version,
  expectedActionText:currentAction.text,
  assessedRelationToAction:'possible_conflict' as const,
  excerptVerification:'server_fetched_exact_quote' as const,
  verifiedDocumentUrl:evidence.source.url,
  evidence,
};
const run=(items:readonly any[])=>buildCareSourceUpdateReviewQueue(items);
let packet=run([good]);
assert.equal(packet.summary.readyForHumanReview,1);
assert.equal(packet.entries.length,1);
assert.equal(packet.entries[0].status,'needs_human_review');
assert.equal(packet.entries[0].target.actionId,currentAction.id);
assert.equal(packet.entries[0].target.guideId,guideId);
assert.equal(packet.entries[0].target.currentGuideTextSha256,version);
assert.equal(packet.entries[0].target.actionText,currentAction.text);
assert.deepEqual(packet.entries[0].target.candidateSourceIds,currentAction.citations.map(c=>c.id));
assert.equal(packet.entries[0].external.sourceTier,'authoritative');
assert.equal(packet.entries[0].external.sourcePublishedAt,'2026-09-18');
assert.equal(packet.entries[0].reviewerDecision,null);
assert.equal(packet.entries[0].automaticContentChanges,false);
assert.equal(packet.entries[0].currentActionExecutionStatus,currentAction.executionStatus);

packet=run([good,good]);
assert.equal(packet.entries.length,1,'deduplicate identical action/source/quote');

const one=(changes:Record<string,unknown>)=>run([{...good,...changes}]).entries[0];
assert.equal(one({targetActionId:'care_29:immediate:1'}).status,'hold_stale_target',
  'action text/version must anchor to the exact selected target, not another guide');
assert.equal(one({expectedGuideTextSha256:'0'.repeat(64)}).status,'hold_stale_target');
assert.equal(one({expectedActionText:'old action text'}).status,'hold_stale_target');
assert.equal(one({targetActionId:'qa_gen_removed:immediate:1'}).status,'hold_invalid_target');
assert.equal(one({assessedRelationToAction:'unassessed'}).status,'hold_unassessed_relation',
  'contradicts a QUESTION is not proof of contradicting the canonical action');
assert.equal(one({assessedRelationToAction:'supports'}).status,'hold_nonconflicting');
assert.equal(one({excerptVerification:'unverified'}).status,'hold_unverified_excerpt');
assert.equal(one({verifiedDocumentUrl:'https://other.example/redirect'}).status,'hold_unverified_excerpt');
assert.equal(one({verifiedDocumentUrl:'https://fake.edis.ifas.ufl.edu.evil.example/FA999',
  evidence:{...evidence,source:{...evidence.source,url:'https://fake.edis.ifas.ufl.edu.evil.example/FA999'}}}).status,'hold_untrusted_source');
assert.equal(one({evidence:{...evidence,source:{...evidence.source,publishedAt:undefined,
  publicationDateEvidence:undefined}}}).status,'hold_unverified_publication_date');
assert.equal(one({evidence:{...evidence,source:{...evidence.source,publishedAt:'2028-01-01'}}}).status,'hold_unverified_publication_date');
assert.equal(one({evidence:{...evidence,source:{...evidence.source,publishedAt:'2026-02-31'}}}).status,'hold_unverified_publication_date');
assert.equal(one({evidence:{...evidence,source:{...evidence.source,
  publicationDateEvidence:undefined}}}).status,'hold_unverified_publication_date');
assert.equal(one({evidence:{...evidence,sourceOrigin:'canonical'}}).status,'hold_unverified_excerpt');
assert.equal(one({evidence:{...evidence,reviewStatus:'reviewed',authorityUse:'direct_answer'}}).status,'hold_unverified_excerpt');
assert.equal(one({evidence:{...evidence,queryRelevance:'partial'}}).status,'hold_unassessed_relation');
assert.equal(one({evidence:{...evidence,claimSupport:'supports'}}).status,'hold_unassessed_relation',
  'directly contradictory relationship must be independently asserted at the action level');

const second=getCareActionEvidence(topic).find(a=>a.id==='care_19:immediate:2')!;
packet=run([{...good,targetActionId:second.id,expectedActionText:second.text},
            {...good,targetActionId:currentAction.id}]);
assert.equal(packet.entries.length,2,'two different actions stay separate even with same source');
assert.equal(packet.summary.readyForHumanReview,2);
assert.equal(JSON.stringify(careActionReviewRegistry),initialRegistry,'review queue must never approve clinical actions');
assert.equal(getCareActionEvidence(topic).find(a=>a.id===currentAction.id)?.text,initialText,
  'review packet must not mutate current Guide');
assert.equal(packet.entries.every(row=>row.automaticContentChanges===false && row.reviewerDecision===null),true);
// CLI contract: only explicitly prepared evidence packets, no silent output,
// and an old generated review packet must fail after the candidate changes.
const inputFilename='care-source-update-candidates-local-fixture.v1.json';
const outputFilename='care-source-update-review-local-fixture.v1.json';
const base='evaluation/product/';
const inputPath=base+inputFilename;
const outputPath=base+outputFilename;
assert.equal(existsSync(inputPath),false,'do not overwrite a real input fixture');
assert.equal(existsSync(outputPath),false,'do not overwrite a real review packet');
const cli=(args:string[])=>spawnSync(process.execPath,
  ['--import','tsx','scripts/build-care-source-update-review.ts','--input='+inputFilename,...args],
  {encoding:'utf8',timeout:20000});
try {
  writeFileSync(inputPath,JSON.stringify({schemaVersion:1,candidates:[good]},null,2));
  assert.notEqual(cli([]).status,0,'read-only check must not create a review packet');
  assert.equal(existsSync(outputPath),false);
  let result=cli(['--write']);
  assert.equal(result.status,0,result.stderr);
  const saved=JSON.parse(readFileSync(outputPath,'utf8'));
  assert.equal(saved.summary.readyForHumanReview,1);
  assert.equal(saved.entries[0].reviewerDecision,null);
  assert.equal(cli([]).status,0,'saved review packet should match current candidate');
  writeFileSync(inputPath,JSON.stringify({schemaVersion:1,candidates:[{...good,
    expectedActionText:'stale action text'}]},null,2));
  assert.notEqual(cli([]).status,0,'updated candidate must invalidate old review packet');
} finally {
  if (existsSync(inputPath)) unlinkSync(inputPath);
  if (existsSync(outputPath)) unlinkSync(outputPath);
}
assert.equal(JSON.stringify(careActionReviewRegistry),initialRegistry);
console.log('CARE_SOURCE_UPDATE_TRIAGE=PASS: exact action/version/source provenance, hold controls, candidate-only no auto promotion');
