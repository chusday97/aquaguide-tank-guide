import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority, getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';

assert.ok(phase2AuthorityBatchCount >= 67);
const authority = getPhase2Authority('sp_0047');
assert.equal(getBestPhase2AuthorityField('sp_0047', 'feeding')?.status, 'reviewed_supported');
assert.equal(authority?.feeding?.status, 'reviewed_supported');
assert.ok(authority?.feeding?.factEvidence.includes('bottom'));
assert.ok(getKnowledgeSource('batch18-fishbase-tachysurus-fulvidraco'));

const fish = fishData.find(item => item.id === 'sp_0047');
assert.ok(fish);
assert.equal(fish!.feedingProfile?.dietType, 'Carnivore');
assert.equal(fish!.feedingProfile?.feedingType, '肉食性（底栖动物食性）');
assert.equal(fish!.feedingProfile?.feedingLayer, '底层');
assert.deepEqual(fish!.feedingProfile?.sourceFields, ['Diet', 'Feeding_Type', 'Feeding_Layer']);
assert.equal(fish!.feedingProfile?.needsReview, true);
assert.ok(fish!.feedingProfile?.sourceUrl && !fish!.feedingProfile!.sourceUrl!.includes('google.com/search'));
assert.match(fish!.feedingProfile?.reviewReason ?? '', /频率|份量|配方/);

console.log('knowledge completion batch 67 feeding authority PASS: Pseudobagrus/Tachysurus fulvidraco direct diet + bottom-feeding evidence');
