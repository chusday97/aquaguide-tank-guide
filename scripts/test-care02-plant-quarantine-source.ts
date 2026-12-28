import assert from 'node:assert/strict';
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import {latestCareGuides} from '../src/data/latestCareGuideCatalog';
import {careTopicsData} from '../src/data/careTopicsData';
import {getCareFollowUpAction,getCareActionEvidence} from '../src/data/careEvidence';
import {buildCanonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const guide=latestCareGuides.find(g=>g.id==='care_02');
const topic=careTopicsData.find(t=>t.id==='care_02');
const snapshot=JSON.parse(fs.readFileSync('src/data/careGuidesMaster34.snapshot.json','utf8')).guides.find((g:{id:string})=>g.id==='care_02');
assert.ok(guide&&topic&&snapshot);
assert.match(guide.condition,/蜗牛|卵团/);
assert.match(guide.conditionEn,/snails|egg masses/i);
assert.match(guide.steps[0].how,/冲洗|检查/);
assert.match(guide.steps[1].how,/单独|隔离|反复检查/);
assert.match(guide.steps[1].howEn,/separate|quarantine/i);
assert.match(guide.steps[2].how,/复查|检查|冲洗/);
assert.match(guide.steps[2].howEn,/re-inspect|rinse/i);
assert.match(guide.avoid,/浅粉色/);
assert.match(guide.avoidEn,/potassium permanganate/i);
for(const key of ['title','condition','avoid'] as const)assert.equal(guide[key],snapshot[key]);
for(let i=0;i<3;i++)for(const key of ['title','how','why'] as const)assert.equal(guide.steps[i][key],snapshot.steps[i][key]);
const all=[guide.condition,guide.conditionEn,guide.avoid,guide.avoidEn,...guide.steps.flatMap(s=>[s.title,s.titleEn,s.how,s.howEn,s.why,s.whyEn])].join(' ');
assert.doesNotMatch(all,/泡浅粉色药水5分钟|清水漂洗3遍种入缸|浸泡5分钟|固定泡药|pink drug water for 5 minutes/i);
const expectedHash=['2daf9d118f19c1af1352a8bd32676ba21df62e19390a3ae14a19113637850243','f1dc700acbbbef36a90cfbb1070b2fbf05080a9055ade9906aa8ca6cfd19c285','0e8c5ebf0c83ff4f62d8855cd27c68c7bf1c6b76cb220e0ba1cd8af0f09fd56b'];
for(let i=0;i<3;i++)assert.equal(createHash('sha256').update(fs.readFileSync('public'+guide.steps[i].imageUrl)).digest('hex'),expectedHash[i],'never overwrite an original watercolor');
const actions=getCareActionEvidence(topic).filter(a=>a.kind==='immediate');
assert.equal(actions.length,3);for(const action of actions)assert.equal(action.reviewStatus,'draft');
for(const en of [false,true]){
 const follow=getCareFollowUpAction(topic,en);
 assert.match(follow,en?/snails|egg masses|hitchhikers/i:/蜗牛|卵团|夹带/);
 assert.match(follow,en?/re.inspec|quarantine|check/i:/复查|隔离|检查/);
 assert.doesNotMatch(follow,/3 days|3 天|new leaves|新叶.*藻量|5 minutes|5分钟/i,'generic planted tank foliage/algae follow-up is unrelated');
}
const docs=buildCanonicalAquariumRetrievalIndex().filter(d=>d.id.startsWith('care:care_02:'));
assert.ok(docs.length>=4);for(const d of docs){assert.doesNotMatch(d.content,/泡浅粉色药水5分钟|清水漂洗3遍种入缸|pink medication bath.*5 minutes/i);assert.notEqual(d.metadata.reviewStatus,'reviewed');}
assert.equal(createHash('sha256').update(fs.readFileSync('public'+guide.coverUrl)).digest('hex'),'6536e47fbf06af23dfebd0ab0e0a4bac93d23d2cb04a192b76f963c34c4bb8fb','old cover preserved unchanged');
const source=fs.readFileSync('src/pages/CareEncyclopedia.tsx','utf8');
assert.match(source,/if \(topic\.id === 'care_02'\) return '';/,'archived pink chemical-dip cover must be gated in shared care card/image');
assert.match(source,/topic\.id === 'care_02'/,'scoped illustration and warning check registered');
assert.match(source,/\!\(topic\.id === 'care_02' && boundedActiveGuideStep > 0\)/,'bad step images explicitly gated');
console.log('CARE02_PLANT_QUARANTINE_SOURCE=PASS: current safe canonical source intact, pest-specific follow-up, 3 original image hashes pinned, review statuses unchanged');
