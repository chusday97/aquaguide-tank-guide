import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence, getCareFollowUpAction} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const g=latestCareGuides.find(x=>x.id==='care_08');
const t=careTopicsData.find(x=>x.id==='care_08');
assert.ok(g&&t);
const snap=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id==='care_08');
assert.ok(snap);
const all=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(z=>[z.title,z.titleEn,z.how,z.howEn,z.why,z.whyEn])].join(' ');
assert.doesNotMatch(all,/放入3[-–]5只黑壳虾|引入黑壳虾|鲍鱼螺或黑线飞狐|Add 2 to 3 Nerite|pair of Otocinclus|Introduce a cleanup crew|放入3-5只|set.*5 to 6 hours per day|5-6小时|每天5-6小时/i);
assert.match(g.steps[0].how,/玻璃|亚克力/);
assert.match(g.steps[0].howEn,/glass|acrylic/i);
assert.match(g.steps[1].how,/叶|剪/);
assert.match(g.steps[1].howEn,/leaf|leaves|trim/i);
assert.match(g.steps[2].how,/光照|残饵|硝酸盐/);
assert.match(g.steps[2].howEn,/light|feeding|nitrate/i);
assert.match(g.avoid,/混养/,'cannot recommend animal acquisition without Compatibility');
assert.match(g.avoidEn,/compatibility/i);
for(const k of ['title','condition','avoid'] as const) assert.equal(g[k],snap[k]);
for(let i=0;i<3;i++)for(const k of ['title','how','why']as const)assert.equal(g.steps[i][k],snap.steps[i][k]);
const actions=getCareActionEvidence(t).filter(x=>x.kind==='immediate');
assert.equal(actions.length,3);
for(const x of actions)assert.equal(x.reviewStatus,'draft');
for(const en of [true,false]){
 const next=getCareFollowUpAction(t,en);
 assert.match(next,en?/light|nitrate|feeding|phosphate/i:/光照|硝酸盐|投喂|磷酸盐/);
 assert.doesNotMatch(next,/add fish|add shrimp|添加清洁鱼|隔离异常个体|24 小时|24 hours/i);
}
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_08:'));
assert.ok(docs.length>=4);
for(const x of docs){assert.doesNotMatch(x.content,/3[-–]5只黑壳虾|2 to 3 Nerite|pair of Otocinclus|放入3-5只|Introduce a cleanup crew|5-6小时/i);assert.notEqual(x.metadata.reviewStatus,'reviewed');}
const sha=['de8f8af7251ab8d6ce6df7fa18297af5863bce47673e0678f1bd0426b8f847ee','97292fc2864e24b76e20f2fd47e5da6aee21eb015c0806ee3c91cbfb3c6a7fa6','dc7f97e0a955c742f6839f975f8afaa335afb72aa94d1aed2c284fc888a9248a'];
for(let i=0;i<3;i++){const path='public'+g.steps[i].imageUrl;assert.equal(createHash('sha256').update(fs.readFileSync(path)).digest('hex'),sha[i]);}
console.log('CARE08_ALGAE_SOURCE=PASS: no automatic stocking, no universal photoperiod, snapshot/RAG 3 draft actions, 3 art hashes pinned');
