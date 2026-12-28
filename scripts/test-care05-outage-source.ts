import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareFollowUpAction,getCareActionEvidence} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const guide=latestCareGuides.find(g=>g.id==='care_05');
const topic=careTopicsData.find(t=>t.id==='care_05');
const snapshot=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((g:{id:string})=>g.id==='care_05');
assert.ok(guide&&topic&&snapshot);
for(const key of ['title','condition','avoid'] as const)assert.equal(guide[key],snapshot[key]);
for(let i=0;i<3;i++)for(const key of ['title','how','why'] as const)assert.equal(guide.steps[i][key],snapshot.steps[i][key]);
assert.match(guide.steps[0].how,/温度计/);
assert.match(guide.steps[0].howEn,/thermometer/i);
assert.match(guide.steps[0].how,/加热|过滤|气泵|供氧/);
assert.match(guide.steps[1].how,/外侧保温/);
assert.match(guide.steps[1].how,/气体交换|供氧/);
assert.match(guide.steps[2].how,/分阶段|小幅/);
assert.match(guide.steps[2].howEn,/species/i);
const all=[guide.condition,guide.conditionEn,guide.avoid,guide.avoidEn,...guide.steps.flatMap(s=>[s.title,s.titleEn,s.how,s.howEn,s.why,s.whyEn])].join(' ');
assert.doesNotMatch(all,/塑料瓶装温水浮水面|温水瓶|固定40°C|40°C|1°C.*2小时|26°C.*终点|统一18°C危险线/i,'retired warming recipe must not be prescribed');
const originals=[
 ['05_temp_drop_emergency_step_1_1x1.jpg','320f71781389196144c7702d4412fdf9ba6969707cd713c2bf20b3b627a8835f'],
 ['05_temp_drop_emergency_step_2_1x1.jpg','cd3bec4f91b40a0dce061a387bdc541f65fa15887fe388b4afb60d88af961b6c'],
 ['05_temp_drop_emergency_step_3_1x1.jpg','d6661768cb9014705a2741f1c738a035de27bfa0caca5c490e8e60e9abbe1fae']
];
for(let i=0;i<3;i++){
 assert.equal(guide.steps[i].imageUrl,'/care-guides-handdrawn/'+originals[i][0]);
 assert.equal(createHash('sha256').update(fs.readFileSync('public'+guide.steps[i].imageUrl)).digest('hex'),originals[i][1]);
}
assert.equal(createHash('sha256').update(fs.readFileSync('public'+guide.coverUrl)).digest('hex'),'8bea184959fa9a5f4ea740345537dbb8f4a468fe02624caf17d0b98645e46c00');
const actions=getCareActionEvidence(topic).filter(a=>a.kind==='immediate');
assert.equal(actions.length,3);for(const action of actions)assert.equal(action.reviewStatus,'draft');
for(const en of [false,true]){
 const follow=getCareFollowUpAction(topic,en);
 assert.match(follow,en?/temperature|thermometer/i:/水温|温度计/);
 assert.match(follow,en?/aeration|filtration|oxygen|power/i:/供氧|过滤|停电|断电/);
 assert.match(follow,en?/species|range/i:/鱼种|适温/);
 assert.doesNotMatch(follow,/within 24 hours|24 小时内|塑料瓶装温水|bottle warm/i,'no universal fixed deadline or bottled-water intervention');
}
const docs=buildCanonicalAquariumRetrievalIndex().filter(d=>d.id.startsWith('care:care_05:'));
assert.ok(docs.length>=4);
for(const d of docs){assert.doesNotMatch(d.content,/塑料瓶装温水浮水面|固定40°C|每2小时升温1°C/i);assert.notEqual(d.metadata.reviewStatus,'reviewed');}
const page=fs.readFileSync('src/pages/CareEncyclopedia.tsx','utf8');
assert.match(page,/topic\.id === 'care_05'/,'specific image/warning gate exists');
assert.match(page,/\!\(topic\.id === 'care_05' && boundedActiveGuideStep === 0\)/,'legacy warm bottle Step1 artwork must be hidden');
console.log('CARE05_OUTAGE_SOURCE=PASS: source/snapshot/RAG species boundary, stage observations, source-specific follow-up, 4 image hashes pinned, 3 draft actions only');
