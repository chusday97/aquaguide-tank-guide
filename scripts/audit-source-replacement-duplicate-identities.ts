import fs from 'node:fs';
import { fishData } from '../src/data/fishData';

type DebtRow = {
  species_id: string;
  common_name: string;
  scientific_name: string;
  lane: string;
  targeted_fields?: string[];
  life_type?: string;
  dependency?: unknown;
  identity_queue?: unknown;
  canonical_relationship?: unknown;
  authority_acquisition_class?: string;
};

const queue = JSON.parse(fs.readFileSync('docs/species_authority_debt_queue.json', 'utf8')) as {
  all_actionable: DebtRow[];
};

const sourceReplacement = queue.all_actionable.filter(row => row.lane === 'source_replacement');
const catalogById = new Map(fishData.map(item => [item.id, item]));
const normalize = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();

const grouped = new Map<string, DebtRow[]>();
for (const row of sourceReplacement) {
  const key = normalize(row.scientific_name || '');
  if (!key) continue;
  const list = grouped.get(key) ?? [];
  list.push(row);
  grouped.set(key, list);
}

const duplicateGroups = [...grouped.values()].filter(group => group.length > 1);

const audited = duplicateGroups.map(group => {
  const catalog = group.map(row => catalogById.get(row.species_id)).filter(Boolean);
  const exactScientificName = new Set(group.map(row => normalize(row.scientific_name))).size === 1;
  const sameLifeType = new Set(group.map(row => row.life_type ?? '')).size === 1;
  const sameTargetedFields = new Set(group.map(row => [...(row.targeted_fields ?? [])].sort().join('|'))).size === 1;
  const noIdentityBoundary = group.every(row => !row.identity_queue && !row.dependency && !row.canonical_relationship);
  const catalogScientificNamesMatch = catalog.length === group.length
    && new Set(catalog.map(item => normalize(item!.scientificName))).size === 1
    && normalize(catalog[0]!.scientificName) === normalize(group[0].scientific_name);
  const sameCommonName = new Set(group.map(row => normalize(row.common_name))).size === 1;
  const sameCategory = catalog.length === group.length && new Set(catalog.map(item => item!.category)).size === 1;

  const scientificName = group[0].scientific_name;
  const hasVariantMarker = /\b(var\.|cf\.|aff\.|sp\.)\b|\bblue\b|\bx\b|×/i.test(scientificName);

  const safeResearchShareCandidate = exactScientificName
    && sameLifeType
    && sameTargetedFields
    && noIdentityBoundary
    && catalogScientificNamesMatch
    && sameCommonName
    && sameCategory
    && !hasVariantMarker;

  return {
    scientific_name: scientificName,
    species_ids: group.map(row => row.species_id),
    common_names: [...new Set(group.map(row => row.common_name))],
    acquisition_classes: [...new Set(group.map(row => row.authority_acquisition_class ?? ''))],
    targeted_fields: group[0].targeted_fields ?? [],
    checks: {
      exact_scientific_name: exactScientificName,
      same_life_type: sameLifeType,
      same_targeted_fields: sameTargetedFields,
      no_identity_boundary: noIdentityBoundary,
      catalog_scientific_names_match: catalogScientificNamesMatch,
      same_common_name: sameCommonName,
      same_category: sameCategory,
      no_variant_marker: !hasVariantMarker,
    },
    safe_research_share_candidate: safeResearchShareCandidate,
    recommendation: safeResearchShareCandidate
      ? 'Research this exact identity once; reuse the same reviewed source set only after field-level evidence is verified for each catalog object. Do not auto-project runtime authority yet.'
      : 'Keep separate until the failing identity/relationship check is resolved.',
  };
});

const result = {
  generated_at: new Date().toISOString(),
  policy: 'dry-run only; no runtime authority projection',
  source_replacement_objects: sourceReplacement.length,
  unique_scientific_names: grouped.size,
  duplicate_identity_groups: duplicateGroups.length,
  avoidable_duplicate_research_slots: duplicateGroups.reduce((sum, group) => sum + group.length - 1, 0),
  safe_research_share_groups: audited.filter(group => group.safe_research_share_candidate).length,
  manual_review_groups: audited.filter(group => !group.safe_research_share_candidate).length,
  groups: audited,
};

const outputPath = 'evaluation/product/source-replacement-identity-dedup-audit.v1.json';
fs.writeFileSync(outputPath, JSON.stringify(result, null, 2) + '\n');
console.log(JSON.stringify({
  outputPath,
  sourceReplacementObjects: result.source_replacement_objects,
  uniqueScientificNames: result.unique_scientific_names,
  duplicateIdentityGroups: result.duplicate_identity_groups,
  avoidableDuplicateResearchSlots: result.avoidable_duplicate_research_slots,
  safeResearchShareGroups: result.safe_research_share_groups,
  manualReviewGroups: result.manual_review_groups,
}, null, 2));
