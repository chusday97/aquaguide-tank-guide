import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

assert.ok(phase2AuthorityBatchCount >= 94);

const sourceIds = [
  'batch33-worms-entacmaea-quadricolor',
  'zootaxa-entacmaea-quadricolor-2024',
  'oregon-aquarium-entacmaea-quadricolor',
  'aquaculture-research-entacmaea-quadricolor-2022',
  'systematic-biology-entacmaea-quadricolor-complex-2026',
] as const;
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[3])?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(sourceIds[4])?.sourceType, 'peer_reviewed');

const fish = fishData.find(item => item.id === 'sp_0192');
assert.ok(fish);
assert.equal(fish!.scientificName, 'Entacmaea quadricolor');
assert.equal(fish!.category, '珊瑚/海水无脊椎');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge);
assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 24-27C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');
assert.ok(knowledge!.environment?.notes?.some(note => /裂隙|孔洞|硬质/.test(note)));
assert.ok(knowledge!.environment?.notes?.some(note => /cryptic|lineage|species/.test(note)));

assert.equal(knowledge!.socialBehavior?.mode, 'variable');
assert.equal(knowledge!.socialBehavior?.territoriality, 'unknown');
assert.match(knowledge!.socialBehavior?.summary ?? '', /独居|克隆聚集|variable/);

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 240L must not become reviewed anemone space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.substrateNotes?.some(note => /硬质|裂隙|沙/.test(note)));
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /400 mm|口盘|克隆/.test(note)));

assert.equal(getBestPhase2AuthorityField('sp_0192', 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0192', 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0192', 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /光合|异养/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /虫黄藻|直接摄食|异养/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://doi.org/10.1111/are.15786');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
assert.equal(fish!.feedingProfile?.needsReview, false);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed space must block legacy 240L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 24-27C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes('sp_0192'),
  'Knowledge enrichment must not remove the existing sea-anemone Compatibility domain hold',
);

for (const variantId of ['sp_0370', 'sp_0401'] as const) {
  const variant = fishData.find(item => item.id === variantId);
  assert.ok(variant);
  assert.equal(
    getReviewedSpeciesKnowledgeForFish(variant!),
    undefined,
    `${variantId} remains completion-only/variant-review and must not auto-inherit Batch94 base authority`,
  );
  assert.equal(variant!.feedingProfile?.needsReview, true, `${variantId} feeding must not be silently repaired`);
}

console.log('knowledge completion batch 94 PASS: Entacmaea quadricolor nominal base authority replaces Google/template feeding, preserves hard-reef/variable-growth semantics and Compatibility hold, blocks legacy numeric husbandry, and does not leak into Red/Rose variants');
