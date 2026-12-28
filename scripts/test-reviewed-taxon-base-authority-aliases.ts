import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity, hasFullGenericCompatibilityInheritance } from '../src/data/catalogCanonicalIdentity';
import { getReviewedSpeciesKnowledge, getReviewedSpeciesKnowledgeByBaseScientificName, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';

const mappings = [
  ['Poecilia reticulata','sp_0436'],
  ['Pterophyllum scalare','sp_0446'],
  ['Altolamprologus calvus','sp_0057'],
  ['Apistogramma agassizii','sp_0017'],
  ['Channa stewartii','sp_0197'],
  ['Paracheirodon innesi','sp_0431'],
  ['Scleropages formosus','sp_0103'],
  ['Tanichthys albonubes','sp_0434'],
] as const;

for (const [taxon,parentId] of mappings) {
  const direct = getReviewedSpeciesKnowledge(parentId);
  const base = getReviewedSpeciesKnowledgeByBaseScientificName(taxon);
  assert.ok(direct, taxon);
  assert.ok(base, taxon);
  assert.equal(base, direct, taxon + ' must reuse the existing reviewed parent authority rather than duplicate facts');
  assert.equal(base!.environment?.evidence.confidence, 'verified', taxon + ':environment');
  assert.equal(base!.spaceAndGrowth?.evidence.confidence, 'verified', taxon + ':space');
  assert.equal(base!.socialBehavior?.evidence.confidence, 'verified', taxon + ':social');
}

const partialVariantIds = ['sp_0143','sp_0144','sp_0240','sp_0272','sp_0266','sp_0221','sp_0411','sp_0155','sp_0407','sp_0361'];
for (const id of partialVariantIds) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  assert.equal(getCatalogCanonicalIdentity(id)?.registrySource, 'reviewed_variant_field_policy', id);
  assert.equal(hasFullGenericCompatibilityInheritance(id), false, id);
  const runtime = getReviewedSpeciesKnowledgeForFish(fish!);
  const parent = getReviewedSpeciesKnowledgeByBaseScientificName(getCatalogCanonicalIdentity(id)!.canonicalScientificName);
  assert.ok(parent, id + ' parent taxon authority must exist');
  assert.notEqual(runtime, parent, id + ' partial variant runtime must not silently receive the whole taxon-root profile');
}

assert.equal(getReviewedSpeciesKnowledgeByBaseScientificName('Trichopodus trichopterus'), undefined, 'Trichopodus remains a real parent-field research gap');

console.log('reviewed taxon base authority aliases PASS: eight existing verified parent profiles are reused for taxon-root field review; partial variants stay allowlist-gated and Trichopodus remains the only parent authority gap');
