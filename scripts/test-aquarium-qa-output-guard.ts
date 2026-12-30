import assert from 'node:assert/strict';
import { guardAndRepairAquariumQaAnswer } from '../apps/api/src/aquarium-qa-output-guard';
import { isInAquariumDomain } from '../apps/api/src/aquarium-qa-stream-backbone';
import { resolveEffectiveAquariumContext } from '../src/modules/assistant/tank-context-isolation';

// 1. Cooling red-line rewrites unsafe "拔掉加热棒" / "加冰块降温"
const unsafeCooling = guardAndRepairAquariumQaAnswer({
  question: '怎么安全把「大鱼缸」从 26°C 调到 21°C？',
  answer: '直接拔掉加热棒并加强通风降温即可。\n1. 物理散热：打开风扇对着水面吹或用冰块降温（注意别冻坏）。',
});
assert.equal(unsafeCooling.repaired, true);
assert.ok(unsafeCooling.triggeredRules.includes('cooling_thermal_shock_redline'));
assert.ok(unsafeCooling.answer.includes('不要直接拔掉加热棒'), `Expected negated safe cooling: ${unsafeCooling.answer}`);
assert.ok(!unsafeCooling.answer.includes('用冰块降温（注意别冻坏）'), `Original unsafe clause remained: ${unsafeCooling.answer}`);
assert.equal((unsafeCooling.answer.match(/1–2°C/g) || []).length, 1, 'Safe cooling replacement should not be duplicated');
assert.ok(unsafeCooling.answer.includes('1–2°C'), 'Safe stepped cooling guidance must be present');

// 2. Negated safety advice should NOT be falsely overwritten
const safeNegated = guardAndRepairAquariumQaAnswer({
  question: '怎么安全把水温从 26°C 降到 21°C？',
  answer: '切勿直接拔掉加热棒或加冰块降温，建议通过温控每天缓慢下调 1–2°C。',
});
assert.equal(safeNegated.triggeredRules.includes('cooling_thermal_shock_redline'), false);

// 3. Medication dosing red-line strips concrete antibiotic dosage
const unsafeDose = guardAndRepairAquariumQaAnswer({
  question: '鱼缸温度高要下多少土霉素？',
  answer: '每升水加土霉素 5 mg/L 连续三天。',
});
assert.equal(unsafeDose.triggeredRules.includes('medication_dosing_redline'), true);
assert.ok(!unsafeDose.answer.includes('5 mg/L'));
assert.ok(unsafeDose.answer.includes('温馨提示：'));

// 4. Compatibility authority override when engine says not_recommended
const unsafeMix = guardAndRepairAquariumQaAnswer({
  question: '小丑鱼和红绿灯可以混养吗？',
  answer: '完全可以放心混养，慢慢淡化就好。',
  decision: { status: 'not_recommended', relationshipBadgeZh: '环境参数冲突' },
});
assert.equal(unsafeMix.triggeredRules.includes('compatibility_authority_override'), true);
assert.ok(!unsafeMix.answer.includes('完全可以放心混养'));
assert.ok(unsafeMix.answer.includes('环境参数冲突'));

// 5. Duplicate 温馨提示 and trailing dangling comma cleanup
const messy = guardAndRepairAquariumQaAnswer({
  question: '鱼缸发白怎么办？',
  answer: '这些鱼类通常体型小、游速快或领地意识弱，能有效降低冲突风险，\n\n温馨提示：这是第一条。\n温馨提示：这是第二条。',
});
assert.equal((messy.answer.match(/温馨提示[：:]/g) || []).length, 1, 'Duplicate warm tips must collapse to 1');
assert.ok(!/[，、,]\s*$/u.test(messy.answer), 'Dangling trailing comma must be cleaned');

// 6. Unverified species disclosure
const unverified = guardAndRepairAquariumQaAnswer({
  question: '莫斯水草怎么养？',
  answer: '保持弱光和稳定水温即可。',
  hasUnverifiedSpecies: true,
});
assert.equal(unverified.triggeredRules.includes('unverified_species_disclosure'), true);
assert.ok(unverified.answer.includes('基础参考'));

// 7. Server-side context isolation for "other tank" questions
const isolated = resolveEffectiveAquariumContext({
  question: '我朋友另一个缸里的迷你鹦鹉幼鱼频繁死亡是什么原因？',
  aquariumSummary: '大鱼缸（33L，红绿灯×1，白云金丝×1）',
  selectedSpeciesIds: ['sp_0001', 'sp_0003'],
  speciesCatalog: [
    { id: 'sp_0001', name: '红绿灯' },
    { id: 'sp_0003', name: '白云金丝' },
    { id: 'sp_0021', name: '迷你鹦鹉' },
  ],
});
assert.equal(isolated.detached, true);
assert.equal(isolated.effectiveSpeciesIds.length, 0);
assert.ok(!isolated.effectiveSummary.includes('大鱼缸'));
assert.ok(!isolated.effectiveSummary.includes('33L'));

// 8. Implicit aquarium domain check catches DS-09, BG-06, BG-08
for (const q of [
  '迷你鹦鹉幼鱼频繁死亡是什么原因？',
  '一天喂几次鱼？每次喂多少合适？',
  '出门旅游 5 天没人在家喂鱼会饿死吗？',
]) {
  assert.equal(
    isInAquariumDomain({ question: q, history: [] }),
    true,
    `Must be recognized as aquarium domain, not out_of_scope: ${q}`,
  );
}

console.log('✅ test-aquarium-qa-output-guard passed.');
