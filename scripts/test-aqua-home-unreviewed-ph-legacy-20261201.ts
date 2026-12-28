import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { evaluateSpeciesCombination, evaluateTankCompatibility } from '../src/services/compatibility/compatibility.service';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getCompatibilitySpeciesOverview } from '../src/services/compatibility/compatibility-species-overview.service';
import type { Aquarium } from '../src/types';

/** Home-aquarium provenance regression. An exact/recognized identity does not
 * make unreviewed legacy pH figures into an approved comparison. */
const fish = (id: string) => {
  const value = fishData.find(item => item.id === id);
  assert.ok(value, 'missing regression fish ' + id);
  return value;
};
const penguin = fish('sp_0472');
const ram = fish('sp_0016');
const penguinPh = getCompatibilityCoreFieldCoverageRow(penguin);
const ramPh = getCompatibilityCoreFieldCoverageRow(ram);
assert.notEqual(penguinPh.identityReadiness, 'unresolved_identity', 'test requires recognized identity');
assert.equal(penguinPh.fields.ph.status, 'reviewed_supported', 'coverage-only status is not sufficient proof of a displayable reviewed pH range');
assert.equal(ramPh.fields.ph.status, 'reviewed_supported', 'positive pH authority control');
assert.equal(getCompatibilitySpeciesOverview(penguin).ph.reviewed, false);
assert.equal(getCompatibilitySpeciesOverview(ram).ph.reviewed, false,
  'canonical variant must not inherit parent pH despite a coverage-level reviewed field');
const aquarium: Aquarium = {
  id: 'aqua-m2-legacy-ph-reference', name: '独立水质来源隔离测试', waterType: 'Freshwater',
  targetTemperature: '26', dimensions: { length: '90', width: '40', height: '45' },
  fishes: [], equipment: { filter: '桶滤', heater: true, light: '普通灯' },
};
const legacyCodes = new Set(['ph_range_gap','ph_range_overlap']);
for (const [first,second] of [[penguin,ram],[ram,penguin]] as const) {
  const outcomes = [
    {scope:'species_only',value:evaluateSpeciesCombination([first,second])},
    {scope:'tank',value:evaluateTankCompatibility({
      tank:aquarium, existingSpecies:[first], candidateSpecies:second,
      candidateQuantity:1, candidateLifeStage:'unknown'
    })}
  ];
  for(const item of outcomes) {
    const all=[...item.value.warningRules,...item.value.passedRules,...item.value.blockingRules];
    const fake=all.filter(rule=>legacyCodes.has(rule.code));
    assert.deepEqual(fake,[], 'unreviewed catalog pH must never become reviewed comparison');
    assert.equal(all.some(rule=>rule.reviewStatus==='reviewed'&&legacyCodes.has(rule.code)),false);
    console.log('AQUA_HOME_UNREVIEWED_PH_LEGACY_FALSE_APPROVAL_PREVENTED_PASS',
      JSON.stringify({first:first.id,second:second.id,scope:item.scope,status:item.value.status,
        unreviewedSpecies:penguin.id,legacyReviewClaims:fake.length}));
  }
}

// Both genuinely reviewed fields retain the canonical boundary caution.
const cardinal=fish('sp_0432');
const panda=fish('sp_0443');
const reviewed=evaluateSpeciesCombination([cardinal,panda]);
assert.equal(reviewed.status,'caution');
assert.equal(reviewed.warningRules.some(rule=>rule.code==='ph_range_edge_overlap'),true);
console.log('AQUA_HOME_REVIEWED_PH_EDGE_SAFETY_UNCHANGED_PASS');
