import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getBestPhase2AuthorityField, phase2AuthorityBatchCount } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { resolveSpeciesFeedingPresentation } from '../src/modules/knowledge/speciesFeedingPresentation';
import { getSpeciesFeedingTaxonBridgeAuthority } from '../src/modules/knowledge/speciesFeedingTaxonBridge';

const byId = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id);
  return fish!;
};

assert.ok(phase2AuthorityBatchCount >= 99);
assert.equal(getBestPhase2AuthorityField('sp_0116','feeding')?.status, 'reviewed_supported');
assert.equal(getBestPhase2AuthorityField('sp_0214','feeding')?.status, 'reviewed_supported');

const inheritedIds = ['sp_0242','sp_0284','sp_0338','sp_0408','sp_0224','sp_0258','sp_0156','sp_0445'] as const;
for (const id of inheritedIds) {
  const presentation = resolveSpeciesFeedingPresentation(byId(id));
  assert.equal(presentation?.mode, 'inherited', id);
  assert.equal(presentation?.status, 'inherited_reviewed', id);
  assert.ok(presentation?.feedingType || presentation?.recommendedFoods, id);
  assert.equal(presentation?.feedingFrequency, undefined, id);
  assert.equal(presentation?.portionRule, undefined, id);
  assert.equal(presentation?.feedingLayer, undefined, id);
}

assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0242'))?.sourceIds.includes('batch19-fishbase-scleropages-formosus'));
assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0284'))?.sourceIds.includes('batch19-fishbase-scleropages-formosus'));
assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0338'))?.sourceIds.includes('wave05-seriouslyfish-pelvicachromis-pulcher'));
assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0408'))?.sourceIds.includes('batch19-fishbase-scleropages-formosus'));
assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0224'))?.sourceIds.includes('northern-snakehead-usgs-diet-2012'));
assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0258'))?.sourceIds.includes('seriouslyfish-betta-splendens'));
assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0156'))?.sourceIds.includes('seriouslyfish-trichopodus-trichopterus'));
assert.ok(resolveSpeciesFeedingPresentation(byId('sp_0445'))?.sourceIds.includes('seriouslyfish-trichopodus-trichopterus'));

assert.ok(getSpeciesFeedingTaxonBridgeAuthority('sp_0408','Scleropages formosus'));
assert.ok(getSpeciesFeedingTaxonBridgeAuthority('sp_0224','Channa argus'));
assert.ok(getSpeciesFeedingTaxonBridgeAuthority('sp_0258','Betta splendens'));
assert.ok(getSpeciesFeedingTaxonBridgeAuthority('sp_0156','Trichopodus trichopterus'));
assert.ok(getSpeciesFeedingTaxonBridgeAuthority('sp_0445','Trichopodus trichopterus'));
assert.equal(getSpeciesFeedingTaxonBridgeAuthority('sp_0065','Carassius auratus'), undefined, 'Butterfly Tail remains explicitly object-specific for trophic fields');

// A taxon feeding bridge may supersede only a variant-specific feeding ceiling.
// It must not weaken a true species-level terminal feeding ceiling.
assert.equal(resolveSpeciesFeedingPresentation(byId('sp_0046')), null, 'species_feeding_not_established remains a hard terminal ceiling');

console.log('knowledge completion batch 99 PASS: two explicit parent feeding authorities plus five taxon-bridge eligibilities resolve nine parent-feeding gaps while Butterfly Tail remains object-specific/fail-closed');
