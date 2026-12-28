import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import {
  getCatalogCanonicalIdentity,
  hasFullGenericCompatibilityInheritance,
} from '../src/data/catalogCanonicalIdentity';
import { getReviewedCompatibilityProfileForFish } from '../src/data/compatibilityEvidence';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

const ids = ['sp_0240','sp_0272','sp_0155','sp_0361'] as const;
const allGenericFacts = ['water','temperature','ph','adult_size','tank_size','social_behavior','territoriality','predation'];
assert.ok(phase2AuthorityBatchCount >= 97);

for (const id of ids) {
  const authority = getBestPhase2AuthorityField(id, 'feeding');
  assert.equal(authority?.status, 'reviewed_supported', id);
  const canonical = getCatalogCanonicalIdentity(id);
  assert.ok(canonical, id);
  assert.equal(canonical!.relationshipType, 'longfin_variant', id);
  assert.equal(canonical!.registrySource, 'reviewed_variant_field_policy', id);
  assert.deepEqual(canonical!.inheritancePolicy.inheritedFacts, [], id);
  assert.deepEqual(canonical!.inheritancePolicy.blockedFacts, allGenericFacts, id);
  assert.equal(hasFullGenericCompatibilityInheritance(id), false, id);

  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  assert.ok(fish!.feedingProfile, id);
  assert.equal(fish!.feedingProfile?.needsReview, false, id);
  assert.doesNotMatch(fish!.feedingProfile?.sourceUrl ?? '', /google\.com\/search/, id);
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id);
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, id);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id);
}

for (const id of ['sp_0240','sp_0272'] as const) {
  const fish = fishData.find(item => item.id === id)!;
  assert.ok(getReviewedCompatibilityProfileForFish(fish), `${id} exact-object Compatibility must remain available after canonical inheritance tightening`);
}

const pterophyllum = getBestPhase2AuthorityField('sp_0240','feeding')!;
assert.ok(pterophyllum.citationIds.includes('seriouslyfish-pterophyllum-scalare'));
assert.ok(pterophyllum.citationIds.some(id => /platinum-veiltail|veil-catalog/.test(id)));

const neon = getBestPhase2AuthorityField('sp_0155','feeding')!;
assert.ok(neon.citationIds.includes('seriouslyfish-paracheirodon-innesi'));
assert.ok(neon.citationIds.includes('phase2-12-aquarium-coop-neon-longfin'));

const whiteCloud = getBestPhase2AuthorityField('sp_0361','feeding')!;
assert.ok(whiteCloud.citationIds.includes('seriouslyfish-tanichthys-albonubes'));
assert.ok(whiteCloud.citationIds.includes('phase2-12-aquarium-coop-white-cloud-longfin'));

console.log('knowledge completion batch 97 PASS: four reviewed longfin identities receive feeding-only parent bridges; broad canonical Compatibility inheritance stays blocked and exact-object direct profiles remain intact');
