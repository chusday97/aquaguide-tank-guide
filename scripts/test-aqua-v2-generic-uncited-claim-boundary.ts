import assert from 'node:assert/strict';
import fs from 'node:fs';
import {
 auditUncitedAquaV2Claims,calibrateUncitedAquaV2Claims,
} from '../apps/api/src/aquarium-qa-v2-uncited-certainty';
import {formatAquaV2SafeAnswer} from '../apps/api/src/aquarium-qa-v2-answer-editor';

const saved=JSON.parse(fs.readFileSync('evals/aquarium-qa/M0_QWEN38MAX_LLM_FIRST_BOUNDARY_3TURN_2026-11-03.json','utf8'));
const boundary={supportedScope:'该目录身份下的领地/护域行为',notEstablished:['性别','配对成功','性成熟','具体繁殖机制','鱼卵消失原因','受精情况','精确水质/温度/成熟年龄参数']};
const outputs=saved.rows.map((row:any)=>{
 const audit=auditUncitedAquaV2Claims(row.answer,row.citedSourceIds);
 const calibrated=calibrateUncitedAquaV2Claims(row.answer,row.citedSourceIds,boundary);
 const safe=formatAquaV2SafeAnswer(calibrated.text);
 return {row,audit,answer:safe.text,changes:calibrated.changes};
});
assert.equal(outputs.length,3);
assert.ok(outputs.every(x=>x.row.answer.length>80),'keep substantive answers');
assert.ok(outputs.every(x=>x.changes>0),'each saved real answer must expose and calibrate risky claims');
assert.ok(outputs[0].answer.includes('可能与')&&outputs[0].answer.includes('性别配对'),'keep useful possible explanation, demote usual-cause framing');
assert.ok(outputs[0].answer.includes('只能作为线索，不能单独确认'),'do not equate guarding with a confirmed pair');
assert.ok(!outputs[0].answer.includes('说明已配对'),'categorical pair inference leaked');
assert.ok(outputs[0].answer.includes('尚未由该来源核实'),'source scope must remain explicit');
assert.ok(outputs[1].answer.includes('可能会把卵粘在陶罐')||outputs[1].answer.includes('可能把卵粘在陶罐'),'retain a conditional location possibility');
assert.ok(!outputs[1].answer.includes('多半已被吃掉'),'unsupported high-confidence egg-loss diagnosis leaked');
assert.ok(outputs[1].answer.includes('可能已被吃掉'),'retain egg-loss as a possibility');
assert.ok(outputs[2].answer.includes('可能的原因之一'),'retain multiple plausible explanations without ranking them');
assert.ok(outputs[2].answer.includes('昨天见卵今天消失'),'preserve the newly supplied user observation');
assert.ok(!outputs[2].answer.includes('数天到一两周'),'unsupported exact forecast leaked');
assert.ok(outputs[2].answer.includes('具体时间目前无法仅凭现有信息可靠预测'),'replace exact forecast with an honest limit');
assert.ok(outputs.every(x=>!x.answer.includes('最常见原因')),'unsupported prevalence leaked');
assert.ok(outputs.every(x=>!x.answer.includes('往往会提高')),'unsupported outcome frequency leaked');

const positive=[
 '水草叶片发黄，可能与光照、营养或根系状态有关；仅凭颜色不能确定缺素，先观察新叶和老叶的差异。',
 '过滤流量变小可能与滤材堵塞、进水受阻或泵体状态有关；可以先从缸外观察出水变化。',
 '鱼正常游动是一个观察信息，但不能单凭这一点排除水质风险。',
 '这项判断尚未核实，可能有多种解释，需要结合新信息继续区分。',
];
for(const text of positive){
 const out=calibrateUncitedAquaV2Claims(text,[]).text;
 assert.equal(out,text,'conditional possibility / user observation should remain unchanged: '+text);
}
const negative=[
 '过滤流量变小通常就是滤材堵塞，清洗滤材后就会恢复。',
 '水草叶片发黄说明一定缺铁。',
 '鱼正常游动说明水质没问题，不用再检查。',
 '亲鱼通常会在数天到一两周内再次产卵。',
 '滤材堵塞会导致出水变弱。',
 '共同守罐说明已经建立配对。',
];
for(const text of negative){
 const out=calibrateUncitedAquaV2Claims(text,[]).text;
 assert.notEqual(out,text,'uncited categorical/prevalence/causal/forecast claim was not calibrated: '+text);
}
const cited='这项结构化事实已由原始来源直接支持 [S1]。';
assert.equal(calibrateUncitedAquaV2Claims(cited,['S1']).text,cited,'admitted cited claims remain byte-for-byte intact');
const scope='Aqua现有资料确认该行为与繁殖成功有关。';
const scoped=calibrateUncitedAquaV2Claims(scope,[],boundary).text;
assert.ok(scoped.includes('仅支持该目录身份下的领地/护域行为'));
assert.ok(!scoped.includes('确认该行为与繁殖成功有关'));
const audit=auditUncitedAquaV2Claims('最常见原因是A；这说明已经感染；B会导致C；通常会在三天内恢复。',[]);
assert.deepEqual(new Set(audit.segments.flatMap(x=>x.risks)),new Set([
 'prevalence_or_frequency','categorical_inference','causal_assertion','unsupported_time_prediction',
]));
assert.equal(audit.citationEligible,false);
assert.equal(audit.status,'needs_source_review');
const safeAction=formatAquaV2SafeAnswer('先保持过滤和供氧，不要盲目升温或下药。');
assert.ok(safeAction.text.includes('不要盲目升温或下药'),'safe negative action warning must remain');
console.log('AQUA_V2_GENERIC_UNCITED_CLAIM_BOUNDARY_PASS '+JSON.stringify({
 realTurns:outputs.map(x=>({turn:x.row.turn,risks:x.audit.segments.flatMap((s:any)=>s.risks),changes:x.changes,answer:x.answer})),
 positiveControls:positive.length,negativeControls:negative.length,
}));
