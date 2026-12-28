import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity, hasFullGenericCompatibilityInheritance } from '../src/data/catalogCanonicalIdentity';
import { getApprovedCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getReviewedSpeciesKnowledge, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';

const ids = ['sp_0171','sp_0196','sp_0289','sp_0290','sp_0291','sp_0363'];

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  const identity = getCatalogCanonicalIdentity(id);
  assert.equal(identity?.registrySource, 'reviewed_color_morph_policy', id);
  assert.equal(hasFullGenericCompatibilityInheritance(id), true, id);

  const direct = getReviewedSpeciesKnowledge(id);
  const runtime = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(direct, id);
  assert.ok(runtime, id);

  for (const [label, directBlock, runtimeBlock] of [
    ['environment', direct!.environment, runtime!.environment],
    ['space', direct!.spaceAndGrowth, runtime!.spaceAndGrowth],
    ['social', direct!.socialBehavior, runtime!.socialBehavior],
  ] as const) {
    assert.equal(directBlock?.evidence.confidence, 'unknown', id + ':' + label + ' legacy direct record remains reviewed-unknown');
    assert.equal(runtimeBlock?.evidence.confidence, 'verified', id + ':' + label + ' verified canonical baseline must outrank reviewed-unknown overlay');
    assert.ok(runtimeBlock?.evidence.sourceIds.some(sourceId => identity!.identityEvidenceSourceIds.includes(sourceId)), id + ':' + label + ' identity provenance must remain attached');
  }
}

for (const id of ['sp_0240','sp_0272','sp_0221','sp_0266','sp_0407','sp_0411']) {
  const fish = fishData.find(item => item.id === id)!;
  const runtime = getReviewedSpeciesKnowledgeForFish(fish);
  const identity = getCatalogCanonicalIdentity(id);
  assert.ok(identity);
  assert.equal(hasFullGenericCompatibilityInheritance(id), false, id + ' partial/morphology policy must remain fail-closed');
  assert.equal(identity.inheritancePolicy.mode, 'allowlist', id);
  assert.deepEqual(identity.inheritancePolicy.inheritedFacts, [], id + ' must not inherit full base compatibility facts');
  const source = getApprovedCatalogFieldReviews(id).find(review => review.field === 'water');
  assert.ok(source, id + ' requires exact reviewed object/field authority');
  assert.equal(runtime?.environment?.evidence.confidence, 'verified', id + ' may use its separately reviewed exact water/environment field');
  assert.ok(source.citationIds.every(sourceId => runtime?.environment?.evidence.sourceIds.includes(sourceId)), id + ' must retain exact reviewed water citations');}

console.log('color morph knowledge precedence PASS: reviewed-unknown direct overlays no longer suppress verified canonical facts; partial variant policies remain blocked');
