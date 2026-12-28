import assert from 'node:assert/strict';
import fs from 'node:fs';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareFollowUpAction,getCareActionEvidence} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const guide=latestCareGuides.find(g=>g.id==='care_01');
const topic=careTopicsData.find(t=>t.id==='care_01');
const snapshot=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((g:{id:string})=>g.id==='care_01');
assert.ok(guide&&topic&&snapshot);
assert.match(guide.condition,/运输|运输袋/);
assert.match(guide.conditionEn,/transport/i);
assert.match(guide.condition,/隔离|检疫/);
assert.match(guide.conditionEn,/quarantine/i);
assert.match(guide.steps[0].how,/已循环|硝化|过滤/);
assert.match(guide.steps[0].howEn,/cycled|filtration/i);
assert.match(guide.steps[1].how,/短途|长途/);
assert.match(guide.steps[1].howEn,/short|long|shipped/i);
assert.match(guide.steps[1].how,/氨|袋水/);
assert.match(guide.steps[1].howEn,/ammonia|bag water/i);
assert.match(guide.steps[2].how,/隔离|检疫/);
assert.match(guide.steps[2].howEn,/quarantine/i);
assert.match(guide.steps[2].how,/呼吸|游姿|活动/);
assert.match(guide.steps[2].howEn,/breathing|swim|activity/i);
assert.match(guide.avoid,/运输袋|袋水/);
assert.match(guide.avoidEn,/bag water/i);
const current=[guide.condition,guide.conditionEn,guide.avoid,guide.avoidEn,...guide.steps.flatMap(x=>[x.title,x.titleEn,x.how,x.howEn,x.why,x.whyEn])].join(' ');
assert.doesNotMatch(current,/整袋泡水20分钟|每隔8分钟加一次|分3次完成|1\/4 volume|every 10 minutes|repeating 3 times|sealed bag for 20 minutes|float undisturbed for 20 to 30 minutes|swim bladder and organs/i,'no universal fixed minute/volume or old claim');
for(const k of ['title','condition','avoid'] as const)assert.equal(guide[k],snapshot[k]);
for(let i=0;i<3;i++)for(const k of ['title','how','why'] as const)assert.equal(guide.steps[i][k],snapshot.steps[i][k]);
const actions=getCareActionEvidence(topic).filter(a=>a.kind==='immediate');
assert.equal(actions.length,3);
for(const action of actions)assert.equal(action.reviewStatus,'draft');
for(const isEn of [false,true]){
 const follow=getCareFollowUpAction(topic,isEn);
 assert.match(follow,isEn?/quarantine|breathing|ammonia|nitrite/i:/隔离|呼吸|氨|亚硝酸盐/);
 assert.doesNotMatch(follow,/fixed.*minute|固定20分钟|mandatory.*mix|必须分3次/i);
}
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_01:'));
assert.ok(docs.length>=4);
for(const doc of docs){
 assert.doesNotMatch(doc.content,/整袋泡水20分钟|每隔8分钟加一次|分3次完成|1\/4 volume of aquarium water.*every 10 minutes|swim bladder and organs/i);
 assert.notEqual(doc.metadata.reviewStatus,'reviewed');
}
// Original image references remain on the source Guide; the image review registry pins actual bytes.
for(let i=0;i<3;i++)assert.ok(fs.existsSync('public'+guide.steps[i].imageUrl));
console.log('CARE01_ACCLIMATION_SOURCE=PASS: transport-state branch, prepared quarantine tank, non-fixed acclimation, explicit follow-up, unsigned source gate');
