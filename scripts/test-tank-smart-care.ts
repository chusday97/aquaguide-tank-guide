import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { deriveTankSmartCareOverview } from '../src/services/aquarium/tank-smart-care.service';
import type { Aquarium } from '../src/types';

const byName = (name: string) => {
  const f = fishData.find((item) => item.name === name);
  assert.ok(f, `Expected species ${name} in fishData`);
  return f;
};

const makeTank = (speciesNames: string[], targetTemperature = '24'): Aquarium => ({
  id: 'qa-smart-care',
  name: '大鱼缸',
  waterType: 'Freshwater',
  targetTemperature,
  dimensions: { length: '45', width: '30', height: '30' },
  fishes: speciesNames.map((name) => {
    const f = byName(name);
    return { id: f.id, fishId: f.id, quantity: 1, entryDate: '2026-12-01' };
  }),
} as Aquarium);

// 1. Mid/upper water fish (guppy, neon tetra, white cloud, cherry barb, betta, goldfish) must NOT be misclassified as bottom feeders
const upperTank = deriveTankSmartCareOverview(
  makeTank(['白子红白孔雀', '红绿灯', '白云金丝'], '26'),
  fishData,
);
assert.equal(upperTank.speciesGuidesById[byName('白云金丝').id].feedingTagZh, '常规薄片/小颗粒');
assert.ok(
  !upperTank.feedingStrategyZh.includes('底栖'),
  `Upper/mid fish tank must not trigger bottom-feeder strategy, got: ${upperTank.feedingStrategyZh}`,
);
// Narrow 20-22°C overlap + 26°C target must warn about narrow window & gradual adjustment
assert.ok(upperTank.tempAdviceZh.includes('极窄'), `Expected narrow overlap warning, got: ${upperTank.tempAdviceZh}`);
assert.ok(
  upperTank.targetTempWarningZh?.includes('慢调 1–2°C') && upperTank.targetTempWarningZh?.includes('分缸'),
  `Expected gradual shift & split advice, got: ${upperTank.targetTempWarningZh}`,
);

for (const name of ['樱桃灯', '圆尾斗鱼', '兰寿金鱼', '东方蝾螈']) {
  const r = deriveTankSmartCareOverview(makeTank([name]), fishData);
  const g = r.speciesGuides[0];
  assert.notEqual(g.feedingTagZh, '需沉底粮', `${name} must not be classified as 需沉底粮`);
}

// 2. Genuine bottom feeders (corydoras, cherry shrimp) MUST still be recognized as bottom feeders
for (const name of ['咖啡鼠', '极火虾']) {
  const r = deriveTankSmartCareOverview(makeTank([name]), fishData);
  const g = r.speciesGuides[0];
  assert.equal(g.feedingTagZh, '需沉底粮', `${name} must be classified as 需沉底粮`);
}

console.log('✅ test-tank-smart-care: all assertions passed.');
