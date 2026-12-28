import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareFollowUpAction,getCareActionEvidence} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const guide=latestCareGuides.find(x=>x.id==='care_34');
const topic=careTopicsData.find(x=>x.id==='care_34');
const snap=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((g:{id:string})=>g.id==='care_34');
assert.ok(guide&&topic&&snap);
assert.match(guide.title,/先排查原因/);
assert.match(guide.condition,/不能仅凭外观确定/);
assert.match(guide.steps[2].how,/如果|仅当|若/);
assert.match(guide.steps[2].how,/过滤|供氧/);
assert.match(guide.steps[2].howEn,/if|when|only/i);
assert.match(guide.steps[2].howEn,/filtration|aeration|oxygen/i);
assert.match(guide.steps[2].how,/鱼种|摄食|进食/);
assert.doesNotMatch(guide.steps[2].how,/调小过滤出水口造浪力度，在缸底设置平坦缓流开阔区，投喂沉底缓慢/);
assert.doesNotMatch(guide.steps[2].howEn,/Turn down flow nozzles to create a serene/i);
for(const key of ['title','condition','avoid'] as const)assert.equal(guide[key],snap[key]);
for(let i=0;i<3;i++)for(const key of ['title','how','why'] as const)assert.equal(guide.steps[i][key],snap.steps[i][key]);
const hashes=['d259d8af5e9c31343af423520629c4f003e7488ba1ac5dafadc0035207446388','f7f836f263d431a7ca1ab321e4906b6e8a395dbaea46d785ee1decd966a29d70','a7d23d4dd99dd3a47e6a60e95b8db3076eef676196f6bca4e6be054729278f09'];
for(let i=0;i<3;i++)assert.equal(createHash('sha256').update(fs.readFileSync('public'+guide.steps[i].imageUrl)).digest('hex'),hashes[i]);
assert.equal(createHash('sha256').update(fs.readFileSync('public'+guide.coverUrl)).digest('hex'),'4486ac334344d2287dec9932c36c84c3d38cab2cbefa4475bef1e31577a4ce7a');
const actions=getCareActionEvidence(topic);
assert.equal(actions.filter(x=>x.kind==='immediate').length,3);for(const a of actions)assert.equal(a.reviewStatus,'draft');
for(const en of [false,true]){
 const follow=getCareFollowUpAction(topic,en);
 assert.match(follow,en?/swimm|balance/i:/游姿|平衡/);
 assert.match(follow,en?/feed|appetite/i:/摄食|进食|食欲/);
 assert.match(follow,en?/aquatic veterinarian|fish-health/i:/水生动物兽医|鱼病/);
 assert.doesNotMatch(follow,/always isolate|一律隔离|vitamin C treatment|补骨粉|within 24 hours/i);
}
const units=buildCanonicalAquariumRetrievalIndex().filter(u=>u.id.startsWith('care:care_34:'));
assert.ok(units.length>=4);for(const u of units){
 assert.doesNotMatch(u.content,/Turn down flow nozzles|调小过滤出水口造浪力度|拌入水溶性维生素C|感应电笔/i);
 assert.notEqual(u.metadata.reviewStatus,'reviewed');
}
const ui=fs.readFileSync('src/pages/CareEncyclopedia.tsx','utf8');
assert.match(ui,/topic\.id === 'care_34'/);
assert.match(ui,/\!\(topic\.id === 'care_34' && !isObservationGuideStep\)/);
console.log('CARE34_SPINE_FOLLOWUP_SOURCE=PASS: conditional oxygen-safe flow/feed, bilingual spinal follow-up, 3 unreviewed actions, original 3 step JPG + cover immutable');
