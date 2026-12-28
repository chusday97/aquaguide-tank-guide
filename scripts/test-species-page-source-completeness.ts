import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getLifeType } from '../src/modules/species/species.service';
import { getCatalogIdentityBoundary } from '../src/data/catalogIdentityBoundaries';
import { getApprovedCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getKnowledgeEvidenceCeilings } from '../src/data/knowledgeEvidenceCeilings';
import { getCompatibilityDomainBoundary } from '../src/data/compatibilityDomainBoundaries';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { resolveSpeciesFeedingPresentation } from '../src/modules/knowledge/speciesFeedingPresentation';
import { resolveKnowledgeSources } from '../src/modules/knowledge/knowledgeSources';
import { getPhase2Authority } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getHardscapeProvenance, getHardscapeProvenanceAudit } from '../src/data/hardscapeProvenance';

type Row = {
  id: string;
  life: string;
  reviewedSourceCount: number;
  reviewedIdentitySourceCount: number;
  identityBoundarySourceCount: number;
  evidenceCeilingSourceCount: number;
  domainBoundarySourceCount: number;
  phase2ReviewedUnknownSourceCount: number;
  hardscapeProvenanceSourceCount: number;
};

const rows: Row[] = fishData.map(fish => {
  const feeding = resolveSpeciesFeedingPresentation(fish);
  const knowledge = getReviewedSpeciesKnowledgeForFish(fish);
  const reviewedSourceIds = [
    ...(feeding?.sourceIds ?? []),
    ...(knowledge?.sexIdentification?.evidence?.sourceIds ?? []),
    ...(knowledge?.reproduction?.evidence?.sourceIds ?? []),
    ...(knowledge?.environment?.evidence?.sourceIds ?? []),
    ...(knowledge?.socialBehavior?.evidence?.sourceIds ?? []),
    ...(knowledge?.spaceAndGrowth?.evidence?.sourceIds ?? []),
  ];
  const identity = getCatalogIdentityBoundary(fish.id);
  const reviewedIdentitySourceIds = getApprovedCatalogFieldReviews(fish.id)
    .filter(review => review.field === 'identity')
    .flatMap(review => review.citationIds);
  const ceilings = getKnowledgeEvidenceCeilings(fish.id);
  const domain = getCompatibilityDomainBoundary(fish.id);
  const phase2 = getPhase2Authority(fish.id);
  const phase2ReviewedUnknownSourceIds = phase2
    ? [...new Set(Object.values(phase2).flatMap(field => field?.status === 'reviewed_unknown' ? field.citationIds : []))]
    : [];
  const hardscapeProvenance = getHardscapeProvenance(fish.id);

  return {
    id: fish.id,
    life: getLifeType(fish),
    reviewedSourceCount: resolveKnowledgeSources([...new Set(reviewedSourceIds)]).length,
    reviewedIdentitySourceCount: resolveKnowledgeSources([...new Set(reviewedIdentitySourceIds)]).length,
    identityBoundarySourceCount: resolveKnowledgeSources(identity?.sourceIds ?? []).length,
    evidenceCeilingSourceCount: resolveKnowledgeSources([...new Set(ceilings.flatMap(item => item.sourceIds))]).length,
    domainBoundarySourceCount: resolveKnowledgeSources(domain?.sourceIds ?? []).length,
    phase2ReviewedUnknownSourceCount: resolveKnowledgeSources(phase2ReviewedUnknownSourceIds).length,
    hardscapeProvenanceSourceCount: resolveKnowledgeSources(hardscapeProvenance?.sourceIds ?? []).length,
  };
});

const feedingReviewed = fishData
  .map(fish => resolveSpeciesFeedingPresentation(fish))
  .filter(Boolean);
assert.equal(feedingReviewed.length, 223, 'reviewed feeding coverage changed; re-audit P1.4 counts');
assert.equal(
  feedingReviewed.filter(feeding => resolveKnowledgeSources(feeding!.sourceIds).length === 0).length,
  0,
  'every reviewed feeding presentation must resolve at least one public source',
);

const withoutReviewed = rows.filter(row => row.reviewedSourceCount === 0);
assert.equal(withoutReviewed.length, 222, 'P1.4 reviewed-source baseline changed; re-audit instead of silently accepting drift');

const fishWithoutReviewed = withoutReviewed.filter(row => row.life === 'fish');
assert.equal(fishWithoutReviewed.length, 120);
const fishWithBoundaryEvidence = fishWithoutReviewed.filter(row => (
  row.reviewedIdentitySourceCount > 0 || row.identityBoundarySourceCount > 0 || row.evidenceCeilingSourceCount > 0
));
assert.equal(fishWithBoundaryEvidence.length, 118, 'reviewed fish boundary/ceiling evidence coverage regressed');
assert.deepEqual(
  fishWithoutReviewed
    .filter(row => row.reviewedIdentitySourceCount === 0 && row.identityBoundarySourceCount === 0 && row.evidenceCeilingSourceCount === 0)
    .map(row => row.id)
    .sort(),
  ['sp_0141', 'sp_0474'],
  'only the two known source-less fish identity holds may remain outside visible evidence coverage',
);

const nonFishWithoutReviewedOrIdentityCeiling = withoutReviewed.filter(row => (
  row.life !== 'fish'
  && row.reviewedIdentitySourceCount === 0
  && row.identityBoundarySourceCount === 0
  && row.evidenceCeilingSourceCount === 0
));
assert.equal(nonFishWithoutReviewedOrIdentityCeiling.length, 100);
const domainCovered = nonFishWithoutReviewedOrIdentityCeiling.filter(row => row.domainBoundarySourceCount > 0);
assert.equal(domainCovered.length, 23, 'reviewed non-fish domain-boundary source coverage regressed');
assert.equal(domainCovered.filter(row => row.life === 'coral').length, 18);
assert.equal(domainCovered.filter(row => row.life === 'invertebrate').length, 5);

const afterDomainBoundary = rows.filter(row => (
  row.reviewedSourceCount === 0
  && row.reviewedIdentitySourceCount === 0
  && row.identityBoundarySourceCount === 0
  && row.evidenceCeilingSourceCount === 0
  && row.domainBoundarySourceCount === 0
));
assert.equal(afterDomainBoundary.length, 79);
const phase2Covered = afterDomainBoundary.filter(row => row.phase2ReviewedUnknownSourceCount > 0);
assert.equal(phase2Covered.length, 68, 'Phase2 reviewed-unknown evidence coverage regressed');
assert.equal(phase2Covered.filter(row => row.life === 'plant').length, 66);
assert.equal(phase2Covered.filter(row => row.life === 'fish').length, 2);

const beforeHardscapeProvenance = afterDomainBoundary.filter(row => row.phase2ReviewedUnknownSourceCount === 0);
assert.equal(beforeHardscapeProvenance.length, 11);
assert.equal(beforeHardscapeProvenance.every(row => row.life === 'hardscape'), true, 'P1.4 provenance-only queue must stay isolated to hardscape');
const hardscapeAudit = getHardscapeProvenanceAudit();
assert.equal(hardscapeAudit.records.length, 11, 'all 11 hardscape rows require scoped provenance records');
assert.equal(new Set(hardscapeAudit.speciesIds).size, 11, 'hardscape provenance species ids must be unique');
assert.equal(hardscapeAudit.sources.length, 9, '11 hardscape rows should reuse nine reviewed source families');
assert.equal(beforeHardscapeProvenance.filter(row => row.hardscapeProvenanceSourceCount > 0).length, 11, 'every hardscape provenance row must resolve at least one public source');
const finalUncovered = beforeHardscapeProvenance.filter(row => row.hardscapeProvenanceSourceCount === 0);
assert.deepEqual(finalUncovered, [], 'P1.4 page-visible source coverage must have no unresolved catalog objects');

assert.ok(rows.find(row => row.id === 'sp_0201')!.reviewedIdentitySourceCount > 0, 'resolved L240 identity must retain visible reviewed provenance after its historical boundary is superseded');
console.log('species page source completeness PASS: 223 feeding sources; 118/120 fish reviewed identity/boundary/ceiling evidence; 23 non-fish domain evidence; 68 Phase2 reviewed-unknown evidence; 11/11 hardscape provenance covered; true uncovered scope=0');
