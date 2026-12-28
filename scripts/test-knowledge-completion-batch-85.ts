import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const id = 'sp_0189';
const feedingSource = 'jmba-thor-amboinensis-host-feeding-2004';
const socialSource = 'biolbull-thor-amboinensis-group-living-2010';
const ecologySource = 'paz-thor-amboinensis-ecology-2017';
const feedingUrl = 'https://www.cambridge.org/core/journals/journal-of-the-marine-biological-association-of-the-united-kingdom/article/abs/spatial-distribution-of-symbiotic-shrimps-periclimenes-holthuisi-p-brevicarpalis-thor-amboinensis-on-the-sea-anemone-stichodactyla-haddoni/AD3E6DD2FD8E1AF5EAE8C0135A4BAAA3';

assert.ok(phase2AuthorityBatchCount >= 85);
for (const sourceId of [feedingSource, socialSource, ecologySource]) {
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed');
  assert.equal(getKnowledgeSource(sourceId)?.sourceType, 'peer_reviewed');
}

const fish = fishData.find(item => item.id === id);
assert.ok(fish, 'missing Thor amboinensis catalog object');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge, 'missing reviewed knowledge for Thor amboinensis');

assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'field host ecology must not promote legacy aquarium temperature');
assert.equal(knowledge!.environment?.phRange, undefined, 'field host ecology must not promote legacy aquarium pH');
assert.equal(knowledge!.environment?.hardnessDgh, undefined);
assert.ok(knowledge!.environment?.notes?.some(note => /anemone|海葵|crevice|石缝/i.test(note)));

assert.equal(knowledge!.spaceAndGrowth?.adultLengthCm, undefined);
assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined);
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /anemone|host|crevice|海葵|石缝/i.test(note)));

assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

assert.equal(knowledge!.socialBehavior?.evidence.confidence, 'unknown');
assert.match(knowledge!.socialBehavior?.summary ?? '', /群聚|group|宿主/i);
assert.equal(getKnowledgeEvidenceCeiling(id, 'social')?.researchDisposition, 'terminal_unknown_hold');

assert.equal(fish!.feedingProfile?.dietType, undefined, 'host-tissue observations must not be widened into a generic trophic class');
assert.match(fish!.feedingProfile?.feedingType ?? '', /海葵|宿主/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /触手|黏液/);
assert.equal(fish!.feedingProfile?.sourceUrl, feedingUrl);
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
  'Knowledge enrichment must not remove the Thor amboinensis cross-taxa Compatibility hold',
);

console.log('knowledge completion batch 85 PASS: Thor amboinensis closes on exact-species peer-reviewed host feeding + marine host/crevice ecology while natural aggregation remains non-prescriptive and legacy numeric husbandry stays unpromoted');
