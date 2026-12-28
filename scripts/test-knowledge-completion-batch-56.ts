import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getPhase2Authority, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';

assert.ok(phase2AuthorityBatchCount >= 56);
const gymnotus = fishData.find(item => item.id === 'sp_0120')!;
assert.equal(getPhase2Authority('sp_0120')?.feeding?.status, 'reviewed_supported');
assert.equal(gymnotus.feedingProfile?.dietType, 'Omnivore');
assert.deepEqual(gymnotus.feedingProfile?.sourceFields, ['Diet','Feeding_Type','Recommended_Foods','Avoid_Foods']);
const gymnotusKnowledge = getReviewedSpeciesKnowledgeForFish(gymnotus);
assert.equal(gymnotusKnowledge?.socialBehavior?.predationRisk, 'high', 'feeding classification must not weaken the independent reviewed predation authority');

const golden = fishData.find(item => item.id === 'sp_0362')!;
const goldenKnowledge = getReviewedSpeciesKnowledgeForFish(golden);
assert.equal(goldenKnowledge?.spaceAndGrowth?.minTankLengthCm, 60);
assert.equal(goldenKnowledge?.spaceAndGrowth?.minVolumeLiters, 68);
assert.equal(goldenKnowledge?.spaceAndGrowth?.evidence.reviewStatus, 'reviewed');
assert.ok(goldenKnowledge?.spaceAndGrowth?.evidence.sourceIds.includes('wave30-seriouslyfish-hemigrammus-rodwayi'));

console.log('knowledge completion batch 56 PASS: Gymnotus feeding and Hemigrammus rodwayi space authority close the final active decision-field research gaps');
