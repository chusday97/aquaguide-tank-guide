import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity, hasFullGenericCompatibilityInheritance } from '../src/data/catalogCanonicalIdentity';
import { getReviewedSpeciesKnowledgeByBaseScientificName, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

for (const sourceId of ['fishbase-trichopodus-trichopterus','seriouslyfish-trichopodus-trichopterus']) {
  const source = getKnowledgeSource(sourceId);
  assert.ok(source, sourceId);
  assert.equal(source!.reviewStatus, 'reviewed', sourceId);
}

const base = getReviewedSpeciesKnowledgeByBaseScientificName('Trichopodus trichopterus');
assert.ok(base);
assert.equal(base!.environment?.waterType, 'freshwater');
assert.equal(base!.environment?.evidence.confidence, 'verified');
assert.equal(base!.environment?.temperatureRangeC, undefined, 'FishBase and Seriously Fish temperature guidance differs; do not invent one merged universal range');
assert.equal(base!.environment?.phRange, undefined, 'reviewed source ranges differ; do not collapse them into a hard parent pH target');
assert.equal(base!.spaceAndGrowth?.adultLengthCm?.max, 15);
assert.equal(base!.spaceAndGrowth?.adultLengthCm?.measurement, 'SL');
assert.equal(base!.spaceAndGrowth?.minTankLengthCm, undefined, '90 cm vs 100 cm source guidance must remain explicit rather than become a fake single threshold');
assert.equal(base!.spaceAndGrowth?.minVolumeLiters, undefined);
assert.equal(base!.socialBehavior?.mode, 'variable');
assert.equal(base!.socialBehavior?.territoriality, 'medium');
assert.equal(base!.socialBehavior?.minimumGroupSize, undefined);
assert.match(base!.socialBehavior?.summary ?? '', /雄鱼|领地|繁殖期/);

const blue = fishData.find(item => item.id === 'sp_0445');
assert.ok(blue);
assert.equal(getCatalogCanonicalIdentity('sp_0445')?.registrySource, 'reviewed_color_morph_taxon_policy');
assert.equal(hasFullGenericCompatibilityInheritance('sp_0445'), true);
const blueRuntime = getReviewedSpeciesKnowledgeForFish(blue!);
assert.equal(blueRuntime?.environment?.evidence.confidence, 'verified');
assert.equal(blueRuntime?.spaceAndGrowth?.evidence.confidence, 'verified');
assert.equal(blueRuntime?.socialBehavior?.evidence.confidence, 'verified');
assert.ok(blueRuntime?.environment?.evidence.sourceIds.includes('fishbase-trichopodus-trichopterus'));

const platinum = fishData.find(item => item.id === 'sp_0156');
assert.ok(platinum);
assert.equal(getCatalogCanonicalIdentity('sp_0156')?.registrySource, 'reviewed_color_morph_taxon_policy');
assert.equal(hasFullGenericCompatibilityInheritance('sp_0156'), true);
const platinumRuntime = getReviewedSpeciesKnowledgeForFish(platinum!);
assert.equal(platinumRuntime?.environment?.evidence.confidence, 'verified');
assert.equal(platinumRuntime?.spaceAndGrowth?.evidence.confidence, 'verified');
assert.equal(platinumRuntime?.socialBehavior?.evidence.confidence, 'verified');
assert.notEqual(platinumRuntime, base, 'existing exact-object verified Platinum authority must stay higher precedence than the newly-added base profile');

console.log('Trichopodus parent-field authority PASS: conservative exact-species base authority is reviewed; Blue may inherit it while existing Platinum direct verified authority remains higher precedence');
