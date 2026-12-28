import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { catalogFieldReviews, catalogContentVerifiedSourceIds, getApprovedCatalogFieldReviews, getCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { executeSpeciesAddition, reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';
import type { Aquarium } from '../src/types';

const id = 'sp_0458';
const riskCode = 'conspecific_group_behavior_without_minimum';
const expectedSources = ['m2-ccby-gong2025-kryptopterus-schooling', 'm2-ccby-smith2023-kryptopterus-welfare'];
const fish = fishData.find(x => x.id === id);
assert.ok(fish && fish.scientificName === 'Kryptopterus vitreolus');
const candidate = getCatalogFieldReviews(id).find(x => x.field === 'social_behavior' && expectedSources.every(s => x.citationIds.includes(s)));
assert.ok(candidate);
assert.equal(candidate.status, 'draft');
assert.equal(candidate.reviewedAt, null);
assert.deepEqual(candidate.proposedValue, { mode: 'group', minimumGroupSize: null });
assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'social_behavior').length, 0);
expectedSources.forEach(sourceId => assert.equal(catalogContentVerifiedSourceIds.has(sourceId), false));
assert.equal(getCompatibilityCoreFieldCoverageRow(fish).fields.social_behavior.status, 'reviewed_unknown');

const tank: Aquarium = {
  id: 'm2-glasscatfish-conditional-field-qa', name: 'Isolated glass catfish field QA',
  waterType: 'Freshwater', targetTemperature: '25', ph: '7',
  dimensions: { length: '120', width: '50', height: '50' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' }, fishes: [],
};
const plan = (quantity: number, additionalSpecies: string[] = []) => reviewSpeciesAdditions({
  aquarium: tank, speciesCatalog: fishData,
  items: [{ fishId: id, quantity }, ...additionalSpecies.map(fishId => ({ fishId, quantity: 1 }))],
});
for (const q of [1, 2, 3]) {
  const result = plan(q);
  assert.ok(result);
  assert.equal(result.status, 'insufficient_data');
  assert.ok(!result.decision.warningRules.some(rule => rule.code === riskCode));
  assert.ok(!result.keyRules.some(rule => rule.code === riskCode));
}
const fixture = { ...candidate, status: 'reviewed' as const, resolution: 'supported' as const, reviewedAt: '2026-11-27T00:00:00Z' };
catalogFieldReviews.push(fixture);
try {
  assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'social_behavior').length, 0);
  assert.ok(!plan(2)?.decision.warningRules.some(rule => rule.code === riskCode));
  expectedSources.forEach(sourceId => catalogContentVerifiedSourceIds.add(sourceId));
  try {
    const coverage = getCompatibilityCoreFieldCoverageRow(fish);
    assert.equal(coverage.fields.social_behavior.status, 'reviewed_supported');
    assert.equal(coverage.fields.social_behavior.authoritySource, 'catalog_field_review');
    for (const quantity of [1, 2, 3]) {
      const result = plan(quantity);
      assert.ok(result);
      assert.equal(result.status, 'insufficient_data');
      assert.equal(result.policy, 'complete_information');
      const risk = result.decision.warningRules.find(rule => rule.code === riskCode);
      assert.ok(risk);
      assert.equal(risk.reviewStatus, 'reviewed');
      assert.deepEqual(risk.citations.map(source => source.id).sort(), [...expectedSources].sort());
      assert.deepEqual(risk.affectedSpeciesIds, [id]);
      assert.ok(risk.evidence.includes('没有经过核验的最低饲养数量'));
      assert.ok(result.keyRules.some(rule => rule.code === riskCode));
      assert.ok(result.keyRules.some(rule => rule.code === 'species_runtime_profile_missing'));
      assert.ok(!result.decision.warningRules.some(rule => rule.code === 'minimum_group_not_met'));
      const attempted = executeSpeciesAddition({
        aquarium: tank, aquariums: [tank], speciesCatalog: fishData,
        items: [{ fishId: id, quantity }], confirmedCaution: true,
      });
      assert.equal(attempted.added, false);
      assert.deepEqual(tank.fishes, []);
    }
    for (const mixedIds of [['sp_0042'], ['sp_0042', 'sp_0053']]) {
      assert.ok(mixedIds.every(key => fishData.some(item => item.id === key)));
      const mixed = plan(2, mixedIds);
      assert.ok(mixed);
      assert.notEqual(mixed.policy, 'allow');
      const scoped = mixed.decision.warningRules.find(rule => rule.code === riskCode);
      assert.ok(scoped);
      assert.deepEqual(scoped.citations.map(source => source.id).sort(), [...expectedSources].sort());
      assert.deepEqual(scoped.affectedSpeciesIds, [id]);
    }
  } finally {
    expectedSources.forEach(sourceId => catalogContentVerifiedSourceIds.delete(sourceId));
  }
} finally {
  catalogFieldReviews.pop();
}
assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'social_behavior').length, 0);
assert.ok(!plan(2)?.decision.warningRules.some(rule => rule.code === riskCode));
console.log('AQUA_M2_GLASSCATFISH_EXACT_FIELD_CONSUMPTION_GATE_PASS', JSON.stringify({
  speciesId: id, field: 'social_behavior', testedQuantities: [1,2,3], mixedSpeciesCounts: [2,3],
  fixtureOnlySources: expectedSources, actualApprovedNewFields: 0,
  actualReviewStatus: 'draft', minimumGroupSize: null,
  independentScienceAndRightsSignatures: false,
  positiveStockingPermission: false, productionWrites: 0,
}));
