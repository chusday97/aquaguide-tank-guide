import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const diffusaId = 'sp_0476';
const bridgesiiIds = ['sp_0429', 'sp_0456'] as const;
const diffusaSources = ['usgs-pomacea-diffusa-profile', 'usfws-pomacea-diffusa-erss-2025', 'qld-pomacea-diffusa-profile'];

assert.ok(phase2AuthorityBatchCount >= 82);
for (const sourceId of diffusaSources) assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed');

const fish = fishData.find(item => item.id === diffusaId);
assert.ok(fish);
const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge);

assert.equal(knowledge!.environment?.waterType, 'freshwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['freshwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined);
assert.equal(knowledge!.environment?.phRange, undefined);
assert.equal(knowledge!.environment?.hardnessDgh, undefined);

assert.deepEqual(knowledge!.spaceAndGrowth?.adultLengthCm, { min: 4.5, max: 6.5, measurement: 'unknown' });
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /shell height|shell-height/i.test(note)), 'source measurement semantics must remain explicit in notes');
assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined);
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.equal(getKnowledgeEvidenceCeiling(diffusaId, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(getBestPhase2AuthorityField(diffusaId, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(diffusaId, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(diffusaId, 'care')?.status, 'reviewed_unknown');

assert.equal(fish!.feedingProfile?.dietType, 'Omnivore');
assert.match(fish!.feedingProfile?.feedingType ?? '', /植物为主/);
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

for (const id of bridgesiiIds) {
  const bridgeFish = fishData.find(item => item.id === id);
  assert.ok(bridgeFish);
  assert.equal(bridgeFish!.scientificName, 'Pomacea bridgesii');
  for (const field of ['feeding', 'environment', 'care'] as const) {
    const authority = getBestPhase2AuthorityField(id, field);
    assert.ok(!authority?.citationIds.some(sourceId => diffusaSources.includes(sourceId)), 'P. diffusa evidence leaked into ' + id + ' ' + field);
  }
  const bridgeKnowledge = getReviewedSpeciesKnowledgeForFish(bridgeFish!);
  const evidenceIds = [
    ...(bridgeKnowledge?.environment?.evidence.sourceIds ?? []),
    ...(bridgeKnowledge?.spaceAndGrowth?.evidence.sourceIds ?? []),
    ...(bridgeKnowledge?.socialBehavior?.evidence.sourceIds ?? []),
  ];
  assert.ok(!evidenceIds.some(sourceId => diffusaSources.includes(sourceId)), 'P. diffusa Knowledge leaked into ' + id);
}

console.log('knowledge completion batch 82 PASS: Pomacea diffusa closes on exact-species government ecology while P. bridgesii remains identity-isolated and receives no diffusa authority');
