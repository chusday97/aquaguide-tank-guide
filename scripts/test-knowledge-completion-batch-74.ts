import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getKnowledgeEvidenceCeiling } from '../src/data/knowledgeEvidenceCeilings';
import { phase2Batch74Authority } from '../src/modules/knowledge/phase2Batch74Authority';

assert.ok(phase2AuthorityBatchCount >= 74);

const fangiFish = fishData.find(item => item.id === 'sp_0039');
assert.ok(fangiFish);
assert.equal(fangiFish!.scientificName, 'Pseudogastromyzon fangi', 'Batch74 must not silently perform a broad catalog taxonomy migration');
const fangi = getReviewedSpeciesKnowledgeForFish(fangiFish!);
assert.equal(fangi?.environment?.waterType, 'freshwater');
assert.deepEqual(fangi?.environment?.temperatureRangeC, { min: 20, max: 23.8 });
assert.deepEqual(fangi?.environment?.phRange, { min: 7, max: 8 });
assert.deepEqual(fangi?.spaceAndGrowth?.adultLengthCm, { max: 10, measurement: 'TL' });
assert.equal(fangi?.spaceAndGrowth?.minVolumeLiters, undefined, 'stream ecology/body size must not invent minimum liters');
assert.equal(getBestPhase2AuthorityField('sp_0039', 'feeding')?.status, 'reviewed_supported');
assert.equal(fangiFish!.feedingProfile?.dietType, 'Omnivore');
assert.ok(fangiFish!.feedingProfile?.sourceUrl?.includes('loaches.com/species-index/pseudogastromyzon-fangi'));
assert.equal(fangiFish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(fangiFish!.feedingProfile?.portionRule, undefined);
assert.equal(fangiFish!.feedingProfile?.feedingLayer, undefined);
assert.equal(fangiFish!.feedingProfile?.avoidFoods, undefined);
assert.equal(getKnowledgeSource('eschmeyer-labigastromyzon-fangi-2026')?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource('wiley-labigastromyzon-taxonomic-revision-2024')?.reviewStatus, 'reviewed');
assert.equal(getKnowledgeSource('loaches-online-pseudogastromyzon-fangi')?.reviewStatus, 'reviewed');

const aphyFish = fishData.find(item => item.id === 'sp_0046');
assert.ok(aphyFish);
const aphy = getReviewedSpeciesKnowledgeForFish(aphyFish!);
assert.equal(aphy?.environment?.waterType, 'freshwater');
assert.deepEqual(aphy?.environment?.temperatureRangeC, { min: 19, max: 25 });
assert.equal(aphy?.environment?.phRange, undefined, 'unsupported aquarium pH must remain absent');
assert.deepEqual(aphy?.spaceAndGrowth?.adultLengthCm, { max: 6, measurement: 'TL' });
assert.equal(aphy?.spaceAndGrowth?.minVolumeLiters, undefined, 'body size must not invent minimum liters');
assert.equal(getBestPhase2AuthorityField('sp_0046', 'feeding')?.status, 'reviewed_unknown', 'adult diet must remain reviewed_unknown');
assert.equal(aphyFish!.feedingProfile?.dietType, undefined, 'presumed omnivory must not become a positive diet classification');
assert.match(aphyFish!.feedingProfile?.feedingType ?? '', /未明确/);
assert.match(aphyFish!.feedingProfile?.recommendedFoods ?? '', /暂无直接证据/);
assert.ok(aphyFish!.feedingProfile?.sourceUrl?.includes('knsk-osaka.jp'));
assert.equal(aphyFish!.feedingProfile?.feedingFrequency, undefined);
assert.equal(aphyFish!.feedingProfile?.portionRule, undefined);
assert.equal(aphyFish!.feedingProfile?.feedingLayer, undefined);
assert.equal(aphyFish!.feedingProfile?.avoidFoods, undefined);

const feedingCeiling = getKnowledgeEvidenceCeiling('sp_0046', 'feeding');
assert.equal(feedingCeiling?.code, 'species_feeding_not_established');
assert.equal(feedingCeiling?.researchDisposition, 'terminal_unknown_hold');
assert.ok(feedingCeiling?.sourceIds.includes('osaka-aphyocypris-chinensis-ecology'));
assert.ok(feedingCeiling?.sourceIds.includes('jstage-aphyocypris-chinensis-juvenile-feeding-2009'));

const aphyRuntime = buildSpeciesKnowledgeProfile(aphyFish!);
assert.deepEqual(aphyRuntime.facts.temperatureRange, { min: 19, max: 25 });
assert.equal(aphyRuntime.facts.phRange, undefined);
assert.equal(aphyRuntime.facts.minVolumeLiters, undefined);

assert.equal(phase2Batch74Authority.sp_0473, undefined, 'Batch74 itself must not promote Nannostomus before the later source-conflict adjudication');

console.log('knowledge completion batch 74 PASS: sp_0039 closed through reviewed taxonomy bridge; sp_0046 adult feeding terminal-unknown without fabricated diet');
