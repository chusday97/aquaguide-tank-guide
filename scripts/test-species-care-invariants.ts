import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import {
  getCleanSpeciesProfile,
  inferCleanFeedingRole,
  inferCleanWaterLayer,
} from '../src/services/aquarium/clean-profile.service';
import { evaluateTankTemperatureState } from '../src/services/aquarium/tank-smart-care.service';
import {
  evaluateTankStockingLoad,
  getSpeciesSwimSpaceProfile,
  isWithinHomeSmallTankComfort,
} from '../src/services/aquarium/tank-space-standard.service';
import { getLifeType, getSecondaryCategory } from '../src/modules/species/species.service';

// 1. Full 486-species profile sanity + zero upper/mid-water false bottom misclassifications
const UPPER_MID_CATEGORIES = new Set([
  '灯科鱼',
  '白云金丝',
  '斑马鱼',
  '孔雀/月光/玛丽/剑尾',
  '斗鱼',
  '曼龙/马甲',
  '神仙鱼',
  '七彩神仙',
  '金鱼',
  '锦鲤',
  '美人鱼',
]);

for (const fish of fishData) {
  const profile = getCleanSpeciesProfile(fish, false);
  assert.ok(profile.id === fish.id, `profile id mismatch for ${fish.id}`);

  const lifeType = getLifeType(fish);
  const sec = getSecondaryCategory(fish);

  if (lifeType === 'fish' && UPPER_MID_CATEGORIES.has(sec)) {
    assert.notEqual(
      inferCleanWaterLayer(fish),
      'bottom',
      `Upper/mid fish ${fish.id} ${fish.name} (${sec}) must never be waterLayer=bottom`,
    );
    assert.notEqual(
      inferCleanFeedingRole(fish),
      'bottom_sinking',
      `Upper/mid fish ${fish.id} ${fish.name} (${sec}) must never be feedingRole=bottom_sinking`,
    );
  }

  if (lifeType === 'plant' || lifeType === 'hardscape') {
    assert.equal(
      profile.feedingRole,
      'non_living',
      `Non-animal ${fish.id} ${fish.name} must have feedingRole=non_living`,
    );
  }

  if (lifeType === 'reptile') {
    assert.equal(
      profile.feedingRole,
      'amphibian_reptile',
      `Amphibian/reptile ${fish.id} ${fish.name} must have feedingRole=amphibian_reptile`,
    );
  }
}

// 2. Spot-check previously broken species
const byName = (name: string) => {
  const f = fishData.find((x) => x.name === name);
  assert.ok(f, `missing ${name}`);
  return f;
};
assert.equal(inferCleanWaterLayer(byName('血红龙')), 'top');
assert.equal(inferCleanWaterLayer(byName('血钻神仙')), 'mid');
assert.equal(inferCleanWaterLayer(byName('燕子美人')), 'top');
assert.equal(inferCleanWaterLayer(byName('马口鱼')), 'top');
assert.equal(inferCleanWaterLayer(byName('咖啡鼠')), 'bottom');
assert.equal(inferCleanFeedingRole(byName('咖啡鼠')), 'bottom_sinking');
assert.equal(inferCleanFeedingRole(byName('极火虾')), 'bottom_sinking');

// 3. Canonical 4-state temperature evaluator invariants
const noOverlap = evaluateTankTemperatureState([{ min: 14, max: 18 }, { min: 24, max: 28 }], 22);
assert.equal(noOverlap.mode, 'no_overlap');

const narrowBridge = evaluateTankTemperatureState(
  [{ min: 20, max: 28 }, { min: 20, max: 26 }, { min: 18, max: 22 }],
  26,
);
assert.equal(narrowBridge.mode, 'narrow_bridge');
assert.equal(narrowBridge.isNarrowOverlap, true);
assert.equal(narrowBridge.transitionTempC, 22);
assert.equal(narrowBridge.isLargeShift, true);

const adjustableShift = evaluateTankTemperatureState([{ min: 20, max: 28 }, { min: 20, max: 26 }], 28);
assert.equal(adjustableShift.mode, 'adjustable_shift');
assert.equal(adjustableShift.direction, 'high');

const comfortable = evaluateTankTemperatureState([{ min: 20, max: 28 }, { min: 20, max: 26 }], 24);
assert.equal(comfortable.mode, 'comfortable');

// 4. Dual-dimension decoupled bioload & swim-space invariants (4 real user scenarios)
const guppy = byName('孔雀鱼');
const neon = byName('红绿灯');
const danio = byName('斑马鱼');
const goldfish = byName('蝶尾金鱼');

// Scenario 1: 45cm / 33L filtered tank with 5 neon tetras + 2 guppies -> balanced & within home small-tank comfort
const scenario1 = evaluateTankStockingLoad(
  {
    id: 't-s1',
    name: '33L',
    waterType: 'Freshwater',
    targetTemperature: '24',
    dimensions: { length: '45', width: '30', height: '30' },
    equipment: { filter: '瀑布过滤', heater: true, oxygen: true },
    fishes: [
      { id: neon.id, fishId: neon.id, quantity: 5, entryDate: '2026-12-01' },
      { id: guppy.id, fishId: guppy.id, quantity: 2, entryDate: '2026-12-01' },
    ],
  } as any,
  fishData,
);
assert.ok(
  scenario1.status === 'relaxed' || scenario1.status === 'comfortable',
  `Scenario 1 expected relaxed/comfortable, got ${scenario1.status} (${scenario1.loadPercent}%)`,
);
assert.equal(isWithinHomeSmallTankComfort(neon, 33, 45), true, '红绿灯 should be within 45cm/33L home comfort');

// Scenario 2: 30cm / 15L mini tank with fast swimmer (斑马鱼) -> NOT within small-tank comfort
assert.equal(getSpeciesSwimSpaceProfile(danio).tier, 'fast_swimmer');
assert.equal(isWithinHomeSmallTankComfort(danio, 15, 30), false, '斑马鱼 must not be soft-cleared for 30cm mini tank');

// Scenario 3: 45cm / 33L tank with 2 goldfish -> strictly overloaded (4 L/cm)
const scenario3 = evaluateTankStockingLoad(
  {
    id: 't-s3',
    name: '33L-goldfish',
    waterType: 'Freshwater',
    targetTemperature: '22',
    dimensions: { length: '45', width: '30', height: '30' },
    equipment: { filter: '瀑布过滤', heater: false, oxygen: true },
    fishes: [{ id: goldfish.id, fishId: goldfish.id, quantity: 2, entryDate: '2026-12-01' }],
  } as any,
  fishData,
);
assert.equal(scenario3.status, 'overloaded', `Scenario 3 (2 goldfish in 33L) must be overloaded, got ${scenario3.status} (${scenario3.loadPercent}%)`);

// Scenario 3b: Unmeasured goldfish morph (兰寿金鱼) in 33L must still trigger heavy-waste warning without fabricating length
const ranchu = byName('兰寿金鱼');
const scenario3b = evaluateTankStockingLoad(
  {
    id: 't-s3b',
    name: '33L-ranchu',
    waterType: 'Freshwater',
    targetTemperature: '22',
    dimensions: { length: '45', width: '30', height: '30' },
    equipment: { filter: '瀑布过滤', heater: false, oxygen: true },
    fishes: [{ id: ranchu.id, fishId: ranchu.id, quantity: 2, entryDate: '2026-12-01' }],
  } as any,
  fishData,
);
assert.equal(scenario3b.status, 'overloaded', `Unmeasured ranchu goldfish in 33L must warn overloaded, got ${scenario3b.status}`);
assert.equal(scenario3b.loadPercent, null, 'Must not fabricate loadPercent when adult length is unmeasured');

// Scenario 4: Same tank as Scenario 1 WITHOUT filter -> load tightens significantly
const scenario4 = evaluateTankStockingLoad(
  {
    id: 't-s4',
    name: '33L-nofilter',
    waterType: 'Freshwater',
    targetTemperature: '24',
    dimensions: { length: '45', width: '30', height: '30' },
    equipment: { filter: '无', heater: true, oxygen: false },
    fishes: [
      { id: neon.id, fishId: neon.id, quantity: 5, entryDate: '2026-12-01' },
      { id: guppy.id, fishId: guppy.id, quantity: 2, entryDate: '2026-12-01' },
    ],
  } as any,
  fishData,
);
assert.ok(
  (scenario4.loadPercent ?? 0) > (scenario1.loadPercent ?? 0) + 30,
  `Unfiltered tank must significantly tighten load (${scenario4.loadPercent}% vs ${scenario1.loadPercent}%)`,
);

console.log(`✅ test-species-care-invariants: all ${fishData.length} species & 4-state temp invariants passed.`);
