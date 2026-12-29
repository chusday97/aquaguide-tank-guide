import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import {
  getCleanSpeciesProfile,
  inferCleanFeedingRole,
  inferCleanWaterLayer,
} from '../src/services/aquarium/clean-profile.service';
import { evaluateTankTemperatureState } from '../src/services/aquarium/tank-smart-care.service';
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

console.log(`✅ test-species-care-invariants: all ${fishData.length} species & 4-state temp invariants passed.`);
