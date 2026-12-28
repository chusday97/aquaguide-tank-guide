import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile } from '../src/modules/knowledge/speciesKnowledge';
import { getReviewedCompatibilityProfile } from '../src/data/compatibilityEvidence';
import { buildCompatibilityCoreFieldCoverage } from '../src/services/compatibility/compatibility-field-coverage.service';
import { resolveKnowledgeSources } from '../src/modules/knowledge/knowledgeSources';
import { resolveReviewedSpeciesSwimmingZone } from '../src/modules/knowledge/speciesSwimmingZonePresentation';
import { applyExactSpeciesSwimmingZoneEvidence } from '../src/modules/knowledge/exactSpeciesSwimmingZoneEvidence';
import type { SpeciesSocialKnowledge, SpeciesSpaceKnowledge } from '../src/modules/knowledge/knowledge.types';

const profile = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, `missing catalog case ${id}`);
  const knowledge = buildSpeciesKnowledgeProfile(fish).knowledge;
  return resolveReviewedSpeciesSwimmingZone(knowledge.spaceAndGrowth, knowledge.socialBehavior);
};

assert.equal(profile('sp_0112'), 'upper', 'Blue-eye lamp: social fact survives absent space-zone field');
assert.equal(profile('sp_0115'), 'middle', 'Amber lamp: social fact survives absent space-zone field');
assert.equal(profile('sp_0010'), 'middle', 'Reviewed spatial zone is retained');
assert.equal(profile('sp_0439'), 'middle', 'Tiger barb retains supported middle-water behavior');
// Cohort of three exact-object surface swimmers: no deduction from predator
// diet, upturned mouth, generic ecology, or the surrounding taxonomy.
const newlySourcedSurfaceSpecies = [
  ['sp_0119', 'Pantodon buchholzi', 'seriouslyfish-pantodon-buchholzi', 'https://www.seriouslyfish.com/species/pantodon-buchholzi'],
  ['sp_0117', 'Osteoglossum bicirrhosum', 'seriouslyfish-osteoglossum-bicirrhosum', 'https://www.seriouslyfish.com/species/osteoglossum-bicirrhosum'],
  ['sp_0113', 'Epiplatys annulatus', 'aquendium-epiplatys-annulatus-zone', 'https://aquendium.com/species/clown-killifish/'],
] as const;
for (const [id, taxon, sourceId, sourceUrl] of newlySourcedSurfaceSpecies) {
  assert.equal(profile(id), 'surface', `${id}: exact-species source explicitly supports surface-dwelling activity`);
  const f = fishData.find(item => item.id === id)!;
  assert.equal(f.scientificName, taxon, 'field promotion cannot attach to a different taxon');
  const knowledge = buildSpeciesKnowledgeProfile(f).knowledge;
  const space = knowledge.spaceAndGrowth;
  assert.equal(space?.swimmingZone, 'surface');
  assert.equal(space?.swimmingZoneEvidence?.reviewStatus, 'reviewed');
  assert.deepEqual(space?.swimmingZoneEvidence?.sourceIds, [sourceId]);
  assert.ok(space?.swimmingZoneEvidence?.note?.includes(taxon));
  assert.ok(resolveKnowledgeSources([sourceId]).some(src => src.url === sourceUrl), `${id}: source link must resolve`);
  const unsignedSpace = { ...space!, swimmingZone: undefined, swimmingZoneEvidence: undefined };
  const unsignedKnowledge = { ...knowledge, spaceAndGrowth: unsignedSpace };
  const changedTaxon = applyExactSpeciesSwimmingZoneEvidence(
    { id, scientificName: 'Different species — do not inherit zone' }, unsignedKnowledge,
  );
  assert.equal(changedTaxon?.spaceAndGrowth?.swimmingZone, undefined,
    `${id}: matching a catalog ID alone must not approve a different taxon`);
  const restoredExact = applyExactSpeciesSwimmingZoneEvidence(
    { id, scientificName: taxon }, unsignedKnowledge,
  );
  assert.equal(restoredExact?.spaceAndGrowth?.swimmingZone, 'surface', 'exact-object evidence is deterministic');
  // The two Seriously Fish documents already supported independently reviewed
  // adult-size/social facts before this wave, so their original IDs must stay.
  // Only the newly registered Aquendium zone source must remain absent from
  // other fact blocks and Compatibility core fields.
  const wasAlreadySharedSource = id !== 'sp_0113';
  assert.equal(space?.evidence.sourceIds.includes(sourceId), wasAlreadySharedSource,
    `${id}: zone update must not rewrite the original space fact citations`);
  const social = knowledge.socialBehavior;
  assert.equal(social?.evidence.sourceIds.includes(sourceId), wasAlreadySharedSource,
    `${id}: zone update must not rewrite the original social fact citations`);
  const core = buildCompatibilityCoreFieldCoverage().rows.find(row => row.speciesId === id);
  if (core && !wasAlreadySharedSource) for (const field of Object.values(core.fields)) {
    assert.equal(field.evidenceIds.includes(sourceId), false,
      `${id}: newly registered zone-only reference must not be promoted to Compatibility core`);
  }
}
assert.equal(profile('sp_0011'), null, 'Platy remains unknown: exact-species sources conflict on middle, surface, and all-water zones');
const tigerBarb = fishData.find(f => f.id === 'sp_0439')!;
const tigerKnowledge = buildSpeciesKnowledgeProfile(tigerBarb).knowledge;
for (const field of [tigerKnowledge.spaceAndGrowth, tigerKnowledge.socialBehavior]) {
  assert.equal(field?.swimmingZone, 'middle');
  assert.equal(field?.evidence.reviewStatus, 'reviewed');
  assert.equal(field?.swimmingZoneEvidence?.reviewedAt, '2026-10-28');
  assert.equal(field?.swimmingZoneEvidence?.reviewStatus, 'reviewed');
  assert.deepEqual(field?.swimmingZoneEvidence?.sourceIds, ['foraquarium-puntigrus-tetrazona-swimming-layer']);
  assert.ok(field?.swimmingZoneEvidence?.note?.includes('middle') || field?.swimmingZoneEvidence?.note?.includes('Middle'));
  assert.deepEqual(field?.evidence.sourceIds, ['seriouslyfish-puntigrus-tetrazona'], 'zone-specific citations must never silently become authority for all sibling fields');
  assert.ok(resolveKnowledgeSources(field?.swimmingZoneEvidence?.sourceIds || []).some(source => source.url === 'https://www.foraquarium.com/tiger-barb/'));
}
const tigerCoreRow = buildCompatibilityCoreFieldCoverage().rows.find(row => row.speciesId === 'sp_0439');
assert.ok(tigerCoreRow);
for (const field of Object.values(tigerCoreRow.fields)) {
  assert.equal(field.evidenceIds.includes('foraquarium-puntigrus-tetrazona-swimming-layer'), false,
    'water-column-only citation must never be promoted to unrelated Compatibility field provenance');
}
assert.equal(profile('sp_0001'), 'bottom', 'Reviewed derived benthic activity is retained');
assert.equal(profile('sp_0052'), 'middle', 'Hastatus midwater shoaling supersedes FishBase demersal label');
const hastatus = fishData.find(f => f.id === 'sp_0052')!;
const knowledge = buildSpeciesKnowledgeProfile(hastatus).knowledge;
for (const field of [knowledge.spaceAndGrowth, knowledge.socialBehavior]) {
  assert.equal(field?.swimmingZone, 'middle');
  assert.equal(field?.evidence.reviewStatus, 'reviewed');
  assert.equal(field?.evidence.reviewedAt, '2026-10-28');
  assert.ok(field?.evidence.sourceIds.includes('seriouslyfish-gastrodermus-hastatus'));
  assert.ok(resolveKnowledgeSources(field?.evidence.sourceIds ?? []).some(source => source.publisher === 'Seriously Fish'));
}
const compat = getReviewedCompatibilityProfile('sp_0052');
assert.ok(compat);
assert.deepEqual(compat.behaviorTraits, ['shoaling']);
assert.ok(compat.citations.some(source => source.id === 'seriouslyfish-gastrodermus-hastatus'));
assert.deepEqual(compat.predationTargets, ['fish_fry'], 'Independent exact-object predation authority stays intact');
assert.equal(profile('sp_0011'), null, 'Missing reviewed zone must not be guessed');
// Prior broad-block reviews supported adult length / demersal / bottom-feeding,
// not an exact-species principal aquarium water-column position.
for (const id of ['sp_0019', 'sp_0026', 'sp_0047']) {
  assert.equal(profile(id), null, `${id}: non-zone evidence must not render a precise primary swimming layer`);
  const f = fishData.find(item => item.id === id)!;
  const space = buildSpeciesKnowledgeProfile(f).knowledge.spaceAndGrowth;
  assert.ok(space?.adultLengthCm?.max, `${id}: preserve independently reviewed adult-length authority`);
  assert.equal(space?.evidence.reviewStatus, 'reviewed');
  assert.ok(space?.evidence.sourceIds.length);
}

const evidence = { confidence: 'verified' as const, reviewStatus: 'reviewed' as const, sourceIds: ['fixture-evidence'] };
const unreviewed = { ...evidence, reviewStatus: 'unreviewed' as const };
const noConfidence = { ...evidence, confidence: 'unknown' as const };
const noSources = { ...evidence, sourceIds: [] };
const emptySpace: SpeciesSpaceKnowledge = { evidence, adultLengthCm: { max: 5 } };
const reviewedSocial: SpeciesSocialKnowledge = { mode: 'group', swimmingZone: 'upper', summary: 'Test', evidence };
assert.equal(resolveReviewedSpeciesSwimmingZone(emptySpace, reviewedSocial), 'upper');
assert.equal(resolveReviewedSpeciesSwimmingZone({ evidence: unreviewed, swimmingZone: 'bottom' }, reviewedSocial), 'upper');
assert.equal(resolveReviewedSpeciesSwimmingZone({ evidence, swimmingZone: 'unknown' }, reviewedSocial), 'upper');
assert.equal(resolveReviewedSpeciesSwimmingZone(emptySpace, { ...reviewedSocial, evidence: unreviewed }), null);
assert.equal(resolveReviewedSpeciesSwimmingZone({ evidence: noConfidence, swimmingZone: 'bottom' }, null), null, 'A reviewed block with unknown evidence confidence cannot assert a principal layer');
assert.equal(resolveReviewedSpeciesSwimmingZone({ evidence: noSources, swimmingZone: 'bottom' }, null), null, 'Uncited reviewed block cannot assert a principal layer');
assert.equal(resolveReviewedSpeciesSwimmingZone({ evidence: noConfidence, swimmingZone: 'bottom' }, reviewedSocial), 'upper', 'A reviewed supported social zone must outrank an unsupported space zone');
assert.equal(resolveReviewedSpeciesSwimmingZone({ evidence, swimmingZone: 'bottom' }, reviewedSocial), 'bottom');
assert.equal(resolveReviewedSpeciesSwimmingZone(null, null), null);

const source = readFileSync('src/components/SpeciesDetailDialog.tsx', 'utf8');
assert.match(source, /resolveReviewedSpeciesSwimmingZone\(spaceKnowledge, socialKnowledge\)/);
assert.match(source, /\{swimmingZoneInfo && \(/);
assert.doesNotMatch(source, /No reviewed swimming-zone fact is available yet/);
console.log('Species swimming-zone presentation PASS: reviewed field-first fallback, no fabricated defaults, unknown diagram suppressed');
