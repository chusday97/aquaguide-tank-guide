import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareActionEvidence,getCareFollowUpAction} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const g=latestCareGuides.find(x=>x.id==='care_16');
const t=careTopicsData.find(x=>x.id==='care_16');
assert.ok(g&&t);
const s=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((x:{id:string})=>x.id==='care_16');
assert.ok(s);
const all=[g.condition,g.conditionEn,g.avoid,g.avoidEn,...g.steps.flatMap(x=>[x.title,x.titleEn,x.how,x.howEn,x.why,x.whyEn])].join(' ');
assert.doesNotMatch(all,/把大肚子母鱼捞进隔离盒|母鱼轻柔放入上层|Transfer pregnant female into a floating|Mount a dual-chamber acrylic breeding box|盒内放点水草保持安静|Drop a small clump of Java moss.*inside the box|生完把母鱼捞走留小鱼|After the female's abdomen flattens|极度饥饿会伺机捕食/i);
assert.match(g.condition,/不能仅凭|不能只凭|不一定/);
assert.match(g.conditionEn,/cannot|not necessarily/i);
assert.match(g.steps[0].how,/呼吸|追咬|水质/);
assert.match(g.steps[0].howEn,/breathing|chasing|water/i);
assert.match(g.steps[1].how,/水草|躲藏/);
assert.match(g.steps[1].howEn,/plants|hiding|cover/i);
assert.match(g.steps[2].how,/鱼苗|幼鱼/);
assert.match(g.steps[2].howEn,/fry/i);
assert.match(g.steps[2].how,/过滤|水质|供氧/);
assert.match(g.steps[2].howEn,/filter|aerat|water/i);
assert.match(g.avoid,/繁殖盒|产箱|隔离盒/);
assert.match(g.avoidEn,/breeder box|breeding box|trap/i);
for(const k of ['title','condition','avoid']as const)assert.equal(g[k],s[k]);
for(let i=0;i<3;i++)for(const k of['title','how','why']as const)assert.equal(g.steps[i][k],s.steps[i][k]);
const actions=getCareActionEvidence(t).filter(x=>x.kind==='immediate');assert.equal(actions.length,3);
for(const a of actions)assert.equal(a.reviewStatus,'draft');
for(const en of [false,true]){
 const next=getCareFollowUpAction(t,en);
 assert.match(next,en?/fry|cover|mother|chasing/i:/鱼苗|幼鱼|水草|追咬/);
 assert.doesNotMatch(next,/must net|必须捞|always transfer|母鱼立即移入繁殖盒/i);
}
const docs=buildCanonicalAquariumRetrievalIndex().filter(x=>x.id.startsWith('care:care_16:'));
assert.ok(docs.length>=4);
for(const d of docs){assert.doesNotMatch(d.content,/把大肚子母鱼捞进隔离盒|Mount a dual-chamber acrylic breeding box|Drop a small clump of Java moss.*inside the box|生完把母鱼捞走留小鱼/i);assert.notEqual(d.metadata.reviewStatus,'reviewed');}
const hashes=['5f32ae029dc7c451f1c2cf81d1050597769b761b5afedabb50dc76536e00a0ac','6ec36ddb27ff6cca1793775bdc2868d009b621d2da47d1acad923d59d0066709','039956d8959cad69806e471a98e5639c8a528e9b0e3e622372467d731a492772'];
for(let i=0;i<3;i++)assert.equal(createHash('sha256').update(fs.readFileSync('public'+g.steps[i].imageUrl)).digest('hex'),hashes[i],'historical original JPG unchanged');
console.log('CARE16_LIVEBEARER_SOURCE=PASS source/snapshot/RAG/3 draft actions, 3 original image hashes');
