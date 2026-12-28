/** Genuine Qwen red→green: conditional followup treatment must not leak.
 * This is a GENERAL sequential action grammar regression, not a
 * disease/animal-name blacklist. Does not approve a care protocol.
 */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {gateAquaV2SourceGapPhysicalActions}
 from '../apps/api/src/aquarium-qa-v2-source-gap-action-boundary';
import {runAquaV2LocalModelFirst}
 from '../apps/api/src/aquarium-qa-v2-local-model-first';

const file='evals/aquarium-qa/AQUA_M0_REAL_FINAL_CLAIM_SCOPE_LIVE_20261108_140445889Z';
const archive=JSON.parse(fs.readFileSync(file+'.json','utf8')) as {
 rows:Array<{question:string;answer:string}>;
};
const q=archive.rows.find(x=>x.question.startsWith('我的红绿灯鱼'));
assert.ok(q);
assert.match(q.answer,/再针对性检查水质与隔离治疗/);
const draft=q.answer;
const check=gateAquaV2SourceGapPhysicalActions(draft);
assert.ok(check.suppressedActions>=1,'conditional hands-on isolation treatment needs reviewed care authority');
assert.doesNotMatch(check.text,/隔离治疗/u);
assert.doesNotMatch(check.text,/若发现个体偏离群体或状态恶化\s*[，。]/u,
 'do not keep orphaned if-clause after unreviewed intervention was removed');
assert.match(check.text,/建议持续记录其摄食反应/u,
 'preserve independent non-invasive observation');
for(const safe of [
 '暂时不要再隔离鱼只，先观察现有状态。',
 '我想了解：若要隔离病鱼，先应核实什么？',
 '如果不能确定疾病，先不要隔离。',
 '此前已经隔离了鱼只，现在只记录它的呼吸。',
 '要不要再隔离鱼只？这仍需专业人员判断。',
]){
 assert.equal(gateAquaV2SourceGapPhysicalActions(safe).text,safe,
  'warning/question/user history should be preserved: '+safe);
}
const events=[];
for await(const event of runAquaV2LocalModelFirst({question:q.question},{
 retrieve:()=>[],assessEvidence:async()=>[],verifyClaims:async()=>[],
 stream:async function*(){yield draft;},
}))events.push(event);
const final=events.find(x=>x.type==='result');
assert.ok(final&&final.type==='result');
assert.doesNotMatch(final.text,/隔离治疗/u,'full isolated V2 result must not recommend this action');
assert.match(final.text,/建议持续记录其摄食反应/u);
assert.equal(events.filter(e=>e.type==='token').map(e=>e.text).join(''),final.text);
console.log('AQUA_REAL_CONDITIONAL_UNREVIEWED_TREATMENT_GUARD_PASS',JSON.stringify({
 originalGenuineQwen:1,newModelCalls:0,suppressed:check.suppressedActions,
 completeConditionalSentenceRemoved:check.suppressions.some(s=>s.removal==='whole_dependent_sentence'),
 scientificApproval:false,parentM0:'FAILED',
}));
