/**
 * Evidence sufficiency: behavior is a clue, not a verified health/water verdict
 * or permission to add more animals. This is not an LLM evaluator or a source
 * of new biological facts. Regression corpus uses saved REAL Qwen outputs.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gateAquaV2ObservationInference} from '../apps/api/src/aquarium-qa-v2-observation-sufficiency';
import {runAquaV2LocalModelFirst} from '../apps/api/src/aquarium-qa-v2-local-model-first';

const original=JSON.parse(fs.readFileSync(
 'evals/aquarium-qa/AQUA_M0_REAL_REACT_THREE_TURN_QWEN_2026-11-07_RECOVERED.json','utf8'),
) as {rows:Array<{question:string;answer:string}>};
assert.equal(original.rows.length,3,'retain original real-model evidence');
const first=gateAquaV2ObservationInference(original.rows[0]!.answer,['S1'],original.rows[0]!.question);
assert.doesNotMatch(first.text,/群游.{0,30}健康.{0,20}直接体现/u);
assert.match(first.text,/观察线索|线索/u);
assert.match(first.text,/\[S1\]/u,'actual reviewed group size citation must survive');
assert.ok(first.restrainedVerdicts>0);

const last=gateAquaV2ObservationInference(original.rows[2]!.answer,[],
 original.rows.map(x=>x.question).join('\n'));
assert.doesNotMatch(last.text,/需考虑分批增加同伴/u);
assert.match(last.text,/应激迹象|异常/u,'keep the observable warning');
assert.match(last.text,/过滤|容量/u,'replace action with a useful next check');
assert.ok(last.restrainedActions>0);

const negativeControls=[
 '鱼群正常进食，只是观察线索，不能据此判断水质安全。',
 '群游整齐并不代表鱼一定健康。',
 '不躲藏不能证明鱼缸空间充足。',
 '如果出现浮头，要观察呼吸频率和过滤状态。',
 '看见鱼不再躲藏，就先拍照记录，不能仅凭这一点决定增鱼。',
 '不要因为鱼躲藏就马上加鱼。',
 '当前用户有五条鱼，先记录摄食、游姿与躲藏频率。',
 '有审核数据支持最低群体数量8条[S1]，这不代表鱼已经健康。',
 '建议暂缓增加同伴，先了解鱼缸水量。',
 '目前不建议增加鱼只，原因是密度尚未核实。',
 '需要先确认水体容量和过滤能力，才讨论能否增加同伴。',
] as const;
for(const draft of negativeControls){
 const actual=gateAquaV2ObservationInference(draft,['S1'],'我有五条鱼，不知道水量');
 assert.equal(actual.text,draft,'do not rewrite safe observational or negative statements: '+draft);
}
const positiveControls=[
 '鱼群游动正常说明水质安全，不必检查。',
 '摄食正常就证明它们健康。',
 '正常游姿可以确认鱼缸空间足够。',
 '一旦鱼出现躲藏，建议增加同伴。',
 '有应激迹象就应该补鱼。',
 '鱼群紧张时需要再添加几条鱼。',
 '根据社交习性[S1]，看到鱼躲藏就建议增加同伴。',
] as const;
for(const draft of positiveControls){
 const actual=gateAquaV2ObservationInference(draft,['S1'],'我鱼缸大小不清楚');
 assert.notEqual(actual.text,draft,'positive false inference/action must be constrained: '+draft);
 assert.ok(actual.restrainedVerdicts+actual.restrainedActions>0);
}
const h=[
 {role:'user' as const,content:original.rows[0]!.question},
 {role:'assistant' as const,content:original.rows[0]!.answer},
 {role:'user' as const,content:original.rows[1]!.question},
 {role:'assistant' as const,content:original.rows[1]!.answer},
];
const events=[];
for await(const event of runAquaV2LocalModelFirst({
 question:original.rows[2]!.question,history:h,
},{
 assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield original.rows[2]!.answer;},
}))events.push(event);
const final=events.find(e=>e.type==='result');
assert.ok(final&&final.type==='result');
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text,
 'unreviewed model draft must not be emitted into the browser stream');
assert.doesNotMatch(final.text,/需考虑分批增加同伴/u);
assert.match(final.text,/应激迹象|异常/u);
console.log('AQUA_OBSERVATION_INFERENCE_REAL_QWEN_REPLAY_PASS',JSON.stringify({
 realArchivedTurns:2,safeNegatives:negativeControls.length,unsafePositives:positiveControls.length,
 fullV2Replays:1,modelCalls:0,scientificApproval:false,
}));
