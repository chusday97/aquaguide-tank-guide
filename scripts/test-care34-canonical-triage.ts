import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {careActionRequiresExplicitReviewForExecution, getCareActionEvidence} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const guide=latestCareGuides.find(x=>x.id==='care_34');
const topic=careTopicsData.find(x=>x.id==='care_34');
assert.ok(guide&&topic);
const snap=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id===guide.id);
assert.ok(snap);
assert.match(guide.title,/先排查原因/);
assert.match(guide.titleEn,/Symptom Triage/);
assert.match(guide.condition,/不能仅凭.*确定/);
assert.match(guide.conditionEn,/cannot be diagnosed from appearance alone/i);
assert.doesNotMatch(guide.condition+guide.conditionEn,/电击漏电肌肉痉挛后骨骼变形|Micro-currents leaking.*physically pulling|Caused by generational inbreeding/i);
assert.equal(guide.steps.length,3);
const desired=[
  {zh:/记录.*游姿|观察.*游姿/,en:/record.*swimming|observe.*swimming/i},
  {zh:/核对.*饲料|检查.*饲料/,en:/review.*feed|check.*feed/i}
];
for(const [i,regex] of desired.entries()){
 const step=guide.steps[i];
 assert.match(step.how,regex.zh);
 assert.match(step.howEn,regex.en);
 const combined=[step.title,step.titleEn,step.how,step.howEn,step.why,step.whyEn].join(' ');
 assert.doesNotMatch(combined,/感应电笔|万用表|用.*测.*漏电|digital multimeter|voltage sensor|拌入.*维生素|骨粉|fortify.*vitamin|bone meal/i);
}
assert.match(guide.avoid,/不要自行.*带电|不要.*电器.*带电/);
for(let i=0;i<3;i++)for(const key of ['title','how','why'] as const)
 assert.equal(guide.steps[i][key],snap.steps[i][key], 'Chinese recovery snapshot parity');
assert.equal(guide.title,snap.title);
assert.equal(guide.condition,snap.condition);
assert.equal(guide.avoid,snap.avoid);
const actions=getCareActionEvidence(topic).filter(x=>x.kind==='immediate');
assert.equal(actions.length,3);
for(const action of actions){
 assert.equal(action.reviewStatus,'draft','clinical review cannot be manufactured');
 assert.equal(action.executionStatus,'executable','new low-risk observation steps can record completion');
}
const old=[
'排查水族器材防漏电：用感应电笔逐一排查水下加热棒、水泵电线是否有微弱感应漏电。',
'补充复合维生素C与钙质：在投喂的饲料中拌入水溶性维生素C与矿物质骨粉。'];
for(const x of old){
 assert.equal(careActionRequiresExplicitReviewForExecution(topic,x),true,'retired high-risk procedure remains blocked');
 assert.equal(careActionRequiresExplicitReviewForExecution({...topic,id:'other-spinal'},x),true,'ID change cannot bypass');
}
const hashes=[
'd259d8af5e9c31343af423520629c4f003e7488ba1ac5dafadc0035207446388',
'f7f836f263d431a7ca1ab321e4906b6e8a395dbaea46d785ee1decd966a29d70',
'a7d23d4dd99dd3a47e6a60e95b8db3076eef676196f6bca4e6be054729278f09'];
for(const [i,h] of hashes.entries()){
 const path='public'+guide.steps[i].imageUrl;
 assert.equal(createHash('sha256').update(fs.readFileSync(path)).digest('hex'),h,'original art preserved');
}
const units=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_34:'));
assert.ok(units.length>=4);
for(const unit of units){
 assert.doesNotMatch(unit.content,/感应电笔|骨粉|water-connected voltage testing|use a digital multimeter|mineral bone meal|physically pulling malleable/i,'retired recipes cannot leak into Care34 RAG');
 assert.notEqual(unit.metadata.reviewStatus,'reviewed');
}
console.log('CARE34_CANONICAL_TRIAGE=PASS: source, snapshot, RAG, unsigned low-risk actions, old high-risk gate and hashes');
