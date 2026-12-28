import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0455';
const taxonomySource = 'molluscabase-vittina-natalensis-taxonomy';
const ecologySource = 'zookeys-neritina-natalensis-st-lucia-2014';
const turritaFeedingSource = 'scientificreports-vittina-turrita-feeding-2021';
const ecologyUrl = 'https://pmc.ncbi.nlm.nih.gov/articles/PMC4196252/';

assert.ok(phase2AuthorityBatchCount >= 83);
assert.equal(getKnowledgeSource(taxonomySource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(taxonomySource)?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(ecologySource)?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource(ecologySource)?.sourceType, 'peer_reviewed');

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Neritina natalensis catalog object');
assert.equal(fish!.scientificName, 'Neritina natalensis', 'Batch83 is an evidence/taxonomy bridge, not a silent catalog rename');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Neritina natalensis / Vittina natalensis');
assert.equal(knowledge!.environment?.waterType, 'unknown');
assert.equal(knowledge!.environment?.temperatureRangeC, undefined);
assert.equal(knowledge!.environment?.phRange, undefined);
assert.equal(knowledge!.environment?.hardnessDgh, undefined);
assert.ok(knowledge!.environment?.evidence.sourceIds.includes(taxonomySource));
assert.ok(knowledge!.environment?.evidence.sourceIds.includes(ecologySource));

assert.deepEqual(knowledge!.spaceAndGrowth?.adultLengthCm, { max: 2, measurement: 'unknown' });
assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined);
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(
  knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /shell height|壳高/i.test(note)),
  'source shell-height measurement semantics must remain explicit',
);

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_unknown');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

const feedingCeiling = getKnowledgeEvidenceCeiling(id, 'feeding');
assert.equal(feedingCeiling?.code, 'species_feeding_not_established');
assert.equal(feedingCeiling?.researchDisposition, 'terminal_unknown_hold');
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(fish!.feedingProfile?.dietType, undefined);
assert.match(fish!.feedingProfile?.feedingType ?? '', /未.*建立|未由.*建立/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /暂无直接|无直接/);
assert.equal(fish!.feedingProfile?.sourceUrl, ecologyUrl);
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

const natalensisAuthoritySources = [
  ...(getBestPhase2AuthorityField(id, 'feeding')?.citationIds ?? []),
  ...(getBestPhase2AuthorityField(id, 'environment')?.citationIds ?? []),
  ...(getBestPhase2AuthorityField(id, 'care')?.citationIds ?? []),
  ...(knowledge!.environment?.evidence.sourceIds ?? []),
  ...(knowledge!.spaceAndGrowth?.evidence.sourceIds ?? []),
  ...(knowledge!.socialBehavior?.evidence.sourceIds ?? []),
];
assert.ok(
  !natalensisAuthoritySources.includes(turritaFeedingSource),
  'Vittina turrita feeding evidence must not leak into natalensis authority',
);

for (const turritaId of ['sp_0004', 'sp_0032'] as const) {
  const turrita = fishData.find(item => item.id === turritaId);
  assert.ok(turrita);
  assert.equal(turrita!.scientificName, 'Vittina turrita');
  assert.equal(getBestPhase2AuthorityField(turritaId, 'feeding')?.status, 'reviewed_supported');
  assert.ok(getBestPhase2AuthorityField(turritaId, 'feeding')?.citationIds.includes(turritaFeedingSource));
}

console.log('knowledge completion batch 83 PASS: Neritina natalensis bridges to accepted Vittina natalensis for taxonomy/ecology, keeps adult feeding terminal-unknown, and blocks Vittina turrita feeding projection');
