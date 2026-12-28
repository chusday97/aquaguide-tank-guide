/** First divergence: an already NEGATED proof sentence must stay intact.
 * Freeze real shrimp Qwen provider text from 2026-11-08 and ensure the
 * postprocessor never inserts the caveat inside "不能直接证明".
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {calibrateUncitedAquaV2Claims}
 from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
const trace='evals/aquarium-qa/AQUA_M0_FRESH_BEHAVIOR_CLAIMS_REAL_QWEN_20261108_134338775Z.trace.jsonl';
const provider=fs.readFileSync(trace,'utf8').split('\n').filter(Boolean).map(line=>JSON.parse(line))
 .find(x=>x.kind==='provider'&&x.call?.kind==='answer'&&x.call?.phase==='completed'
  &&x.call?.rawResponse.includes('黑壳虾白天躲藏'));
assert.ok(provider,'real model source is required');
const original=(provider.call.rawResponse as string).split('。')[0]+'。';
assert.match(original,/不能直接证明感染或水质有问题/);
const before=calibrateUncitedAquaV2Claims(original,[]).text;
assert.equal(before,original,'cannot insert calibration inside a negated proof');
for(const negated of [
 '这种现象不能直接证明感染。',
 '即使鱼躲藏，也无法据此证明水质正常。',
 '这点不足以证明没有疾病。',
 '不能仅凭队形表明它们一定健康。',
 '这些细节并不能直接说明鱼缸没有风险。',
]){
 const actual=calibrateUncitedAquaV2Claims(negated,[]).text;
 assert.equal(actual,negated,'negated inference text must be preserved: '+negated);
}
const affirmative=calibrateUncitedAquaV2Claims('鱼群游得整齐，证明水质安全。',[]).text;
assert.notEqual(affirmative,'鱼群游得整齐，证明水质安全。','actual affirmative proof still must be guarded');
console.log('AQUA_NEGATED_INFERENCE_SCOPE_REAL_QWEN_PASS',JSON.stringify({
 realProviderSentence:original,negativeExamples:6,affirmativeStillGuarded:true,
 scientificApproval:false,parentM0:'FAILED',
}));
