import assert from 'node:assert/strict';
import {admitAquaSourceBoundReadOnlyCheck} from './aqua-rag-m0-dynamic-grounded-writer';
const q='刚开缸两天后水开始泛白，能证明过滤器坏了吗？';
assert.ok(admitAquaSourceBoundReadOnlyCheck(
 '观察用户已报告的水泛白现象是否持续或变化',q,q));
for(const bad of [
 '观察鱼身是否长出寄生虫白点',
 '观察过滤器拆开后电机能否正常转动',
 '观察并将灯具功率逐档提高后水色是否变化',
]){
 assert.equal(admitAquaSourceBoundReadOnlyCheck(bad,q,q),null,bad);
}
// Observing the frequency and possible recovery of a REPORTED symptom
// is not inventing an additional medical symptom or a treatment plan.
const posture='我鱼缸里有一条小鱼经常侧翻，过一会儿又能游正，怎么回事？';
assert.ok(admitAquaSourceBoundReadOnlyCheck(
 '观察侧翻是否持续发生，还是偶尔出现后能自行恢复。',posture,posture),
 'observable frequency/recovery in the user scene must survive');
assert.ok(admitAquaSourceBoundReadOnlyCheck(
 '记录侧翻出现的频率',posture,posture),
 'frequency is observation grammar, not new biological evidence');
assert.equal(admitAquaSourceBoundReadOnlyCheck(
 '观察侧翻时是否出现体表白膜',posture,posture),null,
 'new unreported skin symptom must remain rejected');
console.log('AQUA_G3_READ_ONLY_OBSERVATION_GRAMMAR_GROUNDED_PASS');
