import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity, hasFullGenericCompatibilityInheritance } from '../src/data/catalogCanonicalIdentity';
import { getReviewedCompatibilityProfileForFish } from '../src/data/compatibilityEvidence';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const ids = ['sp_0221','sp_0266','sp_0407','sp_0411','sp_0143','sp_0144'] as const;
const allGenericFacts = ['water','temperature','ph','adult_size','tank_size','social_behavior','territoriality','predation'];
assert.ok(phase2AuthorityBatchCount >= 98);

for (const id of ids) {
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id);
  const identity = getCatalogCanonicalIdentity(id);
  assert.ok(identity, id);
  assert.equal(identity!.registrySource, 'reviewed_variant_field_policy', id);
  assert.deepEqual(identity!.inheritancePolicy.inheritedFacts, [], id);
  assert.deepEqual(identity!.inheritancePolicy.blockedFacts, allGenericFacts, id);
  assert.equal(hasFullGenericCompatibilityInheritance(id), false, id);

  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  assert.equal(fish!.feedingProfile?.needsReview, false, id);
  assert.doesNotMatch(fish!.feedingProfile?.sourceUrl ?? '', /google\.com\/search/, id);
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id);
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, id);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id);
}

for (const id of ['sp_0221','sp_0266','sp_0407','sp_0411','sp_0143'] as const) {
  const fish = fishData.find(item => item.id === id)!;
  assert.ok(getReviewedCompatibilityProfileForFish(fish), `${id} direct exact-object Compatibility must remain available after canonical inheritance tightening`);
}

assert.equal(getReviewedCompatibilityProfileForFish(fishData.find(item => item.id === 'sp_0144')!), undefined, 'Blue Grass must remain fail-closed where exact Compatibility field coverage is incomplete');

assert.equal(getCatalogCanonicalIdentity('sp_0221')?.relationshipType, 'selectively_bred_variant');
assert.equal(getCatalogCanonicalIdentity('sp_0266')?.relationshipType, 'geographic_variant');
assert.equal(getCatalogCanonicalIdentity('sp_0411')?.relationshipType, 'geographic_variant');
assert.equal(getCatalogCanonicalIdentity('sp_0407')?.relationshipType, 'trade_strain');
assert.equal(getCatalogCanonicalIdentity('sp_0143')?.relationshipType, 'trade_strain');
assert.equal(getCatalogCanonicalIdentity('sp_0144')?.relationshipType, 'trade_strain');

console.log('knowledge completion batch 98 PASS: six reviewed relationship-specific variants receive feeding-only parent bridges; broad canonical inheritance stays blocked and direct Compatibility authority remains object-scoped');
