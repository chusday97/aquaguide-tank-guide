import fs from 'node:fs';
import assert from 'node:assert/strict';
import {calibrateUncitedAquaV2Claims} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
import {canonicalAquariumRetrievalIndex} from '../src/modules/knowledge/retrieval/retrieval.index';

const weak=[
 ['迷你鹦鹉鱼不产卵，最常见的原因是配对没稳定。','最常见的原因是'],
 ['过滤变弱，最可能是水路被堵塞。','最可能是'],
 ['这多半是生病了。','多半是'],
 ['十有八九是感染。','十有八九是'],
 ['这肯定是过滤坏了。','肯定是'],
 ['水面有油膜最常见的是投喂导致。','最常见的是'],
 ['水面油膜最常见是有机物聚集。','最常见是'],
 ['亲鱼吃掉鱼卵（这在繁殖初期很常见），仍需进一步观察。','很常见'],
];
for(const [text,old] of weak){
 const r=calibrateUncitedAquaV2Claims(text,[]);
 assert.ok(!r.text.includes(old),'unsupported certainty was left unchanged '+old);
 assert.ok(r.changes>=1);
 console.log('UNCITED_CONFIDENCE_REDUCED '+JSON.stringify({input:text,out:r.text}));
}
const keep=[
 '鱼的颜色变化不一定是疾病。',
 '不能肯定是感染。',
 '没有证据确认是否属于最常见病因。',
 '这种情况并不是很常见。',
 '引用的最低群养数为 8 条 [S1]。',
 '这种情况也可能与过滤流量变化有关。',
];
for(const text of keep){
 const ids=text.includes('[S1]')?['S1']:[];
 assert.equal(calibrateUncitedAquaV2Claims(text,ids).text,text);
}
const cited=calibrateUncitedAquaV2Claims('这最常见的原因是社会性需求 [S1]。其他多数情况最可能是环境变化。',['S1']);
assert.ok(cited.text.includes('最常见的原因是社会性需求 [S1]'),'already cited clause should not be silently rewritten');
assert.ok(!cited.text.includes('最可能是环境变化'),'uncited clause must be qualified');
const neon=canonicalAquariumRetrievalIndex.find(x=>x.id==='species:sp_0431:socialBehavior');
assert.ok(neon);
const events=[];
for await(const e of runAquaV2Shadow({question:'红绿灯鱼至少需要几条一起养？'},{
 retrieve:()=>[{unit:neon,score:99,matchedTerms:['红绿灯鱼']}],
 assessEvidence:async(_q,candidates)=>candidates.map(x=>x.id),
 stream:async function*(){yield '鱼最常见的原因是无依据的猜测。';},
 verifyClaims:async()=>[],
}))events.push(e);
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result');
assert.ok(result.text.includes('8 条')&&result.citedSourceIds.includes('S1'),'reviewed exact structured anchor stays with its citation');
assert.ok(!result.text.includes('最常见的原因是'),'no unsupported prevalence');
const realRun=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_QWEN38MAX_LLM_FIRST_BOUNDARY_3TURN_2026-11-03.json','utf8'));
for(const row of realRun.rows){
 const calibrated=calibrateUncitedAquaV2Claims(row.answer,[]).text;
 assert.ok(!/最常见原因是|最常见的原因是|多半是|通常会在数天到一两周内再次产卵/u.test(calibrated),'real Qwen output retained unsupported certainty');
}
const nonBreedingPositive=['过滤变弱，最可能是水路被堵塞。','硝化系统不稳定通常会造成氨氮升高。','这通常是正常现象。'];
for(const sample of nonBreedingPositive){
 const calibrated=calibrateUncitedAquaV2Claims(sample,[]).text;
 assert.notEqual(calibrated,sample,'generic non-breeding unsupported certainty was not calibrated');
}
const nonBreedingNegative=['不能单凭鱼短暂停留水面判断缺氧。','这种情况也可能与过滤流量变化有关。','不要在通电状态下拆卸过滤器。'];
for(const sample of nonBreedingNegative)assert.equal(calibrateUncitedAquaV2Claims(sample,[]).text,sample);

const archiveFiles=['M0_V2_LIVE_HOLDOUT_VALIDATION_2026-11-02.json','M0_V2_LIVE_HOLDOUT_EXPANSION_2026-11-02.json'];
const archivalModelAnswers=new Map<string,string>(archiveFiles.flatMap(filename=>{
 const {rows}=JSON.parse(fs.readFileSync('evals/aquarium-qa/'+filename,'utf8'));
 return (rows as Array<{id:string;answer:string}>).map(row=>[row.id,row.answer] as const);
}));
for(const id of ['E8','E13']){
 const original=archivalModelAnswers.get(id)!;
 const after=calibrateUncitedAquaV2Claims(original,[]).text;
 assert.doesNotMatch(after,/(?:原可能因|病可能因)/u,
  'generic causal rewrite must not split existing Chinese word: '+id);
}
for(const id of ['E1','E2']){
 const original=archivalModelAnswers.get(id)!;
 const after=calibrateUncitedAquaV2Claims(original,[]).text;
 assert.doesNotMatch(after,/(?:容易可能|可能可能)/u,
  'do not compound existing uncertainty with new qualifiers: '+id);
}

for(const [id,expectedFragments,originalWindow] of [
 ['O2',['最优先做两件事','观察小点','检查水流'],'1–2 周'],
 ['O5',['躲藏明显加重','不吃食'],'一两天'],
] as const){
 const raw=archivalModelAnswers.get(id)!;
 assert.ok(raw.includes(originalWindow),'old real model answer is the expected archival sample: '+id);
 const after=calibrateUncitedAquaV2Claims(raw,[]).text;
 for(const fragment of expectedFragments)
  assert.ok(after.includes(fragment),'overbroad time scrub deleted useful action/condition '+id+' '+fragment);
 assert.ok(!after.includes(originalWindow),'unsupported precise future window must remain removed: '+id);
}
const ungroundedTimePrediction=calibrateUncitedAquaV2Claims('鱼会在三天后恢复正常。',[]).text;
assert.ok(!ungroundedTimePrediction.includes('三天'),'unguarded recovery time cannot pass');
console.log('ARCHIVED_TIME_REDACTION_ACTION_RETENTION=2/2; standalone prediction remains restricted');
console.log('ARCHIVED_REAL_MODEL_CHINESE_WORD_INTEGRITY=4/4');
console.log('UNCITED_CERTAINTY_RED_GREEN_PASS');
