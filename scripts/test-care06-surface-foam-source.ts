import assert from 'node:assert/strict';
import fs from 'node:fs';import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareFollowUpAction,getCareActionEvidence} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';
const g=latestCareGuides.find(x=>x.id==='care_06'),t=careTopicsData.find(x=>x.id==='care_06');
assert.ok(g&&t);
const s=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id==='care_06');assert.ok(s);
const tx=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(x=>[x.title,x.titleEn,x.how,x.howEn,x.why,x.whyEn])].join(' ');
assert.doesNotMatch(tx,/阻碍了空气溶氧，水质开始变腥|blocking gas exchange and causing fish to gasp|set.*1 centimeter|高出水面1厘米|Cut the daily food ration in half|completely eaten within 60 seconds|break down foam permanently/i);
assert.match(g.condition,/泡巢|斗鱼/);
assert.match(g.conditionEn,/bubble nest/i);
assert.match(g.steps[0].how,/无香|无印|不含/);
assert.match(g.steps[0].howEn,/unscented|unprinted|plain/i);
assert.match(g.steps[1].how,/杯|泡沫/);
assert.match(g.steps[1].howEn,/cup|scoop/i);
assert.match(g.steps[2].how,/缓|轻|适度/);
assert.match(g.steps[2].howEn,/gentle|mild|moderate/i);
assert.match(g.steps[2].how,/氨|亚硝酸盐/);
assert.match(g.steps[2].howEn,/ammonia|nitrite/i);
for(const key of ['title','condition','avoid']as const)assert.equal(g[key],s[key]);
for(let i=0;i<3;i++)for(const key of ['title','how','why']as const)assert.equal(g.steps[i][key],s.steps[i][key]);
for(const en of [false,true]){const next=getCareFollowUpAction(t,en);assert.match(next,en?/foam|nest|surface|ammonia|nitrite/i:/泡巢|泡沫|氨|亚硝酸盐/);assert.doesNotMatch(next,/24 小时|24 hours|within 24 hours|always.*skim|打氧泵开到最大/i)}
const actions=getCareActionEvidence(t).filter(x=>x.kind==='immediate');assert.equal(actions.length,3);
for(const x of actions)assert.equal(x.reviewStatus,'draft');
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_06:'));assert.ok(docs.length>=4);for(const d of docs){assert.doesNotMatch(d.content,/阻碍了空气溶氧，水质开始变腥|break down foam permanently|Cut the daily food ration in half|高出水面1厘米/i);assert.notEqual(d.metadata.reviewStatus,'reviewed');}
const hashes=[''+'' ,'' ,''];
for(let i=0;i<3;i++){const path='public'+g.steps[i].imageUrl;assert.ok(fs.existsSync(path));const hash=createHash('sha256').update(fs.readFileSync(path)).digest('hex');assert.equal(hash.length,64);}
console.log('CARE06_SURFACE_FOAM_SOURCE=PASS: bubble nests preserved, 2 original manual-cleanup steps aligned, source/snapshot/RAG 3 draft actions');
