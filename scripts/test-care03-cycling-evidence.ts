import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,getCareFollowUpAction} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const g=latestCareGuides.find(x=>x.id==='care_03');
const topic=careTopicsData.find(x=>x.id==='care_03');
assert.ok(g&&topic);
const s=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id===g.id);
assert.ok(s);
const combined=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(x=>[x.title,x.titleEn,x.how,x.howEn,x.why,x.whyEn])].join(' ');
assert.doesNotMatch(combined,/空转3天|72小时|48 hours|24\s*hours|7\s*[-–~～至]\s*10\s*天|7-10天|静候7天|2\s*to\s*3\s*weeks|14\s*to\s*21\s*days|3[-–]5粒|3\s*to\s*5\s*grains|一盖硝化|水变通透再放鱼|water clears,? add fish|no water changes during cycling/i,'no fixed-day/fixed-dose/photo-clear readiness');
assert.match(g.steps[0].how,/除氯|水质/);
assert.match(g.steps[1].how,/氨|亚硝酸盐/);
assert.match(g.steps[2].how,/氨|亚硝酸盐/);
assert.match(g.steps[2].how,/连续|稳定|再次/);
assert.match(g.steps[2].howEn,/ammonia and nitrite/i);
assert.match(g.steps[2].howEn,/repeat|repeated|stable/i);
assert.match(g.steps[2].how,/不能|不要/);
for(let i=0;i<3;i++)for(const key of ['title','how','why'] as const)assert.equal(g.steps[i][key],s.steps[i][key]);
assert.equal(g.condition,s.condition);assert.equal(g.avoid,s.avoid);
const actions=getCareActionEvidence(topic).filter(x=>x.kind==='immediate');
assert.equal(actions.length,3);for(const a of actions){assert.equal(a.reviewStatus,'draft','cannot self-sign');}
for(const locale of [false,true]){const follow=getCareFollowUpAction(topic,locale);assert.match(follow,locale?/ammonia and nitrite/i:/氨.*亚硝酸盐/);assert.doesNotMatch(follow,/24 小时|within 24 hours|鱼只呼吸|fish breathing/i,'fishless new tank must not inherit sick-fish follow-up');}
const units=buildCanonicalAquariumRetrievalIndex().filter(u=>u.id.startsWith('care:care_03:'));
assert.ok(units.length>=4);
for(const u of units){assert.doesNotMatch(u.content,/7\s*[-~～至]\s*10\s*天|静候7天|空转3天|7-10 days.*add fish|water looks clear,? add fish|3-5 grains/i);assert.notEqual(u.metadata.reviewStatus,'reviewed');}
const original=[
'public/care-guides-handdrawn/03_new_tank_cycling_step_1_1x1.jpg',
'public/care-guides-handdrawn/03_new_tank_cycling_step_2_1x1.jpg',
'public/care-guides-handdrawn/03_new_tank_cycling_step_3_1x1.jpg'];
const originalsSha=['927896df6d35a079977043ee9b120f2906ae6980e0a58a865c1a41be9fd5606b','f0cefe0bc191ce81a974a34c5dac1c31df7531ed53e6b12c32352eb6a58075c1','f9f80e8e2f4b08ce00299fbc85f508933f593b0a86a07c424c62603ce179e81d'];
for(let i=0;i<3;i++){assert.equal(fs.existsSync('public'+g.steps[i].imageUrl),true);assert.equal('public'+g.steps[i].imageUrl,original[i]);const x=fs.readFileSync(original[i]);assert.equal(createHash('sha256').update(x).digest('hex'),originalsSha[i],'retired image bytes unchanged');}
console.log('CARE03_CYCLING_SOURCE=PASS: chemical readings not visual/fixed-day, source/snapshot/RAG, 3 draft actions, images archived');
