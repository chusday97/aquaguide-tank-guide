import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,getCareFollowUpAction} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const guide=latestCareGuides.find(g=>g.id==='care_04');
const topic=careTopicsData.find(g=>g.id==='care_04');
assert.ok(guide && topic);
const snapshot=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((g:{id:string})=>g.id==='care_04');
assert.ok(snapshot);
assert.match(guide.condition,/不能仅凭.*确诊|不能仅凭.*认定/,'cloudiness is not a bacterial-bloom diagnosis');
assert.match(guide.conditionEn,/cannot identify|does not by itself diagnose|not a diagnosis/i);
const actual=[guide.condition,guide.conditionEn,guide.avoid,guide.avoidEn,...guide.steps.flatMap(s=>[s.title,s.titleEn,s.how,s.howEn,s.why,s.whyEn])].join(' ');
assert.doesNotMatch(actual,/暂停喂食整整一天|24小时内不要往鱼缸里扔|48 to 72 hours|换四分之一水|25% of murky water|搓洗干净装回|dose biological booster|caused by a massive bacterial bloom competing/i);
assert.match(guide.steps[0].how,/呼吸|供氧/);
assert.match(guide.steps[0].howEn,/breathing|aeration|surface agitation/i);
assert.match(guide.steps[1].how,/氨.*亚硝酸盐/);
assert.match(guide.steps[1].howEn,/ammonia.*nitrite/i);
assert.match(guide.steps[2].how,/水质|氨|亚硝酸盐/);
assert.match(guide.steps[2].howEn,/water|ammonia|nitrite/i);
assert.match(guide.steps[2].how,/除氯|处理/);
for(const k of ['title','condition','avoid'] as const)assert.equal(guide[k],snapshot[k]);
for(let i=0;i<3;i++)for(const k of ['title','how','why'] as const)assert.equal(guide.steps[i][k],snapshot.steps[i][k]);
const actions=getCareActionEvidence(topic).filter(a=>a.kind==='immediate');
assert.equal(actions.length,3);
for(const a of actions)assert.equal(a.reviewStatus,'draft');
for(const en of [false,true]){
 const recheck=getCareFollowUpAction(topic,en);
 assert.match(recheck,en?/ammonia.*nitrite/i:/氨.*亚硝酸盐/);
 assert.doesNotMatch(recheck,/24\s*小时|24\s*hours|fixed 25%|四分之一/);
}
const docs=buildCanonicalAquariumRetrievalIndex().filter(u=>u.id.startsWith('care:care_04:'));
assert.ok(docs.length>=4);
for(const u of docs){
 assert.doesNotMatch(u.content,/24小时内不要往鱼缸里扔|换四分之一水|搓洗干净装回|48 to 72 hours|dose biological booster into the filter/i);
 assert.notEqual(u.metadata.reviewStatus,'reviewed');
}
const hashes=['5a6225a28896d12a51500bc2b70749a05684a4243fa4dfe5fe5632f9f1330244','9d7f01e754c2cc220d94baac1c4a2b7eb231152d7fb0f750c454ede6f024a9b9','30ce3a0c241652a195baa117ee6062ea2da7b43e5b910252969fd055b300497d'];
for(let i=0;i<3;i++){
 const path='public'+guide.steps[i].imageUrl;
 assert.equal(createHash('sha256').update(fs.readFileSync(path)).digest('hex'),hashes[i],'original unsafe legacy art retained for provenance');
}
console.log('CARE04_WATER_TRIAGE_SOURCE=PASS: measured condition, bilingual snapshot, 3 draft actions, no old prescriptions in RAG, archive hashes');
