import fs from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import { getBestPhase2AuthorityField } from '../src/modules/knowledge/phase2AuthorityRegistry';

type DebtRow = {
  species_id: string;
  common_name: string;
  scientific_name: string;
  lane: string;
  life_type: string;
  canonical_relationship: string | null;
  canonical_scientific_name: string | null;
  reviewed_feeding_authority_status: string | null;
  direct_compatibility_profile: boolean;
};

type ParentAuthority = {
  speciesId: string;
  name: string;
  scientificName: string;
  feedingStatus: string | null;
};

type Cohort =
  | 'identity_first'
  | 'parent_feeding_authority_gap'
  | 'same_taxon_feeding_bridge_candidate'
  | 'color_only_feeding_bridge_candidate'
  | 'morphology_feeding_only_review'
  | 'relationship_specific_feeding_review';

const queue = JSON.parse(fs.readFileSync('docs/species_authority_debt_queue.json', 'utf8')) as {
  all_actionable: DebtRow[];
};

const rows = queue.all_actionable.filter(row => row.lane === 'variant_projection_review');
const fishByScientificName = new Map<string, typeof fishData>();
for (const species of fishData) {
  const key = species.scientificName.trim().toLowerCase();
  const current = fishByScientificName.get(key) ?? [];
  current.push(species);
  fishByScientificName.set(key, current);
}

const parentAuthority = (row: DebtRow): ParentAuthority[] => {
  const canonical = getCatalogCanonicalIdentity(row.species_id);
  if (!canonical || !row.canonical_scientific_name) return [];
  const parents = canonical.canonicalSpeciesId
    ? fishData.filter(parent => parent.id === canonical.canonicalSpeciesId)
    : (fishByScientificName.get(canonical.canonicalScientificName.trim().toLowerCase()) ?? []);
  return parents.map(parent => ({
    speciesId: parent.id,
    name: parent.name,
    scientificName: parent.scientificName,
    feedingStatus: getBestPhase2AuthorityField(parent.id, 'feeding')?.status ?? null,
  }));
};

const classify = (row: DebtRow, parents: ParentAuthority[]): Cohort => {
  const canonical = getCatalogCanonicalIdentity(row.species_id);
  if (!canonical || !row.canonical_scientific_name) return 'identity_first';
  const hasSupportedParentFeeding = parents.some(parent => parent.feedingStatus === 'reviewed_supported');
  if (!hasSupportedParentFeeding) return 'parent_feeding_authority_gap';

  switch (canonical.relationshipType) {
    case 'same_taxon_catalog_alias':
      return 'same_taxon_feeding_bridge_candidate';
    case 'color_morph':
      return 'color_only_feeding_bridge_candidate';
    case 'longfin_variant':
      return 'morphology_feeding_only_review';
    case 'trade_strain':
    case 'geographic_variant':
    case 'selectively_bred_variant':
      return 'relationship_specific_feeding_review';
  }
};

const nextActionByCohort: Record<Cohort, string> = {
  identity_first: 'Resolve/review exact variant identity before any feeding inheritance discussion; do not infer a parent from the var./trade label.',
  parent_feeding_authority_gap: 'Keep variant feeding reviewed-unknown until the reviewed canonical parent has usable feeding authority; do not substitute legacy template feeding.',
  same_taxon_feeding_bridge_candidate: 'Review a field-level same-taxon feeding bridge. Candidate only: runtime inheritance remains disabled until an explicit Knowledge policy is accepted.',
  color_only_feeding_bridge_candidate: 'Review a feeding-only color-morph bridge using the reviewed canonical identity and parent feeding evidence. Do not inherit space/social merely because feeding may be stable.',
  morphology_feeding_only_review: 'Review feeding separately from morphology-sensitive fields. Longfin/body-form changes keep space/social blocked unless exact-object evidence proves them.',
  relationship_specific_feeding_review: 'Require relationship/object-specific feeding review; trade, geographic and selectively bred labels are not auto-inheritable as a class.',
};

const mapped = rows.map(row => {
  const canonical = getCatalogCanonicalIdentity(row.species_id) ?? null;
  const parents = parentAuthority(row);
  const cohort = classify(row, parents);
  return {
    speciesId: row.species_id,
    name: row.common_name,
    scientificName: row.scientific_name,
    lifeType: row.life_type,
    canonicalRelationship: canonical?.relationshipType ?? row.canonical_relationship ?? null,
    canonicalScientificName: canonical?.canonicalScientificName ?? row.canonical_scientific_name ?? null,
    canonicalRegistrySource: canonical?.registrySource ?? null,
    parentAuthority: parents,
    parentFeedingSupported: parents.some(parent => parent.feedingStatus === 'reviewed_supported'),
    currentVariantFeedingStatus: row.reviewed_feeding_authority_status,
    directCompatibilityProfile: row.direct_compatibility_profile,
    cohort,
    autoPromotionAllowed: false,
    nextAction: nextActionByCohort[cohort],
  };
});

const countBy = <T>(items: T[], keyOf: (item: T) => string) => Object.fromEntries(
  [...items.reduce((map, item) => {
    const key = keyOf(item);
    map.set(key, (map.get(key) ?? 0) + 1);
    return map;
  }, new Map<string, number>())].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
);

const candidateRows = mapped.filter(row => (
  row.cohort !== 'identity_first' && row.cohort !== 'parent_feeding_authority_gap'
));

const result = {
  version: 1,
  kind: 'species_knowledge_variant_projection_cohorts',
  generatedAt: new Date().toISOString(),
  generatedFrom: 'docs/species_authority_debt_queue.json',
  policy: {
    unitOfWork: 'field_scoped_variant_inheritance_cohort',
    automaticPromotionAllowed: false,
    identityBeforeInheritance: true,
    parentAuthorityBeforeInheritance: true,
    feedingInheritanceDoesNotGrantSpaceOrSocialInheritance: true,
    nonFishAutomaticInheritanceAllowed: false,
    compatibilityPolicyIsPrecedentNotAuthority: true,
    note: 'This audit plans Species Knowledge feeding projection only. It does not mutate runtime Knowledge or Compatibility authority.',
  },
  summary: {
    variantProjectionRows: mapped.length,
    byLifeType: countBy(mapped, row => row.lifeType),
    canonicalIdentityPresent: mapped.filter(row => row.canonicalScientificName).length,
    canonicalIdentityMissing: mapped.filter(row => !row.canonicalScientificName).length,
    parentFeedingSupported: mapped.filter(row => row.parentFeedingSupported).length,
    parentFeedingNotSupported: mapped.filter(row => row.canonicalScientificName && !row.parentFeedingSupported).length,
    fieldPolicyCandidates: candidateRows.length,
    fieldPolicyCandidatesByRelationship: countBy(candidateRows, row => row.canonicalRelationship ?? 'none'),
    byCohort: countBy(mapped, row => row.cohort),
  },
  cohorts: Object.entries(countBy(mapped, row => row.cohort)).map(([cohort, count]) => ({
    cohort,
    count,
    autoPromotionAllowed: false,
    nextAction: nextActionByCohort[cohort as Cohort],
  })),
  rows: mapped,
};

fs.writeFileSync(
  'evaluation/product/species-knowledge-variant-projection-cohorts.v1.json',
  JSON.stringify(result, null, 2) + '\n',
);

console.log(JSON.stringify(result.summary, null, 2));
