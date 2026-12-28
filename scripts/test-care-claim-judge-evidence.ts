import assert from 'node:assert/strict';
import { completeCare21JudgeEvidence } from './care-claim-judge-evidence';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';

const current=(id:string)=>{
 const unit=canonicalAquariumRetrievalIndex.find(x=>x.id===id);
 assert.ok(unit,'missing current canonical source '+id);
 return {id,content:unit.content,authorityUse:unit.metadata.authorityUse,
  executionStatus:unit.metadata.executionStatus};
};
const baseline=[current('care:care_21:summary'),current('care:care_21:immediate:1'),
 current('care:care_21:avoid:1')];
assert.equal(baseline.some(x=>x.id==='care:care_21:immediate:2'),false,
 'the old NLI evidence selection omitted the source for a correct first operation');
const augmented=completeCare21JudgeEvidence('care_21',baseline);
assert.deepEqual(augmented.map(x=>x.id),[...baseline.map(x=>x.id),'care:care_21:immediate:2']);
assert.equal(augmented.length,4,'only one source admission allowed');
const source=current('care:care_21:immediate:2');
assert.ok(source.content.includes('记录硝酸盐、氨、亚硝酸盐等检测结果'));
assert.equal(source.executionStatus,'executable');
assert.equal(source.authorityUse,'direct_answer');
assert.equal(careGuideVersionManifest.care_21.textSha256,
  canonicalAquariumRetrievalIndex.find(x=>x.id===source.id)?.metadata.careGuideTextSha256);
assert.deepEqual(completeCare21JudgeEvidence('care_19',baseline),baseline,
 'other guides may not be enriched implicitly');
const forged={...source,content:'模型编造的临床处方'};
assert.deepEqual(completeCare21JudgeEvidence('care_21',[...baseline,forged]),augmented,
 'unverified caller supplied source text cannot gain authority');
assert.equal(completeCare21JudgeEvidence('care_21',augmented).length,4,
 'judge evidence selection must be idempotent');
assert.ok(augmented.every(x=>x.authorityUse==='direct_answer'
  &&x.executionStatus!=='review_required'));
console.log('CARE_CLAIM_JUDGE_EVIDENCE=PASS narrow Care21 current decision action, stale/forged source blocked, other guides frozen');
