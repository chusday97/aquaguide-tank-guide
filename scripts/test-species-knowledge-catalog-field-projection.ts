import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getApprovedCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getReviewedCompatibilityProfileForFish } from '../src/data/compatibilityEvidence';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { applySpeciesKnowledgeCatalogFieldProjection } from '../src/modules/knowledge/speciesKnowledgeCatalogFieldProjection';

const exactCases = {
  sp_0143: { water: 'freshwater', temperature: { min: 22, max: 28 }, ph: { min: 6.8, max: 7.8 }, liters: 37.85, mode: 'group' },
  sp_0144: { water: 'freshwater', temperature: { min: 18, max: 28 }, ph: { min: 6.8, max: 7.8 }, liters: 50, mode: 'group' },
} as const;

for (const [id, expected] of Object.entries(exactCases)) {
  const fish = fishData.find(item => item.id === id)!;
  const reviews = getApprovedCatalogFieldReviews(id);
  assert.ok(reviews.length >= 6, id + ': exact object reviews must exist');

  const projection = applySpeciesKnowledgeCatalogFieldProjection(id);
  assert.equal(projection.provenance.environment, 'direct', id);
  assert.equal(projection.provenance.space, 'direct', id);
  assert.equal(projection.provenance.social, 'direct', id);

  const knowledge = getReviewedSpeciesKnowledgeForFish(fish)!;
  assert.equal(knowledge.environment?.waterType, expected.water, id);
  assert.equal(knowledge.environment?.waterTypes, undefined, id + ': exact freshwater review outranks parent multi-valued habitat');
  assert.deepEqual(knowledge.environment?.temperatureRangeC, expected.temperature, id);
  assert.deepEqual(knowledge.environment?.phRange, expected.ph, id);
  assert.equal(knowledge.spaceAndGrowth?.minVolumeLiters, expected.liters, id);
  assert.equal(knowledge.socialBehavior?.mode, expected.mode, id);
  assert.ok((knowledge.environment?.evidence.sourceIds.length || 0) > 0, id + ': environment provenance');
  assert.ok((knowledge.spaceAndGrowth?.evidence.sourceIds.length || 0) > 0, id + ': space provenance');
  assert.ok((knowledge.socialBehavior?.evidence.sourceIds.length || 0) > 0, id + ': social provenance');

  const compatibility = getReviewedCompatibilityProfileForFish(fish);
  if (compatibility) {
    assert.equal(compatibility.waterType, expected.water, id + ': when Compatibility is decision-ready it shares the same reviewed water authority');
  }
  if (id === 'sp_0143') assert.ok(compatibility, id + ': complete eight-field review must remain Compatibility decision-ready');
}

for (const id of ['sp_0266','sp_0411']) {
  const projection = applySpeciesKnowledgeCatalogFieldProjection(id);
  assert.equal(projection.provenance.environment, 'inherited', id + ': reviewed CatalogFieldReview explicitly records base-authority inheritance');
  assert.equal(projection.provenance.space, 'inherited', id);
  assert.equal(projection.provenance.social, 'inherited', id);
  const fish = fishData.find(item => item.id === id)!;
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish)!;
  assert.equal(knowledge.environment?.waterType, 'freshwater', id);
  assert.equal(knowledge.environment?.evidence.reviewStatus, 'reviewed', id);
  assert.ok((knowledge.environment?.evidence.sourceIds.length || 0) > 0, id + ': inherited projection retains provenance');
}

for (const id of ['sp_0067','sp_0143','sp_0144']) {
  const fish = fishData.find(item => item.id === id)!;
  const social = getReviewedSpeciesKnowledgeForFish(fish)!.socialBehavior!;
  assert.notEqual(social.evidence.confidence, 'unknown', id);
  if (social.predationRisk === 'unknown') {
    assert.match(social.summary, /具体对象与决策严重度继续由 Compatibility/, id + ': non-empty prey targets must not invent a Knowledge severity');
  }
}

const remainingSpaceHolds = ['sp_0063','sp_0149','sp_0180','sp_0348','sp_0349','sp_0351','sp_0386'];
for (const id of remainingSpaceHolds) {
  const projection = applySpeciesKnowledgeCatalogFieldProjection(id);
  assert.equal(projection.applied.space, false, id + ': no exact reviewed space authority exists');
  const fish = fishData.find(item => item.id === id)!;
  assert.equal(getReviewedSpeciesKnowledgeForFish(fish)?.spaceAndGrowth?.evidence.confidence, 'unknown', id + ': morphology-sensitive space stays held');
}

console.log('Species Knowledge CatalogFieldReview projection PASS: exact reviewed authority is shared with Compatibility, explicit reviewed inheritance is traceable, and the seven unsupported goldfish space fields remain unknown');
