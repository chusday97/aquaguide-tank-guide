import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0193', 'sp_0333'] as const;
const sourceIds = [
  'worms-stichodactyla-haddoni',
  'zootaxa-stichodactyla-haddoni-2024',
  'nparks-stichodactyla-haddoni',
  'oregon-aquarium-stichodactyla-haddoni',
] as const;

assert.ok(phase2AuthorityBatchCount >= 92);
assert.equal(getKnowledgeSource(sourceIds[0])?.sourceType, 'professional_association');
assert.equal(getKnowledgeSource(sourceIds[1])?.sourceType, 'peer_reviewed');
assert.equal(getKnowledgeSource(sourceIds[2])?.sourceType, 'government');
assert.equal(getKnowledgeSource(sourceIds[3])?.sourceType, 'professional_association');

const fishById = new Map(fishData.map(item => [item.id, item]));
for (const id of ids) {
  const fish = fishById.get(id);
  assert.ok(fish, `missing ${id}`);
  assert.equal(fish!.scientificName, 'Stichodactyla haddoni');

  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(knowledge, `missing reviewed knowledge for ${id}`);
  assert.equal(knowledge!.environment?.waterType, 'saltwater');
  assert.deepEqual(knowledge!.environment?.waterTypes, ['saltwater']);
  assert.equal(knowledge!.environment?.temperatureRangeC, undefined, 'legacy 24-27C must not be promoted');
  assert.equal(knowledge!.environment?.phRange, undefined, 'legacy pH 8.1-8.4 must not be promoted');
  assert.ok(knowledge!.environment?.notes?.some(note => /蓝色|颜色|沙地|海草/.test(note)));

  assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, 'legacy 400L must not become reviewed anemone space');
  assert.equal(knowledge!.spaceAndGrowth?.minTankLengthCm, undefined);
  assert.ok(knowledge!.spaceAndGrowth?.substrateNotes?.some(note => /沙|足盘|沉积物/.test(note)));
  assert.ok(knowledge!.spaceAndGrowth?.spaceNotes?.some(note => /80 cm|95 cm|口盘|展开/.test(note)));

  assert.equal(knowledge!.socialBehavior?.mode, 'solitary');
  assert.equal(knowledge!.socialBehavior?.territoriality, 'unknown');
  assert.match(knowledge!.socialBehavior?.summary ?? '', /不形成聚集|捕食|小鱼|蟹/);

  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported');
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown');

  assert.match(fish!.feedingProfile?.feedingType ?? '', /光合|捕食/);
  assert.match(fish!.feedingProfile?.recommendedFoods ?? '', /虫黄藻|小型|幼鱼/);
  assert.equal(fish!.feedingProfile?.sourceUrl, 'https://biodiversitysg.nparks.gov.sg/our-biodiversity/marine-invertebrates/corals-sea-anemones/haddons-carpet-anemone/');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined);
  assert.equal(fish!.feedingProfile?.portionRule, undefined);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined);
  assert.equal(fish!.feedingProfile?.needsReview, false);

  const profile = buildSpeciesKnowledgeProfile(fish!);
  assert.equal(profile.facts.minVolumeLiters, undefined, 'reviewed anemone space must block legacy 400L fallback');
  assert.equal(profile.facts.temperatureRange, undefined, 'reviewed environment must block legacy 24-27C fallback');
  assert.equal(profile.facts.phRange, undefined, 'reviewed environment must block legacy pH fallback');

  assert.ok(
    compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds.includes(id),
    `Knowledge enrichment must not remove the anemone Compatibility domain hold for ${id}`,
  );
}

const blue = fishById.get('sp_0333')!;
const generic = fishById.get('sp_0193')!;
assert.equal(blue.scientificName, generic.scientificName, 'blue trade morph and generic catalog object must remain the same accepted species identity');
assert.notEqual(blue.name, generic.name, 'catalog display names remain distinct; shared research does not merge objects');

console.log('knowledge completion batch 92 PASS: both Stichodactyla haddoni catalog objects close on one proven exact-species evidence set; blue is treated as intraspecific color variation, natural solitary/sand-dwelling ecology is retained, and legacy numeric/template husbandry stays unpromoted');
