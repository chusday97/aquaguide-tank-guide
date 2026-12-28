import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { catalogFieldReviews, getApprovedCatalogFieldReviews, getCatalogFieldReviews, catalogContentVerifiedSourceIds, catalogFieldReviewSchema } from '../src/data/catalogFieldReviews';import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { executeSpeciesAddition, reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';import type { Aquarium } from '../src/types';

const id = 'sp_0025';
const citation = 'm2-abwak-2008-banggai-conspecific-pair-aggression';
const fish = fishData.find(x => x.id === id);
assert.ok(fish && fish.scientificName === 'Pterapogon kauderni');
const records = getCatalogFieldReviews(id).filter(x => x.field === 'territoriality' && x.citationIds.includes(citation));
assert.equal(records.length, 1);
const candidate = records[0]!;
assert.ok(catalogFieldReviewSchema.safeParse(candidate).success);
assert.equal(candidate.usageScope, 'husbandry_decision');
assert.equal(candidate.status, 'draft');
assert.equal(candidate.resolution, null);
assert.equal(candidate.reviewedAt, null);
assert.deepEqual(candidate.proposedValue, { traits: ['conspecific_aggression_after_pair_formation'] });
const source = getCatalogReviewSourceCandidates(id).find(x => x.id === citation);
assert.ok(source);
assert.equal(source.reviewStatus, 'draft');
assert.equal(source.sourceType, 'professional_association');
assert.equal(source.url, 'https://abwak.org/wp-content/uploads/2020/06/Banggai-Cardinalfish-2008.pdf');
assert.equal(catalogContentVerifiedSourceIds.has(citation), false);
const secondSourceId = 'm2-hawaii-seagrant-2005-banggai-pair-social-aggression-corroboration';
const independentCorroboration = getCatalogReviewSourceCandidates(id).find(x => x.id === secondSourceId);
assert.ok(independentCorroboration, 'Independent husbandry corroboration must be in existing reviewer source queue');
assert.equal(independentCorroboration.sourceType, 'curated_husbandry');
assert.equal(independentCorroboration.reviewStatus, 'draft', 'NOAA hosting alone is not reuse permission');
assert.equal(independentCorroboration.url, 'https://repository.library.noaa.gov/view/noaa/41164/noaa_41164_DS1.pdf');
assert.equal(catalogContentVerifiedSourceIds.has(secondSourceId), false, 'Unverified license and PDF SHA must not be promoted');
assert.ok(!candidate.citationIds.includes(secondSourceId), 'Do not silently add supporting source to field approval citation list');
assert.ok(!getApprovedCatalogFieldReviews(id).some(x => x.field === 'territoriality'));
const coverage = getCompatibilityCoreFieldCoverageRow(fish);
assert.ok(coverage);
assert.equal(coverage.fields.territoriality.status, 'reviewed_unknown');
assert.notEqual(coverage.fields.territoriality.authoritySource, 'catalog_field_review');

const tank: Aquarium = {
  id: 'm2-banggai-source-scoped-two-three-real-test',
  name: 'Banggai local evidence pending',
  waterType: 'Saltwater',
  targetTemperature: '25',
  ph: '8.1',
  dimensions: { length: '180', width: '70', height: '65' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },  fishes: [],
};
const twoFish = reviewSpeciesAdditions({
  aquarium: tank, items: [{ fishId: id, quantity: 2 }], speciesCatalog: fishData,
});
assert.ok(twoFish);
const threeFish = reviewSpeciesAdditions({
  aquarium: tank, items: [{ fishId: id, quantity: 3 }], speciesCatalog: fishData,
});
assert.ok(threeFish);
assert.notEqual(twoFish.status, 'compatible', 'Unreviewed field cannot authorize stocking');
assert.notEqual(threeFish.status, 'compatible', 'Unreviewed field cannot authorize stocking');
assert.deepEqual(tank.fishes, [], 'Draft candidate cannot mutate aquarium');
// Only an isolated hypothetical approval fixture: the real source, science
// reviewer and rights authorization have NOT been promoted or signed.
const fieldCaution = 'conspecific_pair_aggression_context';
const planned = (quantity: number) => reviewSpeciesAdditions({
  aquarium: tank, items: [{ fishId: id, quantity }], speciesCatalog: fishData,
});
assert.ok(!twoFish.decision.warningRules.some(rule => rule.code === fieldCaution));
assert.ok(!threeFish.decision.warningRules.some(rule => rule.code === fieldCaution));
const hypotheticalReviewed = {
  ...candidate,
  status: 'reviewed' as const,
  resolution: 'supported' as const,
  reviewedAt: '2026-11-27T00:00:00.000Z',
};
catalogFieldReviews.push(hypotheticalReviewed);
try {
  // Status alone is insufficient: a source must also satisfy the existing
  // independent verified-citation gate before the Domain sees this risk.
  assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'territoriality').length, 0);
  assert.ok(!planned(2)?.decision.warningRules.some(rule => rule.code === fieldCaution));
  catalogContentVerifiedSourceIds.add(citation);
  try {
    const hypotheticalCoverage = getCompatibilityCoreFieldCoverageRow(fish);
    assert.equal(hypotheticalCoverage.fields.territoriality.status, 'reviewed_supported');
    assert.equal(hypotheticalCoverage.fields.territoriality.authoritySource, 'catalog_field_review');
    assert.ok(!planned(1)?.decision.warningRules.some(rule => rule.code === fieldCaution),
      'One candidate cannot imply that conspecific pair formation occurred');
    for (const quantity of [2, 3]) {
      const result = planned(quantity);
      assert.ok(result);
      assert.equal(result.status, 'insufficient_data');
      assert.equal(result.policy, 'complete_information');
      const risk = result.decision.warningRules.find(rule => rule.code === fieldCaution);
      assert.ok(risk, 'Exact signed field must reach official risk warnings');
      assert.equal(risk.reviewStatus, 'reviewed');
      assert.deepEqual(risk.citations.map(source => source.id), [citation],
        'Warning must carry only its actual reviewed field source');
      assert.ok(risk.evidence.includes('配对后') && risk.evidence.includes('不能判定已经配对'));
      assert.ok(result.keyRules.some(rule => rule.code === fieldCaution),
        'Partial reviewed risk must remain visible with the missing-profile hold');
      assert.ok(result.keyRules.some(rule => rule.code === 'species_runtime_profile_missing'));
      const attempt = executeSpeciesAddition({
        aquarium: tank, aquariums: [tank], items: [{ fishId: id, quantity }],
        speciesCatalog: fishData, confirmedCaution: true,
      });
      assert.equal(attempt.added, false, 'Single risk approval cannot authorize stocking');
      assert.deepEqual(tank.fishes, []);
    }
    // Actual two-/three-SPECIES plans (rather than 2/3 individuals only).
    // The reviewed warning applies to Banggai conspecific quantities, not
    // unsupported cross-species aggression or a generic positive PairRule.
    for (const fishIds of [['sp_0023'], ['sp_0023', 'sp_0024']]) {
      assert.ok(fishIds.every(key => fishData.some(item => item.id === key)));
      const mixed = reviewSpeciesAdditions({
        aquarium: tank, speciesCatalog: fishData,
        items: [{ fishId: id, quantity: 2 }, ...fishIds.map(fishId => ({ fishId, quantity: 1 }))],
      });
      assert.ok(mixed);
      assert.notEqual(mixed.policy, 'allow');
      const warning = mixed.decision.warningRules.find(rule => rule.code === fieldCaution);
      assert.ok(warning, 'Conspecific pair risk must survive mixed-species aggregation');
      assert.deepEqual(warning.citations.map(source => source.id), [citation]);
      const noConspecificPair = reviewSpeciesAdditions({
        aquarium: tank, speciesCatalog: fishData,
        items: [{ fishId: id, quantity: 1 }, ...fishIds.map(fishId => ({ fishId, quantity: 1 }))],
      });
      assert.ok(noConspecificPair);
      assert.ok(!noConspecificPair.decision.warningRules.some(rule => rule.code === fieldCaution),
        'Do not claim cross-species aggression from single Banggai');
    }
  } finally {
    catalogContentVerifiedSourceIds.delete(citation);
  }
} finally {
  catalogFieldReviews.pop();
}
assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'territoriality').length, 0);
assert.ok(!planned(2)?.decision.warningRules.some(rule => rule.code === fieldCaution));
console.log('AQUA_M2_BANGGAI_ISOLATED_APPROVAL_RISK_DELTA_PASS', JSON.stringify({
  cases: [1, 2, 3], sourceId: citation,
  realApproval: false, scientificAndRightsSignatures: false,
  fixtureOnlyRiskDelta: true, realProductDelta: false,
  permittedStocking: false,
}));
console.log('AQUA_M2_BANGGAI_REAL_HUSBANDRY_FIELD_DRAFT_GATE_PASS', JSON.stringify({
  speciesId: id, field: candidate.field,
  twoFishStatus: twoFish.status, threeFishStatus: threeFish.status,
  approvedNewFields: 0, positivePairPermissions: 0,
  scienceSignature: false, rightsSignature: false, productionWrites: 0,
}));
