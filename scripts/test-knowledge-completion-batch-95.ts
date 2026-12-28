import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

assert.ok(phase2AuthorityBatchCount >= 95);

const sourceIds = [
  'batch34-worms-protula-bispiralis',
  'zootaxa-protula-bispiralis-2012',
  'afcd-protula-bispiralis',
  'sealifebase-protula-bispiralis',
] as const;
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'government');
assert.equal(getKnowledgeSource(sourceIds[3])?.sourceType, 'professional_association');

const fish = fishData.find(item => item.id === 'sp_0194');
assert.ok(fish);
assert.equal(fish!.scientificName, 'Protula bispiralis');
assert.equal(fish!.category, '珊瑚/海水无脊椎');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge);
assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 23-26C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');
assert.ok(knowledge!.environment?.notes?.some(note => /岩缝|珊瑚礁|marine|reef/.test(note)));

assert.equal(knowledge!.socialBehavior?.mode, 'solitary');
assert.equal(knowledge!.socialBehavior?.territoriality, 'unknown');
assert.match(knowledge!.socialBehavior?.summary ?? '', /独居|Peaceful|Aggressive/);

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 80L must not become reviewed tube-worm space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.substrateNotes?.some(note => /岩缝|钙质管|管栖/.test(note)));
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /20 cm|80 L|羽冠/.test(note)));

assert.equal(getBestPhase2AuthorityField('sp_0194', 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0194', 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0194', 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /悬浮|滤食/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /悬浮|微小|羽冠|颗粒/);
assert.doesNotMatch(fish!.feedingProfile?.recommendedFoods ?? '', /光照\+|强光|珊瑚粮/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://www.afcd.gov.hk/english/conservation/con_mar/con_mar_cor/con_mar_cor_hkcaml/corals_platy.html');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
assert.equal(fish!.feedingProfile?.needsReview, false);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed space must block legacy 80L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 23-26C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes('sp_0194'),
  'Knowledge enrichment must not remove the existing marine-invertebrate Compatibility domain hold',
);

console.log('knowledge completion batch 95 PASS: Protula bispiralis exact authority replaces Google/coral-template feeding, removes false light-as-food implication, preserves solitary calcareous-tube semantics and Compatibility hold, and blocks legacy numeric husbandry');
