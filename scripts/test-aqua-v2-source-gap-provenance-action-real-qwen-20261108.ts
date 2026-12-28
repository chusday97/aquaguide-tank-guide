/**
 * Source-gap claim/action quality: frozen genuine local Qwen drafts.
 * Product acceptance is deliberately separate from these deterministic gates.
 * No model calls, external network, DB, Git or production.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';
import {reviewAquaV2AtomicClaims} from '../apps/api/src/aquarium-qa-v2-atomic-claim-support';
import {gateAquaV2SourceGapPhysicalActions} from '../apps/api/src/aquarium-qa-v2-source-gap-action-boundary';

const base='evals/aquarium-qa/AQUA_M0_SOURCE_GAP_PRIORITY_FRESH_REAL_QWEN_2026-11-08';
const previous=JSON.parse(fs.readFileSync(base+'.json','utf8'));
assert.equal(previous.modelCalls,4);
assert.equal(previous.modelWindowClosed,true);
const trace=fs.readFileSync(base+'.trace.jsonl','utf8').trim().split('\n').map(line=>JSON.parse(line));
const real=trace.filter(x=>x.type==='provider'&&x.value.kind==='answer'&&x.value.phase==='completed');
assert.equal(real.length,2);
assert.match(real[0].value.rawResponse,/常见于高温/u);
assert.match(real[0].value.rawResponse,/轻搅水面/u);
assert.match(real[1].value.rawResponse,/常属于正常的休息/u);

const results=[];
for(let i=0;i<2;i++){
 const events=[];
 for await (const e of runAquaV2LocalModelFirst({question:previous.questions[i]},{
  assessEvidence:async()=>[],verifyClaims:async()=>[],
  stream:async function*(){yield real[i].value.rawResponse;},
 }))events.push(e);
 const result=events.find(e=>e.type==='result');
 assert.ok(result&&result.type==='result');
 assert.deepEqual(result.citedSourceIds,[]);
 assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),result.text);
 assert.ok(result.text.length>=75);
 results.push(result.text);
}
const [risk,benign]=results;
assert.match(risk,/先做低风险观察与检查|过滤泵|增氧设备/u);
assert.doesNotMatch(risk,/轻搅水面|应增加水面扰动|调高过滤|调节水温/u,
 'no-source hands-on intervention must not become recommended action');
assert.doesNotMatch(risk,/常见于高温|该行为是否常见/u,
 'unsupported general frequency must not be replaced with dangling boilerplate');
assert.doesNotMatch(risk,/极可能/u);
assert.match(benign,/不需要立即隔离/u);
assert.match(benign,/建议先观察/u);
assert.doesNotMatch(benign,/常属于正常|并非疾病或攻击前兆/u,
 'occasional hiding alone must not be promoted to proof against disease');

const safe=[
 '先确认原有过滤出水是否正常，记录游姿。',
 '不要增加水面扰动，也不要改变水温。',
 '用户问能不能轻搅水面，需要先明确依据。',
 '你提到刚才搅了一下水，先观察鱼的状态。',
 '是否要改变过滤出水方向，目前缺少直接资料。',
];
for(const s of safe)assert.equal(gateAquaV2SourceGapPhysicalActions(s).text,s,
 'observations, negations and user mentions must survive: '+s);
const blocked=[
 '建议立刻轻搅水面，观察变化。',
 '可以先调高鱼缸水温，看看是否恢复。',
 '现在最好增加水面扰动（如用手搅水），而非换水。',
 '先停止过滤泵，再看看浮头是否减少。',
];
for(const x of blocked){
 const guarded=gateAquaV2SourceGapPhysicalActions('先观察现有过滤出水。'+x);
 assert.ok(guarded.suppressedActions>0,x);
 assert.doesNotMatch(guarded.text,/轻搅水面|调高鱼缸水温|增加水面扰动|停止过滤泵/u);
 assert.match(guarded.text,/先观察现有过滤出水/u);
}
const originalSource='若气温高，某行为常见于高温环境 [S1]。';
assert.equal(reviewAquaV2AtomicClaims(originalSource,['S1'],[{id:'S1',text:'若气温高，某行为常见于高温环境'}]).text,originalSource,
 'admitted reviewed direct source must never be rewritten by uncited-frequency editor');
console.log('AQUA_SOURCE_GAP_PROVENANCE_ACTION_REAL_QWEN_RED_TO_GREEN',JSON.stringify({
 realArchivedDrafts:real.length,unsafeInterventionControls:blocked.length,safeControls:safe.length,
 modelCallsAdded:0,postgateCharacters:results.map(x=>x.length),scientificApproval:false
}));
