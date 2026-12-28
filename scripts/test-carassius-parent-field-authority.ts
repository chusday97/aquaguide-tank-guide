import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity, hasFullGenericCompatibilityInheritance } from '../src/data/catalogCanonicalIdentity';
import { getReviewedSpeciesKnowledgeByBaseScientificName, getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';

const base = getReviewedSpeciesKnowledgeByBaseScientificName('Carassius auratus');
assert.ok(base);
assert.equal(base!.environment?.evidence.reviewStatus, 'reviewed');
assert.equal(base!.environment?.evidence.confidence, 'verified');
assert.equal(base!.environment?.waterType, 'freshwater');
assert.equal(base!.environment?.temperatureRangeC, undefined, 'wide ecological/husbandry ranges must not be collapsed into one universal parent temperature target');
assert.equal(base!.environment?.phRange, undefined, 'source disagreement and ecology-vs-husbandry scope must not be collapsed into one parent pH target');

assert.equal(base!.spaceAndGrowth?.evidence.reviewStatus, 'reviewed');
assert.equal(base!.spaceAndGrowth?.minVolumeLiters, undefined, 'RSPCA/OATA minimum-volume disagreement must stay visible instead of becoming one hard parent threshold');
assert.equal(base!.spaceAndGrowth?.minTankLengthCm, undefined);
assert.match(base!.spaceAndGrowth?.spaceNotes?.join(' ') ?? '', /品系|variet|成年体型|游动能力/i);

assert.equal(base!.socialBehavior?.evidence.reviewStatus, 'reviewed');
assert.equal(base!.socialBehavior?.mode, 'shoal');
assert.equal(base!.socialBehavior?.minimumGroupSize, undefined, 'shoaling evidence does not establish a universal hard minimum group size');
assert.equal(base!.socialBehavior?.recommendedGroupSize, undefined);

for (const sourceId of ['usgs-carassius-auratus-ecology','rspca-goldfish-care','oata-common-goldfish-care','oata-fancy-goldfish-care']) {
  assert.ok(base!.environment?.evidence.sourceIds.includes(sourceId), sourceId);
}
assert.ok(base!.socialBehavior?.evidence.sourceIds.includes('goldfish-shoaling-physbeh-2004'));

const redGoldfish = fishData.find(item => item.id === 'sp_0162');
assert.ok(redGoldfish);
assert.equal(getCatalogCanonicalIdentity('sp_0162')?.registrySource, 'reviewed_color_morph_taxon_policy');
assert.equal(hasFullGenericCompatibilityInheritance('sp_0162'), true);
const redRuntime = getReviewedSpeciesKnowledgeForFish(redGoldfish!);
assert.equal(redRuntime?.environment?.evidence.confidence, 'verified');
assert.equal(redRuntime?.spaceAndGrowth?.evidence.confidence, 'verified');
assert.equal(redRuntime?.socialBehavior?.evidence.confidence, 'verified');
assert.ok(redRuntime?.environment?.evidence.sourceIds.includes('rspca-goldfish-care'));

for (const id of ['sp_0063','sp_0066','sp_0067','sp_0068','sp_0149','sp_0180','sp_0348','sp_0349','sp_0351','sp_0386']) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  assert.equal(getCatalogCanonicalIdentity(id)?.registrySource, 'reviewed_variant_field_policy', id);
  assert.equal(hasFullGenericCompatibilityInheritance(id), false, id);
  const runtime = getReviewedSpeciesKnowledgeForFish(fish!);
  assert.notEqual(runtime?.environment?.evidence.sourceIds.includes('rspca-goldfish-care'), true, id + ' must not inherit the full parent Knowledge through a partial morphology policy');
  assert.notEqual(runtime?.spaceAndGrowth?.evidence.sourceIds.includes('oata-fancy-goldfish-care'), true, id + ' must keep space object-scoped');
}

console.log('Carassius parent-field authority PASS: conservative parent environment/space/social facts are reviewed; full color morph may inherit them while selectively-bred morphology variants stay field-scoped');
