import assert from 'node:assert/strict';
import {readFileSync,writeFileSync}from'node:fs';
import {parseOpenTaskAnswer,renderOpenTaskAnswer}from'./aqua-rag-m0-open-task-answer';
import {findUnauthorizedOpenTaskActions,hasUnverifiedSourceFreeClinicalInference}from'./aqua-rag-m0-open-task-authority';
const src='evals/aquarium-qa/AQUA_GUPPY_STOOL_QUESTION_EVIDENCE_AND_DYNAMIC_REAL_20261110.json';
const runs=JSON.parse(readFileSync(src,'utf8')).output as Array<{
 question:string;modelDrafts:Array<{raw:string}>;
 evidencePlan:{admitted:string[]};result:{text:string};
}>;
assert.equal(runs.length,2);
const replay=[];
for(const r of runs){
 assert.deepEqual(r.evidencePlan.admitted,[]);
 assert.ok(r.modelDrafts.length);
 let detected=0;
 for(const draft of r.modelDrafts){
  const candidate=parseOpenTaskAnswer(draft.raw,[r.question]);
  assert.ok(candidate);
  const text=renderOpenTaskAnswer(candidate);
  const sourceFreeInference=hasUnverifiedSourceFreeClinicalInference(text);
  assert.equal(sourceFreeInference,true,
   'actual false-approved model drafts must now be vetoed');
  assert.deepEqual(findUnauthorizedOpenTaskActions('下一步：核对最近一次换水记录及水温是否稳定。'),[]);
  detected++;
 }
 replay.push({question:r.question,sourceFreeInferencesBlocked:detected,
  oldFalseApprovedText:r.result.text.slice(0,240),newGate:'REJECT_UNVERIFIED_CLINICAL_INFERENCE'});
}
const path='evals/aquarium-qa/AQUA_GUPPY_STOOL_UNSOURCED_CAUSAL_GUARD_REPLAY_20261110.json';
writeFileSync(path,JSON.stringify({at:new Date().toISOString(),source:src,replay,
 caseStatus:'VETO PASS; FINAL USER ANSWER NOT SIGNED OFF'},null,2));
console.log('AQUA_REAL_QWEN_DRAFTS_UNSOURCED_CLAIMS_BLOCKED_PASS',JSON.stringify(replay));
