import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import {
  buildSpeciesDetailHusbandryPresentation,
  classifyReviewedFlowNote,
} from '../src/modules/knowledge/speciesDetailHusbandryPresentation';
import { resolveSpeciesFeedingPresentation } from '../src/modules/knowledge/speciesFeedingPresentation';
import { getKnowledgeEvidenceCeilings } from '../src/data/knowledgeEvidenceCeilings';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getHardscapeProvenance } from '../src/data/hardscapeProvenance';
import { resolveKnowledgeSources } from '../src/modules/knowledge/knowledgeSources';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';

assert.equal(fishData.length, 486, 'full catalog baseline must remain 486 objects');

const presentations = fishData.map(fish => ({
  fish,
  result: buildSpeciesDetailHusbandryPresentation(fish),
}));
assert.equal(presentations.length, 486);
assert.equal(fishData.filter(fish => resolveSpeciesFeedingPresentation(fish)).length, 223, 'the reviewed feeding baseline must remain 223');
for (const fish of fishData) {
  const reviewedFeeding = resolveSpeciesFeedingPresentation(fish);
  if (!reviewedFeeding) continue;
  assert.ok(reviewedFeeding.sourceIds.length > 0, fish.id + ' reviewed feeding record must retain source IDs');
  for (const sourceId of reviewedFeeding.sourceIds) {
    assert.equal(resolveKnowledgeSources([sourceId]).length, 1, fish.id + ' reviewed feeding source ' + sourceId + ' must resolve exactly once');
  }
}
assert.equal(fishData.filter(fish => getLifeType(fish) === 'plant').length, 66, 'plant catalog baseline must remain 66');
assert.equal(fishData.filter(fish => getLifeType(fish) === 'hardscape').length, 11, 'hardscape catalog baseline must remain 11');
for (const { fish, result } of presentations) {
  assert.ok(result.feeding.state, fish.id + ' feeding section must have an explicit state');
  assert.ok(result.habitat.state, fish.id + ' habitat section must have an explicit state');

  if (result.feeding.state === 'supported') {
    assert.ok(result.feeding.tags.length > 0, fish.id + ' supported feeding state needs a category');
    assert.ok(result.feeding.sourceIds.length > 0, fish.id + ' feeding category needs provenance');
    assert.ok(resolveKnowledgeSources(result.feeding.sourceIds).length > 0, fish.id + ' feeding sources must resolve');
    for (const sourceId of result.feeding.sourceIds) {
      assert.equal(resolveKnowledgeSources([sourceId]).length, 1, fish.id + ' feeding source ' + sourceId + ' must resolve exactly once');
    }
    assert.ok(resolveSpeciesFeedingPresentation(fish), fish.id + ' feeding tags must originate in reviewed feeding presentation');
  }

  if (result.habitat.state === 'supported') {
    assert.ok(result.habitat.tags.length > 0 || result.habitat.exceptionalNotes.length > 0, fish.id + ' supported habitat state needs a fact');
    assert.ok(result.habitat.sourceIds.length > 0, fish.id + ' habitat facts need provenance');
    assert.ok(resolveKnowledgeSources(result.habitat.sourceIds).length > 0, fish.id + ' habitat sources must resolve');
    for (const sourceId of result.habitat.sourceIds) {
      assert.equal(resolveKnowledgeSources([sourceId]).length, 1, fish.id + ' habitat source ' + sourceId + ' must resolve exactly once');
    }
  }

  if (result.habitat.state === 'material') {
    assert.equal(getLifeType(fish), 'hardscape');
    assert.ok(getHardscapeProvenance(fish.id)?.sourceIds.length);
    assert.ok(result.habitat.tags.every(tag => tag.context === 'material'));
  }

  if (result.feeding.state === 'not_applicable') {
    assert.ok(['plant', 'hardscape'].includes(getLifeType(fish)));
  }

  assert.ok(
    ['supported', 'reviewed_unknown', 'identity_boundary', 'evidence_ceiling', 'unverified', 'not_applicable'].includes(result.feeding.state),
    fish.id + ' feeding state must be a known explicit state',
  );
  assert.ok(
    ['supported', 'reviewed_unknown', 'identity_boundary', 'evidence_ceiling', 'unverified', 'material'].includes(result.habitat.state),
    fish.id + ' habitat state must be a known explicit state',
  );
  if (result.feeding.state !== 'supported') {
    assert.deepEqual(result.feeding.tags, [], fish.id + ' non-supported feeding states must not emit categories');
  }
  if (result.habitat.state !== 'supported' && result.habitat.state !== 'material') {
    assert.deepEqual(result.habitat.tags, [], fish.id + ' unknown/boundary habitat states must not emit categories');
  }
}

assert.ok(getCatalogIdentityBoundary('sp_0021'));
const identityHold = presentations.find(item => item.fish.id === 'sp_0021')!.result.feeding;
assert.equal(identityHold.state, 'identity_boundary');
assert.deepEqual(identityHold.tags, []);

const identityBoundaryWithoutReviewedFeeding = fishData.filter(fish =>
  getCatalogIdentityBoundary(fish.id)
  && !resolveSpeciesFeedingPresentation(fish)
  && !['plant', 'hardscape'].includes(getLifeType(fish)),
);
for (const fish of identityBoundaryWithoutReviewedFeeding) {
  const result = buildSpeciesDetailHusbandryPresentation(fish).feeding;
  assert.ok(['identity_boundary', 'evidence_ceiling'].includes(result.state), fish.id + ' must remain held at its identity/evidence boundary');
  assert.deepEqual(result.tags, [], fish.id + ' identity boundary must not create feeding categories');
}

const identityBoundaryWithoutHabitatEvidence = fishData.filter(fish => {
  if (!getCatalogIdentityBoundary(fish.id)) return false;
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish);
  const hasReviewed = (evidence?: { reviewStatus?: string; confidence?: string; sourceIds?: string[] }) =>
    evidence?.reviewStatus === 'reviewed' && evidence.confidence !== 'unknown' && (evidence.sourceIds?.length || 0) > 0;
  const hasCeiling = getKnowledgeEvidenceCeilings(fish.id).some(item => item.field === 'environment' || item.field === 'space');
  return !hasCeiling && !hasReviewed(knowledge?.environment?.evidence) && !hasReviewed(knowledge?.spaceAndGrowth?.evidence);
});
for (const fish of identityBoundaryWithoutHabitatEvidence) {
  const result = buildSpeciesDetailHusbandryPresentation(fish).habitat;
  assert.equal(result.state, 'identity_boundary', fish.id + ' must keep unresolved habitat identity separate');
  assert.deepEqual(result.tags, [], fish.id + ' identity boundary must not create habitat categories');
}

const direct = presentations.find(item => item.fish.id === 'sp_0446')!.result.feeding;
assert.equal(direct.state, 'supported');
assert.ok(direct.tags.length > 0);

const inherited = presentations.find(item => item.fish.id === 'sp_0176')!.result.feeding;
assert.equal(inherited.state, 'supported');
assert.ok(inherited.sourceIds.length > 0);

const feedingCeiling = fishData.find(fish => getKnowledgeEvidenceCeilings(fish.id).some(item => item.field === 'feeding'));
assert.ok(feedingCeiling, 'a field-specific feeding ceiling fixture must exist');
const ceilingResult = buildSpeciesDetailHusbandryPresentation(feedingCeiling!);
assert.equal(ceilingResult.feeding.state, 'evidence_ceiling');
assert.deepEqual(ceilingResult.feeding.tags, []);

const plant = presentations.find(item => getLifeType(item.fish) === 'plant')!;
assert.equal(plant.result.feeding.state, 'not_applicable');
assert.deepEqual(plant.result.feeding.tags, []);

const hardscape = presentations.find(item => getLifeType(item.fish) === 'hardscape')!;
assert.equal(hardscape.result.feeding.state, 'not_applicable');
assert.equal(hardscape.result.habitat.state, 'material');
assert.ok(hardscape.result.habitat.tags.length > 0);
const hardscapeCatalog = fishData.filter(fish => getLifeType(fish) === 'hardscape');
for (const fish of hardscapeCatalog) {
  const result = buildSpeciesDetailHusbandryPresentation(fish);
  assert.equal(result.feeding.state, 'not_applicable');
  assert.equal(result.habitat.state, 'material');
  assert.ok(result.habitat.sourceIds.length > 0);
  assert.ok(result.habitat.tags.every(tag => tag.context === 'material'));
}

const coverRequirement = fishData.find(fish => getReviewedSpeciesKnowledgeForFish(fish)?.spaceAndGrowth?.needsCover === true);
assert.ok(coverRequirement);
assert.ok(buildSpeciesDetailHusbandryPresentation(coverRequirement!).habitat.tags.some(tag => tag.key === 'cover'), 'needsCover must not be narrowed to vegetation');
const hidingRequirement = fishData.find(fish => getReviewedSpeciesKnowledgeForFish(fish)?.spaceAndGrowth?.needsHidingPlaces === true);
assert.ok(hidingRequirement);
assert.ok(buildSpeciesDetailHusbandryPresentation(hidingRequirement!).habitat.tags.some(tag => tag.key === 'hiding_places'), 'needsHidingPlaces must not be narrowed to caves or shells');

const morphologySensitiveGoldfishHolds = ['sp_0063', 'sp_0149', 'sp_0180', 'sp_0348', 'sp_0349', 'sp_0351', 'sp_0386'];
for (const id of morphologySensitiveGoldfishHolds) {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, id + ' goldfish hold fixture must exist');
  const space = getReviewedSpeciesKnowledgeForFish(fish!)?.spaceAndGrowth;
  assert.equal(space?.evidence.reviewStatus, 'reviewed', id + ' space evidence must remain reviewed');
  assert.equal(space?.evidence.confidence, 'unknown', id + ' morphology-sensitive space must remain unknown');
  const result = buildSpeciesDetailHusbandryPresentation(fish!);
  assert.equal(result.habitat.state, 'reviewed_unknown', id + ' must not inherit generic goldfish habitat tags');
  assert.deepEqual(result.habitat.tags, [], id + ' must not receive inherited cover/substrate/flow tags');
}

assert.equal(classifyReviewedFlowNote('该物种需要成熟、洁净、富氧并有明显水流的水体。'), 'strong');
assert.equal(classifyReviewedFlowNote('适合冷凉、植被丰富、低流速的水域。'), 'slow');
assert.equal(classifyReviewedFlowNote('Seriously Fish notes that strong current is unsuitable.'), 'avoid_strong');
assert.equal(classifyReviewedFlowNote('Strong flow is recommended for this species.'), 'strong');
assert.equal(classifyReviewedFlowNote('Avoid strong flow.'), 'avoid_strong');
assert.equal(classifyReviewedFlowNote('Some flow is tolerated.'), 'moderate');
assert.equal(classifyReviewedFlowNote('The fish is strong currently observed in the tank.'), undefined, 'strong currently must not be parsed as strong current');
assert.equal(classifyReviewedFlowNote('FishBase currently accepts this lineage.'), undefined, 'current must not match currently');
assert.equal(classifyReviewedFlowNote('Keep the water highly oxygenated.'), undefined, 'high oxygen is not a flow classification');
assert.equal(classifyReviewedFlowNote('not suitable for strong current'), 'avoid_strong');
assert.equal(classifyReviewedFlowNote('不把通用水流话术升级为 exact-species aquarium optimum。'), undefined, 'disclaimer text is not a flow recommendation');

const naturalFlowFixture = fishData.find(fish => fish.id === 'sp_0008');
assert.ok(naturalFlowFixture);
const naturalFlowPresentation = buildSpeciesDetailHusbandryPresentation(naturalFlowFixture!);
assert.ok(
  naturalFlowPresentation.habitat.tags.some(tag => tag.key === 'flow_slow' && tag.context === 'natural_habitat'),
  'natural-habitat flow must remain an environment reference, not an aquarium instruction',
);assert.equal(classifyReviewedFlowNote('不把通用水流话术升级为 exact-species aquarium optimum。'), undefined, 'disclaimer text is not a flow recommendation');

const currentlyFixture = presentations.find(item => item.fish.id === 'sp_0014')!;
assert.ok(
  !currentlyFixture.result.habitat.tags.some(tag => tag.key.startsWith('flow_')),
  'the word currently in an environment note must not produce a flow tag',
);

const catalogSummary = presentations.reduce<Record<string, number>>((summary, item) => {
  summary['feeding:' + item.result.feeding.state] = (summary['feeding:' + item.result.feeding.state] || 0) + 1;
  summary['habitat:' + item.result.habitat.state] = (summary['habitat:' + item.result.habitat.state] || 0) + 1;
  return summary;
}, {});
console.log('species detail husbandry presentation PASS: 486/486 explicit feeding and habitat states; ' + JSON.stringify(catalogSummary) + '; direct/inherited feeding, evidence boundaries, plant/hardscape and flow regressions covered');
