import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import type { Aquarium } from '../src/types';
import {
  deriveUnifiedAquariumDecision,
  getSpeciesEvidenceTier,
  TRADE_IDENTITY_HOLD_IDS,
} from '../src/services/decision/unified-aquarium-decision.service';

// 1. Evidence tier audit across all 486 records
const counts: Record<string, number> = {
  source_backed: 0,
  trade_identity_hold: 0,
  baseline_unverified: 0,
  not_applicable: 0,
};
for (const fish of fishData) {
  counts[getSpeciesEvidenceTier(fish)] += 1;
}
assert.equal(counts.trade_identity_hold, TRADE_IDENTITY_HOLD_IDS.size, 'All 3 trade identity hold records must be tagged');
assert.ok(counts.source_backed >= 370, `Expected >=370 source_backed records, got ${counts.source_backed}`);
assert.equal(counts.not_applicable, 11, 'All 11 hardscape records must be not_applicable');
console.log('Evidence tier counts across 486 records:', counts);

// 2. Trade identity hold species should never claim full compatible status with others
const miniParrot = fishData.find((f) => f.id === 'sp_0021');
const neon = fishData.find((f) => f.name === '红绿灯');
const whiteCloud = fishData.find((f) => f.name === '白云金丝');
assert.ok(miniParrot && neon && whiteCloud, 'Expected core test species in catalog');

const heldTank: Aquarium = {
  id: 'test-held',
  name: '待核验品系缸',
  waterType: 'Freshwater',
  dimensions: { length: '45', width: '30', height: '30' },
  targetTemperature: '25',
  equipment: { filter: '瀑布过滤', heater: true, light: '无' },
  fishes: [
    { id: 'f-1', fishId: miniParrot.id, quantity: 1, entryDate: '2026-12-01' },
    { id: 'f-2', fishId: neon.id, quantity: 5, entryDate: '2026-12-01' },
  ],
};
const heldDecision = deriveUnifiedAquariumDecision({ aquarium: heldTank, speciesCatalog: fishData });
assert.notEqual(heldDecision.status, 'compatible', 'Trade-identity-hold tank must not silently claim fully compatible');
assert.ok(heldDecision.reasons.some((r) => r.code === 'trade_identity_hold'));

// 3. Temperature mismatch must NEVER return green "相处融洽"
const tempMismatchTank: Aquarium = {
  id: 'test-temp',
  name: '大鱼缸',
  waterType: 'Freshwater',
  dimensions: { length: '45', width: '30', height: '30' },
  targetTemperature: '26',
  equipment: { filter: '瀑布过滤', heater: true, light: '无' },
  fishes: [
    { id: 'f-3', fishId: neon.id, quantity: 1, entryDate: '2026-12-01' },
    { id: 'f-4', fishId: whiteCloud.id, quantity: 1, entryDate: '2026-12-01' },
  ],
};
const tempDecision = deriveUnifiedAquariumDecision({ aquarium: tempMismatchTank, speciesCatalog: fishData });
assert.equal(tempDecision.hasTemperatureIssue, true, '26°C with White Cloud Mountain Minnow (max 22°C) must flag temperature issue');
assert.notEqual(tempDecision.relationshipBadgeZh, '相处融洽', 'Must NOT show 相处融洽 when temperature is out of range');
assert.ok(tempDecision.promptAnchorBlock.includes('整缸判定状态'), 'Prompt anchor block must carry deterministic status');
assert.ok(!tempDecision.promptAnchorBlock.includes('候选物种'), 'Prompt anchor block must not leak internal jargon');

console.log('✅ test-unified-aquarium-decision passed.');
