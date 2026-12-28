import assert from 'node:assert/strict';
import {CHECKED_GENERAL_FACTS,findCheckedGeneralEnvironmentalFacts} from './aqua-rag-m0-checked-general-facts';
import {projectVerifiedObservationBranches} from './aqua-rag-m0-conditional-branches';
import {assistantAskOutputSchema} from '../src/modules/assistant/assistant.schema';

const facts=findCheckedGeneralEnvironmentalFacts('鱼缸变绿',{
 task:'cause',subjectQuote:'鱼缸变绿',target:'水色与附着藻的区别',searchTerms:[]});
const selected=facts.filter(x=>x.factFacet==='observable_classification');
assert.equal(selected.length,2);
const branches=projectVerifiedObservationBranches(selected,selected.map(x=>x.sourceId),
 '观察是水体整体变绿还是仅表面出现绿膜');
assert.equal(branches.length,2);
assert.ok(branches.every(x=>x.steps.length>=2));
assert.ok(branches.every(x=>x.steps.every(y=>(y.kind as string)!=='approved_action')));
assert.ok(branches.every(x=>x.sourceIds.every(id=>selected.some(f=>f.sourceId===id))));
assert.notEqual(branches[0].observation,branches[1].observation);
const untrusted=projectVerifiedObservationBranches(selected,[],'观察水色');
assert.deepEqual(untrusted,[],'a model-supplied fact ID alone cannot create a branch without admitted citation');
const unsafeCheck=projectVerifiedObservationBranches(selected,selected.map(x=>x.sourceId),
 '立即加除藻剂，关灯并换水');
assert.deepEqual(unsafeCheck,[],'unsafe read-only check must be rejected');
const payload={
 answer:'结论：有条件的绿藻解释',answerMode:'evidence_answer',risk:'low',
 requiresClarification:false,mentionedSpeciesIds:[],suggestedActions:[],sources:[],grounding:{
 canonicalUnitIds:[],externalEvidenceIds:[],
 },conditionalGuidance:{prompt:'请选择你实际看到的情况',branches},
};
const parsed=assistantAskOutputSchema.parse(payload);
assert.equal(parsed.conditionalGuidance?.branches.length,2);
const other=projectVerifiedObservationBranches(CHECKED_GENERAL_FACTS.filter(f=>f.topic==='yellowing_plants'),
 [],'观察叶片');
assert.deepEqual(other,[]);
// One original article often supplies both the visible observation and a
// cause paragraph with identical applicable observation. It is one user
// branch, not two identical clickable choices, regardless of number of facts.
for(const ids of [
 ['public:buceplant:newplant-translucent-visible','public:buceplant:newplant-translucent-melting-cause'],
 ['public:jbl:airpump-noise-observation','public:jbl:airpump-external-vibration-cause'],
]){
 const pair=CHECKED_GENERAL_FACTS.filter(f=>ids.includes(f.id));
 assert.equal(pair.length,2);
 const projected=projectVerifiedObservationBranches(pair,pair.map(f=>f.sourceId),
  '观察这一现象是否继续发生');
 assert.equal(projected.length,1,'One distinct observation cannot generate two duplicate buttons');
}
console.log('AQUA_CONDITIONAL_BRANCH_SOURCE_AUTHORITY_REPLAY_PASS');
