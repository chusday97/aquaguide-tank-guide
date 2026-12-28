import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

const ids = ['sp_0113','sp_0106','sp_0134','sp_0458','sp_0135','sp_0111','sp_0060','sp_0136','sp_0061','sp_0137'] as const;
assert.ok(phase2AuthorityBatchCount >= 71);

for (const id of ids) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing Batch71 catalog object ' + id);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.equal(knowledge?.environment?.evidence.reviewStatus, 'reviewed', id + ' environment must be reviewed');
  assert.notEqual(knowledge?.environment?.evidence.confidence, 'unknown', id + ' environment must be supported');
  assert.equal(knowledge?.spaceAndGrowth?.evidence.reviewStatus, 'reviewed', id + ' space must be reviewed');
  assert.notEqual(knowledge?.spaceAndGrowth?.evidence.confidence, 'unknown', id + ' space must be supported');
  assert.equal(knowledge?.socialBehavior?.evidence.reviewStatus, 'reviewed', id + ' untouched social field must have an explicit reviewed boundary');
  assert.equal(knowledge?.socialBehavior?.evidence.confidence, 'unknown', id + ' Batch71 must not promote new social facts');
  assert.equal(getBestPhase2AuthorityField(id, 'feeding')?.status, 'reviewed_supported', id + ' feeding must be supported');
  assert.ok(fish!.feedingProfile?.sourceUrl && !fish!.feedingProfile!.sourceUrl!.includes('google.com/search'), id + ' feeding source must be stable');
  assert.equal(fish!.feedingProfile?.feedingFrequency, undefined, id + ' fixed frequency must stay unreviewed');
  assert.equal(fish!.feedingProfile?.portionRule, undefined, id + ' portion rule must stay unreviewed');
  assert.equal(fish!.feedingProfile?.feedingLayer, undefined, id + ' generic feeding layer must stay unreviewed');
  assert.equal(fish!.feedingProfile?.avoidFoods, undefined, id + ' generic avoid-food rule must stay unreviewed');
}

for (const sourceId of [
  'seriouslyfish-epiplatys-annulatus',
  'seriouslyfish-erpetoichthys-calabaricus',
  'seriouslyfish-iriatherina-werneri',
  'seriouslyfish-kryptopterus-vitreolus',
  'seriouslyfish-pseudomugil-furcatus',
  'seriouslyfish-sawbwa-resplendens',
  'seriouslyfish-sphaerichthys-osphromenoides',
  'seriouslyfish-semaprochilodus-insignis',
]) {
  assert.equal(getKnowledgeSource(sourceId)?.reviewStatus, 'reviewed', 'missing reviewed source ' + sourceId);
}

assert.equal(buildSpeciesKnowledgeProfile(fishData.find(x => x.id === 'sp_0106')!).facts.minVolumeLiters, 540);
assert.deepEqual(buildSpeciesKnowledgeProfile(fishData.find(x => x.id === 'sp_0060')!).facts.temperatureRange, { min: 26, max: 31 });
assert.equal(fishData.find(x => x.id === 'sp_0060')?.feedingProfile?.dietType, 'Carnivore');
assert.equal(fishData.find(x => x.id === 'sp_0061')?.feedingProfile?.dietType, 'Omnivore');

for (const [a,b] of [['sp_0060','sp_0136'],['sp_0061','sp_0137']] as const) {
  assert.deepEqual(
    getBestPhase2AuthorityField(a, 'feeding')?.citationIds,
    getBestPhase2AuthorityField(b, 'feeding')?.citationIds,
    a + '/' + b + ' exact-identity duplicate objects should share the same reviewed research source explicitly',
  );
}

console.log('knowledge completion batch 71 freshwater multi-field PASS: 8 exact identities / 10 catalog objects close feeding+environment+space without schedule/layer leakage');
