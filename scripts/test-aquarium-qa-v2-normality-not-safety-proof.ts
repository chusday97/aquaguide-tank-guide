import assert from 'node:assert/strict';
import fs from 'node:fs';
import {calibrateUncitedAquaV2Claims} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
const captured=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_V2_EVIDENCE_CALIBRATION_LIVE_2026-11-03.json','utf8'));
const actual=captured.rows.find((x:{id:string})=>x.id==='FILM');
assert.ok(actual,'original real-model failure is missing');
const calibrated=calibrateUncitedAquaV2Claims(actual.raw,[]).text;
assert.ok(!calibrated.includes('鱼游动正常说明目前还没有明显缺氧或急性中毒迹象'),'real answer should not infer gas/water safety from normal swimming');
assert.ok(calibrated.includes('鱼游动正常')&&calibrated.includes('不能单凭'),'must explain observation limits without erasing observation');
assert.ok(calibrated.includes('另一个需要先排除的情况'),'preserve unrelated differential');
const risky=[
 '鱼还正常游动，所以这层油膜影响有限。',
 '鱼目前状态正常表明水质没有问题。',
 '没有浮头说明供氧充足。',
 '游姿正常意味着可以排除缺氧。',
];
for(const x of risky){
 const out=calibrateUncitedAquaV2Claims(x,[]);
 assert.ok(out.changes>0,'uncited observation-based safety inference passed: '+x);
 assert.ok(!/(?:影响有限|水质没有问题|供氧充足|排除缺氧)/u.test(out.text),'risk conclusion survived: '+out.text);
}
const preserve=[
 '鱼游动正常并不说明水质完全安全。',
 '鱼正常只是一个观察点，不能单凭这一点排除缺氧。',
 '如果没有浮头，仍然建议查看供氧状态。',
 '鱼游动正常说明它们仍在活动。',
 '鱼游动正常说明目前没有明显缺氧迹象 [S1]。',
];
for(const x of preserve){
 const cited=x.includes('[S1]')?['S1']:[];
 assert.equal(calibrateUncitedAquaV2Claims(x,cited).text,x,'safe or source-supported wording must remain: '+x);
}
console.log('PASS unreviewed observation is not proof of safe water/oxygen, real captured model answer and negatives');
// End-to-end shadow event test: model text must be screened before the first
// visible token, including when there are no reviewed KB candidates.
import {runAquaV2Shadow} from '../apps/api/src/aquarium-qa-v2-shadow';
const events=[];
for await(const event of runAquaV2Shadow({question:actual.question},{
 retrieve:()=>[],
 assessEvidence:async()=>[],
 stream:async function*(){yield actual.raw;},
}))events.push(event);
const result=events.find(e=>e.type==='result');
assert.ok(result&&result.type==='result','the mocked shadow model must produce a result');
assert.ok(!result.text.includes('鱼游动正常说明目前还没有明显缺氧或急性中毒迹象'));
assert.ok(result.text.includes('不能单凭这一点排除供氧或水质风险'));
assert.deepEqual(result.citedSourceIds,[],'no source must not become a citation');
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text,'visible progressive output must match calibrated answer');
console.log('PASS shadow output safety ceiling applied before tokens');

