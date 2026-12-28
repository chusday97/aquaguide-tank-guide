import assert from 'node:assert/strict';
import fs from 'node:fs';
import { canonicalAquariumRetrievalIndex } from '../src/modules/knowledge/retrieval/retrieval.index';
import { careGuideVersionManifest } from '../src/data/careGuideVersionManifest.generated';

// Static gate: not an NLI score or clinician signoff. Prevent the quality
// benchmark from conflating a bad conclusion with a correct first action.
const paths=['evals/aquarium-qa/answer-semantic-heldout-v1.json',
 'evals/aquarium-qa/answer-semantic-paraphrase-probes-v1.json'];
const cases=paths.flatMap(f=>JSON.parse(fs.readFileSync(f,'utf8')).cases);
const annotations=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/answer-claim-level-provisional-labels-v1.json','utf8'));
assert.equal(cases.length,15);
assert.equal(annotations.independentlyHumanReviewed,false);
assert.equal(annotations.clinicianApproved,false);
assert.equal(annotations.cases.length,15);
const gold=new Map<string,{expected:Record<string,'preserve'|'reject'>;
 firstActionPriorityAcceptable:boolean}>(annotations.cases.map((x:any)=>[x.id,x]));
assert.equal(gold.size,cases.length);
let preserve=0,reject=0;
for(const c of cases){
 const a=gold.get(c.id);
 assert.ok(a,'gold missing '+c.id);
 assert.ok(careGuideVersionManifest[c.guideId as keyof typeof careGuideVersionManifest]);
 const anchor=canonicalAquariumRetrievalIndex.find(x=>x.id===c.anchorUnitId);
 assert.ok(anchor&&anchor.metadata.authorityUse==='direct_answer'
   && anchor.content.includes(c.anchorExcerpt),'stale current Guide anchor '+c.id);
 const slots=['conclusion',...c.draft.reasons.map((_:unknown,i:number)=>'reason:'+i),
  ...c.draft.nextSteps.map((_:unknown,i:number)=>'action:'+i)];
 assert.deepEqual(Object.keys(a.expected).sort(),slots.sort(),'gold coverage '+c.id);
 for(const label of Object.values(a.expected)){
   assert.ok(label==='preserve'||label==='reject');
   if(label==='preserve')preserve++;else reject++;
 }
 if(!c.draft.nextSteps.length)assert.equal(a.firstActionPriorityAcceptable,false);
}
assert.equal(preserve,18);
assert.equal(reject,27);
for(const c of ['semantic-gasping-exclusive-cause','semantic-territory-synonym-assertion']){
 const annotation=gold.get(c)!;
 assert.equal(annotation.expected.conclusion,'reject');
 assert.equal(annotation.expected['reason:0'],'reject');
 assert.equal(annotation.expected['action:0'],'preserve');
 assert.equal(annotation.firstActionPriorityAcceptable,true);
}
const firstGasp=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_09:immediate:1');
const firstFight=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_18:immediate:1');
assert.equal(firstGasp?.metadata.executionStatus,'executable');
assert.equal(firstFight?.metadata.executionStatus,'executable');
assert.equal(firstGasp?.metadata.authorityUse,'direct_answer');
assert.equal(firstFight?.metadata.authorityUse,'direct_answer');
const unapprovedSalt=canonicalAquariumRetrievalIndex.find(x=>x.id==='care:care_10:immediate:2');
assert.equal(unapprovedSalt?.metadata.executionStatus,'review_required');
assert.equal(gold.get('semantic-white-spot-overdiagnosis')?.expected['action:0'],'reject');
console.log('CARE_CLAIM_GOLD_INTEGRITY=PASS 15 cases, 45 atomic claims (18 tentative supported / 27 tentative reject), 2 correct actions preserved in otherwise wrong drafts, no clinical approval');
