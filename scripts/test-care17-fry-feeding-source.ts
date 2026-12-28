import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareFollowUpAction,getCareActionEvidence} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const g=latestCareGuides.find(x=>x.id==='care_17'),t=careTopicsData.find(x=>x.id==='care_17');
assert.ok(g&&t);
const snap=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id==='care_17');
assert.ok(snap);
const txt=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(s=>[s.title,s.titleEn,s.how,s.howEn,s.why,s.whyEn])].join(' ');
assert.doesNotMatch(txt,/小鱼刚出生第2天|On day 2 after birth|蛋黄微粒细小如粉尘|ideal protein-dense starter food|熟蛋黄化成水|Boil a chicken egg|滴管.*1-2滴|Two hours after feeding|投喂2小时后|lethal water mold|保护稚嫩鳃丝/i,'no mandatory egg-yolk or universal times');
assert.match(g.condition,/鱼种/);assert.match(g.conditionEn,/species|mouth/i);
assert.match(g.steps[0].how,/卵黄囊|平游/);assert.match(g.steps[0].howEn,/yolk sac|free.swim/i);
assert.match(g.steps[1].how,/丰年虾|微虫|洄水|粉末/);assert.match(g.steps[1].howEn,/brine shrimp|infusoria|powder/i);
assert.match(g.steps[2].how,/虹吸|吸管|残饵/);assert.match(g.steps[2].howEn,/siphon|airline|uneaten/i);
assert.match(g.steps[2].how,/过滤|氨|亚硝酸盐/);assert.match(g.steps[2].howEn,/filter|ammonia|nitrite/i);
assert.match(g.avoid,/蛋黄|饲料/);assert.match(g.avoidEn,/egg yolk|feeding/i);
for(const key of ['title','condition','avoid'] as const)assert.equal(g[key],snap[key]);
for(let i=0;i<3;i++)for(const key of ['title','how','why'] as const)assert.equal(g.steps[i][key],snap.steps[i][key]);
const acts=getCareActionEvidence(t).filter(x=>x.kind==='immediate');
assert.equal(acts.length,3);for(const a of acts)assert.equal(a.reviewStatus,'draft');
for(const en of [false,true]){const follow=getCareFollowUpAction(t,en);assert.match(follow,en?/yolk|fry|ammonia|nitrite/i:/卵黄囊|鱼苗|氨|亚硝酸盐/);assert.doesNotMatch(follow,/2 hours|2小时|egg yolk slurry|蛋黄水必须/i)}
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_17:'));
assert.ok(docs.length>=4);for(const d of docs){assert.doesNotMatch(d.content,/小鱼刚出生第2天|On day 2 after birth|Boil a chicken egg|煮熟鸡蛋取出微量蛋黄|lethal water mold|投喂2小时后/i);assert.notEqual(d.metadata.reviewStatus,'reviewed');}
const expected=['ea021b5c67f79e34d8296145baa32b52ed47ad7c222188919e0dafb3ad03784f','a0fff2e507911372b32f396a5a5e84c20e464ba69e0a317cae73208941667475','36b4d9c32138a06971e8a77ea1dbd009e25cdcb6844a67e39ad0085d58ba9aa8'];
for(let i=0;i<3;i++)assert.equal(createHash('sha256').update(fs.readFileSync('public'+g.steps[i].imageUrl)).digest('hex'),expected[i]);
console.log('CARE17_FRY_FEEDING_SOURCE=PASS: species and feeding readiness; 1 legacy image retired, 2 retained; source/snapshot/RAG 3 draft actions');
