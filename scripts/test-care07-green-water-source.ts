import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,getCareFollowUpAction} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const g=latestCareGuides.find(z=>z.id==='care_07');
const t=careTopicsData.find(z=>z.id==='care_07');
assert.ok(g&&t);
const s=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((z:{id:string})=>z.id==='care_07');
assert.ok(s);
const txt=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(z=>[z.title,z.titleEn,z.how,z.howEn,z.why,z.whyEn])].join(' ');
assert.doesNotMatch(txt,/彻底遮光3天|连续72小时严禁任何光照|Completely blackout.*4 days|4 full days|without peeking|把打氧泵开到最大|暴密气泡|siphon out 30%|紫外光.*彻底清除绿水|killing suspended plankton instantly/i);
assert.match(g.condition,/氨|亚硝酸盐/);
assert.match(g.conditionEn,/ammonia|nitrite/i);
assert.match(g.steps[0].how,/呼吸.*过滤|过滤.*呼吸|供氧/);
assert.match(g.steps[0].howEn,/breathing|aeration/i);
assert.match(g.steps[1].how,/光照|日照/);
assert.match(g.steps[1].howEn,/light|sunlight/i);
assert.match(g.steps[2].how,/UV|紫外/);
assert.match(g.steps[2].howEn,/UV|ultraviolet/i);
assert.match(g.steps[2].how,/密闭|封闭/);
assert.match(g.steps[2].howEn,/enclosed|sealed/i);
assert.match(g.steps[2].how,/氨|亚硝酸盐/);
assert.match(g.steps[2].howEn,/ammonia|nitrite/i);
for(const k of ['title','condition','avoid']as const)assert.equal(g[k],s[k]);
for(let i=0;i<3;i++)for(const k of ['title','how','why']as const)assert.equal(g.steps[i][k],s.steps[i][k]);
const a=getCareActionEvidence(t).filter(x=>x.kind==='immediate');
assert.equal(a.length,3);for(const x of a)assert.equal(x.reviewStatus,'draft');
for(const en of[false,true]){const follow=getCareFollowUpAction(t,en);assert.match(follow,en?/ammonia|nitrite|light|algae|breathing/i:/氨|亚硝酸盐|光照|呼吸|绿水/);assert.doesNotMatch(follow,/24 hours|24小时|must blackout|强制换水30%/i)}
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_07:'));assert.ok(docs.length>=4);
for(const x of docs){assert.doesNotMatch(x.content,/连续72小时严禁任何光照|4 full days|siphon out 30%|暴密气泡|杀菌灯管进行水循环消毒/i);assert.notEqual(x.metadata.reviewStatus,'reviewed')}
const hashes=['4fc299765f01635b795f3078da2ee451eb80b330fb9ceb1b711f75915ad18a53','6fda6bed13a19fdc3137963fc046dd3557525d704b59275ced3b2564671dd690','c9a655826a41fafc75d00e5f8923aa1faf9efdf00d236a11f790c3b50f18f75e'];
for(let i=0;i<3;i++)assert.equal(createHash('sha256').update(fs.readFileSync('public'+g.steps[i].imageUrl)).digest('hex'),hashes[i],'original art must remain byte-identical');
console.log('CARE07_GREEN_WATER_SOURCE=PASS source/snapshot/RAG, 3 draft actions, no dated blackout/30%/unshielded-UV recipe, artwork pinned');
