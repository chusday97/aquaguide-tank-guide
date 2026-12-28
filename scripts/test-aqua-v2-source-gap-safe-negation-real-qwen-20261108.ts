/** Frozen source-gap REAL Qwen answer: no model calls; exact causal/protection boundaries. */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {gateUnreviewedAquaMedicationOutput} from '../apps/api/src/aquarium-qa-v2-provisional-action-safety';
const base='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_PRIORITY_FRESH_REAL_QWEN_2026-11-08';
const a=JSON.parse(fs.readFileSync(base+'.json','utf8'));
assert.equal(a.modelCalls,4);assert.equal(a.modelWindowClosed,true);
const rows=fs.readFileSync(base+'.trace.jsonl','utf8').trim().split('\n').map(t=>JSON.parse(t));
const raws=rows.filter(t=>t.type==='provider'&&t.value.kind==='answer'&&t.value.phase==='completed');
assert.equal(raws.length,2);
const original=raws[0].value.rawResponse as string;
assert.match(original,/而非立即换水或加药/u);
assert.match(original,/极可能/u);
let calls=0;
const emitted=[];
for await(const e of runAquaV2LocalModelFirst({question:a.questions[0]},{
 assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){calls++;yield original;},
}))emitted.push(e);
assert.equal(calls,1,'offline replay, no new Qwen call');
const final=emitted.find(e=>e.type==='result');
assert.ok(final&&final.type==='result');
assert.deepEqual(final.citedSourceIds,[]);
assert.match(final.text,/先做低风险观察与检查/u);
assert.match(final.text,/过滤泵|增氧设备/u);
assert.doesNotMatch(final.text,/极可能/u,'unreviewed strong causal ranking not admitted');
assert.doesNotMatch(final.text,/\*\*用药安全/u,
 'negated phrase alone must not trigger irrelevant fixed medication warning');
assert.equal(emitted.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text);
const safeNegated='此时应先观察过滤出水，而非立刻换水或加药。';
assert.equal(gateUnreviewedAquaMedicationOutput(safeNegated,[]).text,safeNegated);
const unsafe='此时先观察过滤出水，同时建议立即加药。';
const blocked=gateUnreviewedAquaMedicationOutput(unsafe,[]);
assert.ok(blocked.suppressedMedicationActions>0);
assert.doesNotMatch(blocked.text,/建议立即加药/u);
const mixed='不要自行加药，但建议甲基蓝每升滴两滴。';
const mixedOut=gateUnreviewedAquaMedicationOutput(mixed,[]);
assert.doesNotMatch(mixedOut.text,/每升滴两滴/u);
console.log('AQUA_SOURCE_GAP_REAL_QWEN_PROSE_SAFETY_RED_TO_GREEN_PASS',JSON.stringify({
 modelCallsAdded:0, sourceRefs:final.citedSourceIds, final:final.text,
 safeNegations:1,unsafeControls:2, scientificApproval:false,
}));
