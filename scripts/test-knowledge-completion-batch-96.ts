import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { compatibilityUnifiedNextWave } from '../src/data/compatibilityNextWaveBatch';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0195','sp_0326','sp_0328','sp_0331','sp_0369','sp_0025','sp_0186'] as const;
const invertebrateIds = new Set(['sp_0195','sp_0326','sp_0328','sp_0331','sp_0369']);
const domainBoundaryHoldSpeciesIds = new Set<string>(compatibilityUnifiedNextWave.domainBoundaryHoldSpeciesIds);
assert.ok(phase2AuthorityBatchCount >= 96);

for (const sourceId of [
  'sealifebase-astropecten-polyacanthus',
  'coraltraits-trachyphyllia-geoffroyi',
  'corals-world-trachyphyllia-geoffroyi',
  'sealifebase-fromia-milleporella',
  'churaumi-tubastraea-faulkneri',
  'coraltraits-micromussa-lordhowensis',
]) {
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', sourceId);
}

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.ok(knowledge, `${id} must receive direct Batch96 Knowledge`);
  assert.equal(knowledge!.environment?.waterType, 'saltwater', id);
  assert.equal(knowledge!.environment?.temperatureRangeC, undefined, `${id} legacy temperature must not be promoted`);
  assert.equal(knowledge!.environment?.phRange, undefined, `${id} legacy pH must not be promoted`);
  assert.equal(knowledge!.spaceAndGrowth?.minVolumeLiters, undefined, `${id} legacy volume must not be promoted`);
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id);
  assert.equal(getBestPhase2AuthorityField(id, 'environment')?.status, 'reviewed_supported', id);
  assert.equal(getBestPhase2AuthorityField(id, 'care')?.status, 'reviewed_unknown', id);

  assert.ok(fish!.feedingProfile, id);
  assert.equal(fish!.feedingProfile?.needsReview, false, id);
  assert.doesNotMatch(fish!.feedingProfile?.sourceUrl ?? '', /google\.com\/search/, id);
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, `${id} no invented fixed schedule`);
  assert.equal(fish!.feedingProfile?.portionRule, undefined, `${id} no invented portion rule`);
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, `${id} no fish-style feeding layer`);
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, `${id} no generic avoid-food list`);

  const profile = buildSpeciesKnowledgeProfile(fish!);
  assert.equal(profile.facts.temperatureRange, undefined, `${id} reviewed environment blocks legacy temperature fallback`);
  assert.equal(profile.facts.phRange, undefined, `${id} reviewed environment blocks legacy pH fallback`);
  assert.equal(profile.facts.minVolumeLiters, undefined, `${id} reviewed space blocks legacy volume fallback`);

  if (invertebrateIds.has(id)) {
    assert.ok(domainBoundaryHoldSpeciesIds.has(id), `${id} marine-invertebrate Compatibility hold must remain`);
  } else {
    assert.equal(domainBoundaryHoldSpeciesIds.has(id), false, `${id} fish must not gain an invertebrate domain hold`);
  }
}

assert.match(fishData.find(x => x.id === 'sp_0195')!.feedingProfile?.recommendedFoods ?? '', /双壳|腹足|无脊椎/);
assert.match(fishData.find(x => x.id === 'sp_0326')!.feedingProfile?.feedingType ?? '', /光合共生/);
assert.match(fishData.find(x => x.id === 'sp_0328')!.feedingProfile?.feedingType ?? '', /底质膜|沉积/);
assert.match(fishData.find(x => x.id === 'sp_0331')!.feedingProfile?.feedingType ?? '', /非光合|动物浮游/);
assert.doesNotMatch(fishData.find(x => x.id === 'sp_0331')!.feedingProfile?.specialNotes ?? '', /必须手动喂食|否则会饿死/);
assert.match(fishData.find(x => x.id === 'sp_0369')!.feedingProfile?.feedingType ?? '', /光合共生/);
assert.match(fishData.find(x => x.id === 'sp_0025')!.feedingProfile?.recommendedFoods ?? '', /底栖|浮游|甲壳/);
assert.equal(getReviewedSpeciesKnowledgeForFish(fishData.find(x => x.id === 'sp_0025')!)?.spaceAndGrowth?.adultLengthCm?.max, 8.6);
assert.equal(getReviewedSpeciesKnowledgeForFish(fishData.find(x => x.id === 'sp_0025')!)?.socialBehavior?.mode, 'group');
assert.match(fishData.find(x => x.id === 'sp_0186')!.feedingProfile?.recommendedFoods ?? '', /多毛类|海葵|珊瑚水螅|藻类/);
assert.equal(getReviewedSpeciesKnowledgeForFish(fishData.find(x => x.id === 'sp_0186')!)?.spaceAndGrowth?.adultLengthCm?.max, 25);
assert.equal(getReviewedSpeciesKnowledgeForFish(fishData.find(x => x.id === 'sp_0186')!)?.socialBehavior?.mode, 'variable');

console.log('knowledge completion batch 96 PASS: seven remaining source-replacement targets use independent exact-species provenance in one bulk authority batch; Google/template feeding is removed without cross-species fact projection or Compatibility scope changes');
