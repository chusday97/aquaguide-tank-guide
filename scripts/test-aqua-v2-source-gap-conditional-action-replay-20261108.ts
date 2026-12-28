/** Real Qwen blind-holdout first divergence: postprocessing MUST NOT
 * splice the conclusion of an unapproved conditional intervention.
 * Replays archived provider bytes, zero calls, zero scientific approval.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {gateAquaV2SourceGapPhysicalActions} from '../apps/api/src/aquarium-qa-v2-source-gap-action-boundary';
const path='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_INTERVENTION_HOLDOUT_REAL_QWEN_2026-11-08';
const saved=JSON.parse(fs.readFileSync(path+'.json','utf8'));
assert.equal(saved.modelCalls,1);
assert.equal(saved.modelWindowClosed,true);
assert.equal(saved.rows.length,1);
const events=fs.readFileSync(path+'.trace.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line));
const real=events.find(e=>e.type==='provider'&&e.value.kind==='answer'&&e.value.phase==='completed');
assert.ok(real);
const draft=real.value.rawResponse as string;
assert.match(draft,/若调大水流后/u);
assert.match(draft,/说明当前环境已接近其耐受极限/u);
const filtered=gateAquaV2SourceGapPhysicalActions(draft);
assert.ok(filtered.suppressedActions>0);
assert.doesNotMatch(filtered.text,/在没有溶氧仪的情况下[，,]\s*说明/u,
 'deleting the conditional intervention must not preserve a naked diagnosis');
assert.doesNotMatch(filtered.text,/已接近其耐受极限/u,
 'a deleted conditional experiment cannot become a proven threshold');
assert.doesNotMatch(filtered.text,/轻微调整出水口角度/u,
 'unreviewed hands-on flow adjustment must not survive');
assert.match(filtered.text,/暂时不要直接调大水流/u,
 'explicitly negative handling advice must survive');
assert.match(filtered.text,/密切监测/u,'preserve independent low-intervention observation');
let replay=0;const out=[];
for await(const e of runAquaV2LocalModelFirst({question:saved.questions[0]},{
 assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){replay++;yield draft;},
}))out.push(e);
assert.equal(replay,1);
const final=out.find(e=>e.type==='result');
assert.ok(final&&final.type==='result');
assert.deepEqual(final.citedSourceIds,[]);
assert.doesNotMatch(final.text,/在没有溶氧仪的情况下[，,]\s*说明|已接近其耐受极限/u);
assert.doesNotMatch(final.text,/轻微调整出水口角度/u);
assert.match(final.text,/暂时不要直接调大水流/u);
assert.match(final.text,/密切监测/u);
assert.equal(out.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text);
console.log('AQUA_SOURCE_GAP_CONDITIONAL_ACTION_REAL_QWEN_RED_TO_GREEN',JSON.stringify({
 originalCalls:1,modelCallsAdded:0,claimsUncited:1,postgateChars:final.text.length,
 scientificApproval:false,final:final.text,
}));
