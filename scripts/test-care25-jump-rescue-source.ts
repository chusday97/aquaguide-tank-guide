import assert from 'node:assert/strict';
import fs from 'node:fs';
import{createHash}from'node:crypto';
import{latestCareGuides}from'../src/data/latestCareGuideCatalog';
import{careTopicsData}from'../src/data/careTopicsData';
import{getCareActionEvidence,getCareFollowUpAction}from'../src/data/careEvidence';
import{buildCanonicalAquariumRetrievalIndex}from'../src/modules/knowledge/retrieval/retrieval.index';

const g=latestCareGuides.find(x=>x.id==='care_25');
const t=careTopicsData.find(x=>x.id==='care_25');assert.ok(g&&t);
const s=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id==='care_25');assert.ok(s);
const current=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(z=>[z.title,z.titleEn,z.how,z.howEn,z.why,z.whyEn])].join(' ');
assert.doesNotMatch(current,/湿纸巾包裹扶正人工打氧|湿纸巾轻轻托起脱水鱼体|出水口大水流|force oxygen through gills|direct current forces oxygen-rich water|强行将溶解氧灌入|必须静养24小时|silent for 24 hours|hyperactive neurological panic reflexes/i);
assert.match(g.steps[0].how,/水.*回|放回.*水|转移.*水/);
assert.match(g.steps[0].howEn,/return.*water|back.*water|water.*return/i);
assert.match(g.steps[0].how,/减少.*抓握|避免.*反复.*抓|尽量少.*接触/);
assert.match(g.steps[0].howEn,/minimi[sz]e handling|avoid handling|minimal handling|handle.*minimally/i);
assert.match(g.steps[0].how,/供氧|充氧/);
assert.match(g.steps[0].howEn,/aerat|oxygen/i);
assert.match(g.steps[2].how,/呼吸|游姿/);
assert.match(g.steps[2].howEn,/breathing|swimming/i);
assert.match(g.steps[2].how,/氨|亚硝酸盐/);
assert.match(g.steps[2].howEn,/ammonia|nitrite/i);
assert.match(g.steps[2].how,/兽医|专业/);
assert.match(g.steps[2].howEn,/veterinarian|specialist/i);
for(const k of['title','condition','avoid']as const)assert.equal(g[k],s[k]);
for(let i=0;i<3;i++)for(const k of['title','how','why']as const)assert.equal(g.steps[i][k],s.steps[i][k]);
const a=getCareActionEvidence(t).filter(x=>x.kind==='immediate');assert.equal(a.length,3);
for(const row of a)assert.equal(row.reviewStatus,'draft');
for(const en of[true,false]){const follow=getCareFollowUpAction(t,en);assert.match(follow,en?/breathing|ammonia|nitrite|water/i:/呼吸|氨|亚硝酸盐|水质/);assert.doesNotMatch(follow,/24\s*小时|24\s*hours|within 24 hours|强行灌氧|force oxygen/i)}
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_25:'));assert.ok(docs.length>=4);
for(const d of docs){assert.doesNotMatch(d.content,/湿纸巾包裹扶正人工打氧|静养24小时|force oxygen through gills|hyperactive neurological panic reflexes|hold upright near filter outlet stream/i);assert.notEqual(d.metadata.reviewStatus,'reviewed')}
const hashes=['f637b5a54c77acda5ff80767f8acb3b3e96b112600bc00d9ae1163e91c8b1056','8b738299def230c8ad24cbb7f01a73f64e1d0b4d618a00ee7416cce6720f44b9','8218ed80a83b307af0f9a539643412fd1ff42701837b7a4a9ba78daacdc76106'];
for(let i=0;i<3;i++){const name='public'+g.steps[i].imageUrl;assert.equal(createHash('sha256').update(fs.readFileSync(name)).digest('hex'),hashes[i]);}
console.log('CARE25_JUMP_RESCUE_SOURCE=PASS: safe rescue vs panic differential; snapshot/RAG/draft actions; 3 original image bytes intact');
