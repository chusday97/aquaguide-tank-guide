/** Replay two NEW real local Qwen answers, no provider calls.
 * Verify cited group numbers cannot be contradicted by a fallback,
 * adding fish cannot be recommended as an experimental diagnostic,
 * and a monitoring window cannot become an irrelevant time disclaimer. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gateAquaV2StockingQuantityClaims} from '../apps/api/src/aquarium-qa-v2-stocking-quantity-gate';
import {gateAquaV2ObservationInference} from '../apps/api/src/aquarium-qa-v2-observation-sufficiency';
import {calibrateUncitedAquaV2Claims} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
const p='evals/aquarium-qa/AQUA_M0_OBSERVATION_FRESH_QWEN_REACT_2026-11-07';
const report=JSON.parse(fs.readFileSync(p+'.json','utf8')) as {
 modelCalls:number;rows:Array<{question:string;answer:string}>};
assert.equal(report.modelCalls,5);
const lines=fs.readFileSync(p+'.trace.jsonl','utf8').trim().split('\n')
 .map(t=>JSON.parse(t) as {type:string;value:{kind?:string;phase?:string;rawResponse?:string}});
const answers=lines.filter(x=>x.type==='actual-provider'&&x.value.kind==='answer'
 &&x.value.phase==='completed').map(x=>x.value.rawResponse??'');
assert.equal(answers.length,2);
assert.match(answers[0]!,/未来\s*24[–-]48\s*小时内/u);
assert.match(answers[1]!,/区分的关键在于.*加入后/u);
const a=calibrateUncitedAquaV2Claims(answers[0]!,[],undefined,report.rows[0]!.question).text;
assert.doesNotMatch(a,/具体时间目前无法仅凭现有信息可靠预测/u,
 'monitoring a symptom is not predicting when recovery will happen');
assert.match(a,/留意.{0,25}(?:是否|有无).{0,22}(?:行为变化|新症状)/u);
assert.doesNotMatch(a,/24[–-]48\s*小时/u,'uncited interval should be omitted');
const b=gateAquaV2StockingQuantityClaims(answers[1]!,['S5'],report.rows[1]!.question);
assert.doesNotMatch(b.text,/群游数量的具体阈值需要本轮可核验/u,
 'current cited group-size fact must not be contradicted');
assert.match(b.text,/8[–-]10\s*条.{0,60}\[S5\]/u);
assert.match(b.text,/鱼缸实际水量/u,'existing group-size citation does not authorize buying fish');
const c=gateAquaV2ObservationInference(b.text,['S5'],report.rows[1]!.question);
assert.doesNotMatch(c.text,/区分的关键在于.{0,35}加入后/u,
 'introducing live fish cannot be used as a diagnostic probe');
assert.match(c.text,/先核查|先检查/u);
assert.match(c.text,/\[S5\]/u);
const aftercare='引入新鱼后需要观察它们是否被攻击，如果不适应应及时隔离。';
assert.equal(gateAquaV2ObservationInference(aftercare,[],report.rows[1]!.question).text,aftercare);
const actualForecast='如果鱼生病，它通常会在 24–48 小时内恢复。';
assert.match(calibrateUncitedAquaV2Claims(actualForecast,[]).text,/具体时间目前无法/u,
 'unsupported recovery time predictions must remain blocked');
console.log('AQUA_FRESH_HOLDOUT_SOURCE_AND_DIAGNOSTIC_REPLAY_PASS',JSON.stringify({
 archivedModelAnswers:2,originalCalls:5,replayCalls:0,
 reconciledCitations:true,experimentalStockingBlocked:true,
 observationWindowPreserved:true,scientificApproval:false,
}));
