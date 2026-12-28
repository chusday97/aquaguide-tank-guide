import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { catalogIdentityBoundaries, getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

assert.ok(phase2AuthorityBatchCount >= 93);

const sourceIds = [
  'batch24-worms-stichodactyla-gigantea',
  'zootaxa-stichodactyla-gigantea-2024',
  'churaumi-stichodactyla-gigantea',
  'cmfri-stichodactyla-gigantea',
  'ased-stichodactyla-gigantea-kosrae-2016',
] as const;
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[3])?.sourceType, 'government');
assert.equal(getKnowledgeSource(sourceIds[4])?.sourceType, 'peer_reviewed');

const fish = fishData.find(item => item.id === 'sp_0334');
assert.ok(fish);
assert.equal(fish!.scientificName, 'Stichodactyla gigantea');
assert.equal(fish!.category, '珊瑚/海水无脊椎');

assert.equal(catalogIdentityBoundaries.sp_0334?.code, 'catalog_object_type_mismatch', 'historical mismatch remains auditable');
assert.equal(getCatalogIdentityBoundary('sp_0334'), undefined, 'corrected sea-anemone classification must supersede the historical mismatch at runtime');

const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
assert.ok(knowledge);
assert.equal(knowledge!.environment?.waterType, 'saltwater');
assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 24-27C must not be promoted');
assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');
assert.ok(knowledge!.environment?.notes?.some(note => /沙|海草|硬底/.test(note)));

assert.equal(knowledge!.socialBehavior?.mode, 'solitary');
assert.equal(knowledge!.socialBehavior?.territoriality, 'unknown');
assert.match(knowledge!.socialBehavior?.summary ?? '', /独居|海胆|蟹|虾|小鱼/);

assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 480L must not become reviewed anemone space');
assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.ok(knowledge!.spaceAndGrowth?.substrateNotes?.some(note => /沙|足|硬质/.test(note)));
assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /50 cm|口盘|展开/.test(note)));

assert.equal(getBestPhase2AuthorityField('sp_0334', 'feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0334', 'environment')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0334', 'care')?.status, 'reviewed_unknown');

assert.match(fish!.feedingProfile?.feedingType ?? '', /光合|肉食|捕食/);
assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /虫黄藻|海洋|小型|补充/);
assert.equal(fish!.feedingProfile?.sourceUrl, 'https://eprints.cmfri.org.in/14998/');
assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fish!.feedingProfile?.portionRule, undefined);
assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
assert.equal(fish!.feedingProfile?.needsReview, false);

const profile = buildSpeciesKnowledgeProfile(fish!);
assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed space must block legacy 480L fallback');
assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 24-27C fallback');
assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

assert.ok(
  compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes('sp_0334'),
  'Knowledge enrichment must not remove the existing sea-anemone Compatibility domain hold',
);

const greenVariant = fishData.find(item => item.id === 'sp_0402');
assert.ok(greenVariant);
assert.equal(greenVariant!.scientificName, 'Stichodactyla gigantea var. Green');
assert.equal(
  getReviewedSpeciesKnowledgeForFish(greenVariant!),
  undefined,
  'sp_0402 remains completion-only/variant-review and must not auto-inherit Batch93 runtime authority',
);
assert.equal(greenVariant!.feedingProfile?.needsReview, true, 'Batch93 must not silently repair the Green trade variant');

console.log('knowledge completion batch 93 PASS: Stichodactyla gigantea exact authority replaces Google/template feeding, preserves corrected non-fish identity and Compatibility hold, blocks legacy numeric husbandry, and does not leak into sp_0402 Green');
