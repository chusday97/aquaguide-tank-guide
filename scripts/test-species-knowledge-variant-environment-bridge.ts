import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import {
  getReviewedSpeciesKnowledgeByBaseScientificName,
  getReviewedSpeciesKnowledgeForFish,
} from '../src/modules/knowledge/speciesKnowledge';
import {
  reviewedSpeciesKnowledgeVariantEnvironmentBridgeIds,
  buildSpeciesKnowledgeVariantEnvironmentBridge,
  speciesKnowledgeVariantEnvironmentBridgePolicies,
} from '../src/modules/knowledge/speciesKnowledgeVariantEnvironmentBridge';

const waterOnly = ['sp_0063','sp_0066','sp_0067','sp_0068','sp_0149','sp_0180','sp_0348','sp_0349','sp_0351','sp_0386','sp_0407'];
const waterAndPh = ['sp_0221','sp_0240','sp_0272','sp_0155','sp_0361'];
const bridged = [...waterOnly, ...waterAndPh];

assert.equal(reviewedSpeciesKnowledgeVariantEnvironmentBridgeIds.size, 16);
assert.deepEqual([...reviewedSpeciesKnowledgeVariantEnvironmentBridgeIds].sort(), [...bridged].sort());

for (const id of bridged) {
  const identity = getCatalogCanonicalIdentity(id);
  assert.ok(identity, id);
  assert.equal(identity!.registrySource, 'reviewed_variant_field_policy', id);
  assert.deepEqual(identity!.inheritancePolicy.inheritedFacts, [], id + ' Compatibility inheritedFacts must remain unchanged');

  const parent = getReviewedSpeciesKnowledgeByBaseScientificName(identity!.canonicalScientificName);
  assert.ok(parent?.environment, id + ' reviewed parent environment');
  const projected = buildSpeciesKnowledgeVariantEnvironmentBridge({
    identity: identity!,
    directEnvironment: undefined,
    baseEnvironment: parent!.environment,
  });
  assert.ok(projected, id + ' fallback field bridge');
  assert.equal(projected!.evidence.confidence, 'verified', id);
  assert.equal(projected!.evidence.reviewStatus, 'reviewed', id);
  assert.ok(projected!.evidence.sourceIds.some(sourceId => parent!.environment!.evidence.sourceIds.includes(sourceId)), id + ' parent environment provenance');
  assert.ok(projected!.evidence.sourceIds.some(sourceId => identity!.identityEvidenceSourceIds.includes(sourceId)), id + ' identity provenance');
  assert.equal(projected!.temperatureRangeC, undefined, id + ' bridge must not invent temperature');

  if (waterOnly.includes(id)) {
    assert.equal(projected!.waterType, 'freshwater', id);
    assert.equal(projected!.phRange, undefined, id + ' water-only bridge must not inherit pH');
    assert.deepEqual(speciesKnowledgeVariantEnvironmentBridgePolicies[id].fields, ['water'], id);
  } else {
    assert.equal(projected!.waterType, 'freshwater', id);
    assert.deepEqual(projected!.phRange, parent!.environment!.phRange, id + ' pH must match reviewed parent authority');
    assert.deepEqual(speciesKnowledgeVariantEnvironmentBridgePolicies[id].fields, ['water','ph'], id);
  }
}

const exactGuppyExpectations = {
  sp_0143: { temperature: { min: 22, max: 28 }, ph: { min: 6.8, max: 7.8 }, liters: 37.85 },
  sp_0144: { temperature: { min: 18, max: 28 }, ph: { min: 6.8, max: 7.8 }, liters: 50 },
};

for (const [id, expected] of Object.entries(exactGuppyExpectations)) {
  const fish = fishData.find(item => item.id === id)!;
  const runtime = getReviewedSpeciesKnowledgeForFish(fish)!;
  const identity = getCatalogCanonicalIdentity(id)!;
  assert.equal(speciesKnowledgeVariantEnvironmentBridgePolicies[id], undefined, id + ' exact reviewed fields outrank parent bridge');
  assert.equal(runtime.environment?.waterType, 'freshwater', id);
  assert.equal(runtime.environment?.waterTypes, undefined, id + ' exact strain authority must not inherit parent brackish scope');
  assert.deepEqual(runtime.environment?.temperatureRangeC, expected.temperature, id);
  assert.deepEqual(runtime.environment?.phRange, expected.ph, id);
  assert.equal(runtime.spaceAndGrowth?.minVolumeLiters, expected.liters, id);
  assert.equal(runtime.socialBehavior?.mode, 'group', id);
  assert.deepEqual(identity.inheritancePolicy.inheritedFacts, [], id + ' Species Knowledge sync must not widen Compatibility inheritance');
}

console.log('Species Knowledge variant environment bridge PASS: 16 reviewed fallback bridges remain field-scoped, while exact reviewed guppy CatalogFieldReviews outrank parent bridge authority');
