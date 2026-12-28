import assert from 'node:assert/strict';
import {careTopicsData} from '../src/data/careTopicsData';
import {careActionRequiresExplicitReviewForExecution,getCareActionEvidence} from '../src/data/careEvidence';

const spinal=careTopicsData.find(x=>x.id==='care_34');
const filter=careTopicsData.find(x=>x.id==='care_19');
const feeding=careTopicsData.find(x=>x.id==='care_17');
assert.ok(spinal&&filter&&feeding);
const actions=getCareActionEvidence(spinal).filter(x=>x.kind==='immediate');
assert.equal(actions.length,3);
for(const action of actions){
 assert.equal(action.reviewStatus,'draft','editing the Guide cannot grant a clinical source approval');
 assert.equal(action.executionStatus,'executable','safe observation/feeding-history actions can be recorded');
 assert.equal(careActionRequiresExplicitReviewForExecution(spinal,action.text),false);
}
const retired=[
 '排查排查水族器材防漏电：用感应电笔逐一排查水下加热棒、水泵电线是否有微弱感应漏电。',
 '补充复合维生素C与钙质：在投喂的饲料中拌入水溶性维生素C与矿物质骨粉。'
];
for(const topic of [spinal,{...spinal,id:'other-spinal-symptom'}]){
 for(const text of retired){
  assert.equal(careActionRequiresExplicitReviewForExecution(topic,text),true,
   'original high-risk procedure must remain fail-closed irrespective of Guide ID');
 }
}
for(const action of getCareActionEvidence(filter).filter(x=>x.kind==='immediate'))
 assert.equal(action.executionStatus,'executable','ordinary filter behavior stays accepted');
assert.equal(getCareActionEvidence(feeding).filter(x=>x.kind==='immediate')[0]?.executionStatus,'executable');
console.log('CARE34_ELECTRICAL_SUPPLEMENT_GATE=PASS: new 3 draft observations executable, old 2 dangerous procedures blocked');

