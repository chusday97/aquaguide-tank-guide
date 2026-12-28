import assert from 'node:assert/strict';
import type { Aquarium } from '../src/types';
import { fishData } from '../src/data/fishData';
import {
  evaluateSpeciesCombination,
  evaluateTankCompatibility,
  getTankCompatibilityAddPolicy,
} from '../src/services/compatibility/compatibility.service';
import { getCompatibilitySpeciesOverview } from '../src/services/compatibility/compatibility-species-overview.service';

/**
 * M2 household pH source-scope guard.
 * Exact commercial variant identity is held; raw catalog pH cannot create
 * a reviewed pair conflict/overlap while independent territorial risk remains.
 * No Field Authority mutation, optimistic override or new stocking permission.
 */
const fish = (id: string) => {
  const item = fishData.find(record => record.id === id);
  assert.ok(item, 'missing fixture species ' + id);
  return item;
};
const gold = fish('sp_0016');
const mini = fish('sp_0021');
const reviewedGold = getCompatibilitySpeciesOverview(gold);
const unresolvedMini = getCompatibilitySpeciesOverview(mini);
assert.equal(unresolvedMini.identityHeld, true);
assert.equal(unresolvedMini.reviewedRanges.ph, null);
assert.equal(reviewedGold.reviewedRanges.ph, null,
  'reviewed canonical-variant identity must not inherit the parent pH range');assert.deepEqual(reviewedGold.reviewedRanges.temperature, { min: 24, max: 28 });

const tank: Aquarium = {
  id: 'aqua-m2-ph-identity-test', name: '隔离测试鱼缸', waterType: 'Freshwater' as const,
  targetTemperature: '27', dimensions: { length: '90', width: '40', height: '45' },
  fishes: [], equipment: {filter:'桶滤', heater:true, oxygen:true, light:'普通灯'},
};
const pseudoPhCodes = ['ph_range_gap', 'ph_range_overlap'];
for (const [left,right] of [[mini,gold],[gold,mini]] as const) {
  const cases = [
    { scope: 'species_only', result: evaluateSpeciesCombination([left,right]) },
    { scope: 'tank', result: evaluateTankCompatibility({
      tank, existingSpecies:[left], candidateSpecies:right, candidateQuantity:1,
      candidateLifeStage:'unknown'
    }) },
  ];
  for (const c of cases) {
    const {result} = c;
    assert.equal(result.warningRules.some(item => item.code === 'territorial_conflict'), true,
      'reviewed territorial risk must remain');
    const fakeReviewedPh = [
      ...result.passedRules,...result.warningRules,...result.blockingRules
    ].filter(item => pseudoPhCodes.includes(item.code));
    assert.deepEqual(fakeReviewedPh,[], 'raw catalog pH comparison must not be claimed reviewed');
    if (c.scope === 'tank') {
      assert.equal(result.status,'insufficient_data','identity HOLD must stay fail-closed');
      assert.equal(result.missingData.some(item => item.code === 'species_identity_unresolved'),true);
      assert.notEqual(getTankCompatibilityAddPolicy(result.status),'allow');
    } else {
      assert.notEqual(result.status,'compatible','species screening cannot become false green');
    }
    console.log('AQUA_HOME_IDENTITY_HELD_PH_FALSE_REVIEWED_PREVENTED_PASS',
      JSON.stringify({scope:c.scope,left:left.id,right:right.id,status:result.status,
        retainedTerritorial:true,legacyPhReviewRules:fakeReviewedPh.length,
        actualStockingAuthorized:false}));
  }
}

// Negative control: reviewed stable identities still run their existing
// household compatibility rules (no broad change to the old evaluator).
const neon = fish('sp_0432');
const panda = fish('sp_0443');
const safe = evaluateSpeciesCombination([neon,panda]);
assert.equal(safe.status,'caution');
assert.equal(safe.warningRules.some(item => item.code === 'ph_range_edge_overlap'),true,
  'approved pH boundary caution must remain');
assert.equal(getCompatibilitySpeciesOverview(neon).identityHeld,false);
assert.equal(getCompatibilitySpeciesOverview(panda).identityHeld,false);
console.log('AQUA_HOME_PH_REVIEWED_NEGATIVE_CONTROL_PASS');
