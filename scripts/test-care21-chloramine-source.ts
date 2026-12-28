import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,getCareFollowUpAction} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const g=latestCareGuides.find(x=>x.id==='care_21');
const topic=careTopicsData.find(x=>x.id==='care_21');
assert.ok(g&&topic);
const s=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id===g.id);
assert.ok(s);
const text=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(z=>[z.title,z.titleEn,z.how,z.howEn,z.why,z.whyEn])].join(' ');
assert.doesNotMatch(text,/静置晾水24小时|静置24小时|打气2小时|leave it uncovered indoors for 24 hours|aerate for 2 hours|fully dissipate naturally|rest tap water.*evaporate|换水1\/4|drain 1\/4|stopping precisely when 1\/4|只换四分之一绝不伤及|preserving 75% of established biological filter|分5分钟慢速加满|strictly under 1°C/i);
assert.match(g.steps[0].how,/氯(及|与|和)氯胺/);
assert.match(g.steps[0].howEn,/chlorine and chloramine/i);
assert.match(g.steps[0].how,/水质调理剂|除氯剂/);
assert.match(g.steps[0].howEn,/conditioner|dechlorinator/i);
assert.match(g.steps[1].how,/水质|硝酸盐|检测/);
assert.match(g.steps[1].howEn,/test|nitrate|readings/i);
assert.match(g.steps[2].how,/已处理|除氯/);
assert.match(g.steps[2].howEn,/conditioned/i);
for(const key of ['title','condition','avoid'] as const)assert.equal(g[key],s[key]);
for(let i=0;i<3;i++)for(const key of ['title','how','why'] as const)assert.equal(g.steps[i][key],s.steps[i][key]);
const actions=getCareActionEvidence(topic).filter(x=>x.kind==='immediate');
assert.equal(actions.length,3);
for(const x of actions)assert.equal(x.reviewStatus,'draft','candidate not a human review');
for(const en of [true,false]){const follow=getCareFollowUpAction(topic,en);assert.match(follow,en?/chlorine|chloramine|ammonia|nitrite/i:/余氯|氯胺|氨|亚硝酸盐/);assert.doesNotMatch(follow,/运输袋|transport bag|within 24 hours|24小时/i)}
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_21:'));
assert.ok(docs.length>=4);
for(const doc of docs){assert.doesNotMatch(doc.content,/静置24小时|晾水24小时|drain 1\/4|24 hours to evaporate chlorine|stopping precisely when 1\/4/i);assert.notEqual(doc.metadata.reviewStatus,'reviewed');}
const hashes=['26218f2848845068d8e224e304bdfe89d7c5f2a329aa92eeda75c45e288654fd','908dbbed5609c58b5975457dac856232059436fe172dbcbed489128d0c9029cb','20cb794359b3a845a2172e577e97259d4b8c04e8ec8278e689eb84b47349d402'];
for(let i=0;i<3;i++){const path='public'+g.steps[i].imageUrl;assert.equal(createHash('sha256').update(fs.readFileSync(path)).digest('hex'),hashes[i],'original historical art preserved')}
console.log('CARE21_CHLORAMINE_SOURCE=PASS: no standing-water dechlorination shortcut, snapshot, source, RAG, 3 draft actions, pictures pinned');
