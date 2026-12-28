import assert from 'node:assert/strict';
import { readFileSync, writeFileSync } from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getReviewedTemperatureAuthorityResolution } from '../src/data/reviewedEnvironmentConflictResolutions';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import { getPhase2Authority } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { getKnowledgeSource } from '../src/modules/knowledge/knowledgeSources';

type Resolution = { field: string; mode: string; reason: string; code: string | null };
type MatrixRow = {
  species_id: string;
  common_name: string;
  scientific_name: string;
  life_type: string;
  field_status: Record<string, string>;
  reviewed_unknown_resolutions: Resolution[];
  direct_species_knowledge: boolean;
  direct_compatibility_profile: boolean;
  commonness_proxy: 'launch_cohort' | 'catalog_only';
  risk_proxy: 'elevated' | 'standard';
  source_conflicts: Array<{ field: string; conflict_status: string; resolution: string }>;
};
type Matrix = { catalog_object_count: number; rows: MatrixRow[] };
type IdentityReviewItem = {
  speciesId: string;
  queue: string;
  gate: string;
  nextAction: string;
  candidateTaxa: string[];
  researchDisposition: 'terminal_unknown_hold' | null;
};
type IdentityReviewManifest = { items: IdentityReviewItem[] };

type Lane = 'conflict_resolution' | 'identity_review' | 'variant_projection_review' | 'taxonomy_reconciliation' | 'source_projection_sync' | 'source_replacement' | 'targeted_field_research';
type AuthorityAcquisitionClass = 'taxonomy_reconciliation' | 'professional_ecology_review' | 'husbandry_source_discovery' | 'unregistered_source_discovery' | null;

const matrix = JSON.parse(readFileSync('docs/species_knowledge_completion_matrix.json', 'utf8')) as Matrix;
const identityReviewManifest = JSON.parse(readFileSync('evaluation/product/compatibility-identity-review-queue.v1.json', 'utf8')) as IdentityReviewManifest;
assert.equal(matrix.catalog_object_count, fishData.length, 'authority debt queue requires the current completion matrix');

const fishById = new Map(fishData.map(fish => [fish.id, fish]));
const identityReviewBySpeciesId = new Map(identityReviewManifest.items.map(item => [item.speciesId, item]));
const terminalIdentityHolds = identityReviewManifest.items
  .filter(item => item.queue === 'evidence_ceiling_hold')
  .map(item => ({ species_id: item.speciesId, queue: item.queue, gate: item.gate, next_action: item.nextAction, candidate_taxa: item.candidateTaxa }));
const sourceDomainOf = (url?: string) => {
  if (!url) return 'missing';
  try { return new URL(url).hostname; } catch { return 'invalid'; }
};
const hasVariantLikeScientificLabel = (scientificName: string) => /(?:^|\s)(?:var\.|sp\.|cf\.|aff\.)(?:\s|$)/i.test(scientificName.trim());
const activeDecisionResearchFields = new Set(['feeding', 'environment', 'space', 'social']);
const taxonomySensitiveCatalogTaxa = new Set(['Hypostomus plecostomus', 'Heros severus']);
const classifyAuthorityAcquisition = (row: MatrixRow, citationIds: string[]): AuthorityAcquisitionClass => {
  if (taxonomySensitiveCatalogTaxa.has(row.scientific_name)) return 'taxonomy_reconciliation';
  const sources = citationIds.map(id => getKnowledgeSource(id)).filter(Boolean);
  if (sources.some(source => source?.publisher === 'FishBase' || source?.sourceType === 'peer_reviewed' || /fishbase|usgs|ifas|doi\.org/i.test(`${source?.publisher ?? ''} ${source?.url ?? ''}`))) return 'professional_ecology_review';
  if (sources.length > 0) return 'husbandry_source_discovery';
  return 'unregistered_source_discovery';
};
const hasLegacyHousingConflict = (fish: typeof fishData[number]) => (
  Boolean(fish.housingReason?.includes('斗鱼')) && !/斗鱼|Betta/i.test(`${fish.name} ${fish.scientificName}`)
);
const isRuntimeResolvedSourceConflict = (speciesId: string, conflict: MatrixRow['source_conflicts'][number]) => (
  conflict.field === 'environment.temperature'
  && Boolean(conflict.resolution)
  && getReviewedTemperatureAuthorityResolution(speciesId)?.status === 'resolved'
);
const resolvedSourceDisagreements = matrix.rows.flatMap(row => row.source_conflicts
  .filter(conflict => isRuntimeResolvedSourceConflict(row.species_id, conflict))
  .map(conflict => ({ species_id: row.species_id, common_name: row.common_name, scientific_name: row.scientific_name, ...conflict })));

const candidates = matrix.rows.flatMap(row => {
  const fish = fishById.get(row.species_id);
  if (!fish || row.life_type === 'hardscape') return [];

  const sourceDomain = sourceDomainOf(fish.feedingProfile?.sourceUrl);
  const templateSource = Boolean(fish.feedingProfile?.sourceName?.toLowerCase().includes('template'));
  const weakCatalogSource = sourceDomain === 'missing' || sourceDomain === 'invalid' || sourceDomain === 'www.google.com' || templateSource;
  const identityReview = identityReviewBySpeciesId.get(row.species_id);
  const canonicalIdentity = getCatalogCanonicalIdentity(row.species_id);
  const variantLikeScientificLabel = hasVariantLikeScientificLabel(row.scientific_name);
  const reviewedFeedingAuthority = getPhase2Authority(row.species_id)?.feeding;
  const hasReviewedFeedingAuthority = reviewedFeedingAuthority?.status === 'reviewed_supported';
  const feedingApplicable = row.field_status.feeding !== 'not_applicable';
  const authorityAcquisitionClass = feedingApplicable ? classifyAuthorityAcquisition(row, reviewedFeedingAuthority?.citationIds ?? []) : null;
  if (identityReview?.queue === 'evidence_ceiling_hold') return [];
  const legacyHousingConflict = hasLegacyHousingConflict(fish);
  const activeSourceConflicts = row.source_conflicts.filter(conflict => !isRuntimeResolvedSourceConflict(row.species_id, conflict));
  const targetedFields = row.reviewed_unknown_resolutions
    .filter(item => item.mode === 'targeted_source_expansion')
    .map(item => item.field);
  const decisionTargetedFields = targetedFields.filter(field => activeDecisionResearchFields.has(field));
  const deferPlantKnowledgeResearch = row.life_type === 'plant' && !row.direct_compatibility_profile;
  const activeTargetedFields = deferPlantKnowledgeResearch ? [] : decisionTargetedFields;
  const feedingAuthoritySatisfied = ['reviewed_supported', 'inherited_reviewed'].includes(row.field_status.feeding);
  const deferredContentFields = [
    ...targetedFields.filter(field => !activeDecisionResearchFields.has(field)),
    ...(deferPlantKnowledgeResearch ? decisionTargetedFields : []),
  ];

  let lane: Lane | null = null;
  const reasons: string[] = [];
  let score = 0;

  if (activeSourceConflicts.length > 0 || legacyHousingConflict) {
    lane = 'conflict_resolution';
    score += 50 + activeSourceConflicts.length * 12;
    if (activeSourceConflicts.length) reasons.push(`reviewed_source_conflict:${activeSourceConflicts.map(item => item.field).join('|')}`);
    if (legacyHousingConflict) reasons.push('legacy_cross_species_housing_conflict');
  } else if (identityReview) {
    lane = 'identity_review';
    score += 45;
    reasons.push(`compatibility_identity_boundary:${identityReview.queue}`);
  } else if (feedingApplicable && weakCatalogSource && !feedingAuthoritySatisfied && (canonicalIdentity || variantLikeScientificLabel)) {
    lane = 'variant_projection_review';
    score += 28;
    if (canonicalIdentity) reasons.push(`reviewed_canonical_variant:${canonicalIdentity.relationshipType}`);
    else reasons.push('variant_like_label_without_feeding_inheritance_review');
    reasons.push('feeding_authority_must_not_auto_inherit');
  } else if (feedingApplicable && weakCatalogSource && !feedingAuthoritySatisfied && taxonomySensitiveCatalogTaxa.has(row.scientific_name)) {
    lane = 'taxonomy_reconciliation';
    score += 34;
    reasons.push('catalog_trade_name_taxon_mapping_requires_reconciliation');
    reasons.push('feeding_source_acquisition_blocked_until_taxon_mapping_is_stable');
  } else if (feedingApplicable && weakCatalogSource && !feedingAuthoritySatisfied && hasReviewedFeedingAuthority) {
    lane = 'source_projection_sync';
    score += 30;
    reasons.push('reviewed_feeding_authority_already_exists');
    reasons.push(sourceDomain === 'www.google.com' ? 'catalog_source_is_search_result' : sourceDomain === 'missing' ? 'catalog_source_missing' : templateSource ? 'catalog_source_template' : 'catalog_source_invalid');
  } else if (feedingApplicable && weakCatalogSource && !feedingAuthoritySatisfied) {
    lane = 'source_replacement';
    score += sourceDomain === 'www.google.com' || templateSource ? 24 : 20;
    reasons.push(sourceDomain === 'www.google.com' ? 'catalog_source_is_search_result' : sourceDomain === 'missing' ? 'catalog_source_missing' : templateSource ? 'catalog_source_template' : 'catalog_source_invalid');
  } else if (activeTargetedFields.length > 0) {
    lane = 'targeted_field_research';
    score += 15 + activeTargetedFields.length * 3;
    reasons.push(`targeted_fields:${activeTargetedFields.join('|')}`);
  }

  if (!lane) return [];

  if (row.commonness_proxy === 'launch_cohort') {
    score += 12;
    reasons.push('launch_cohort');
  }
  if (row.risk_proxy === 'elevated') {
    score += 8;
    reasons.push('decision_risk_elevated');
  }
  if (row.direct_compatibility_profile) {
    score += 6;
    reasons.push('compatibility_decision_surface');
  }
  if (row.direct_species_knowledge) {
    score += 4;
    reasons.push('species_knowledge_surface');
  }
  if (activeTargetedFields.length > 0 && lane !== 'targeted_field_research') {
    score += Math.min(8, activeTargetedFields.length * 2);
    reasons.push(`also_targeted_fields:${activeTargetedFields.join('|')}`);
  }

  return [{
    species_id: row.species_id,
    common_name: row.common_name,
    scientific_name: row.scientific_name,
    lane,
    priority_score: score,
    reasons,
    catalog_source_domain: sourceDomain,
    targeted_fields: activeTargetedFields,
    deferred_content_fields: deferredContentFields,
    source_conflict_fields: activeSourceConflicts.map(item => item.field),
    commonness_proxy: row.commonness_proxy,
    risk_proxy: row.risk_proxy,
    direct_species_knowledge: row.direct_species_knowledge,
    direct_compatibility_profile: row.direct_compatibility_profile,
    dependency: identityReview ? 'resolve_identity_before_field_research' : null,
    identity_queue: identityReview?.queue ?? null,
    identity_next_action: identityReview?.nextAction ?? null,
    canonical_relationship: canonicalIdentity?.relationshipType ?? null,
    canonical_scientific_name: canonicalIdentity?.canonicalScientificName ?? null,
    feeding_projection_review_required: lane === 'variant_projection_review',
    reviewed_feeding_authority_status: reviewedFeedingAuthority?.status ?? null,
    reviewed_feeding_authority_sources: reviewedFeedingAuthority?.citationIds ?? [],
    feeding_field_status: row.field_status.feeding,
    life_type: row.life_type,
    authority_acquisition_class: lane === 'taxonomy_reconciliation' ? 'taxonomy_reconciliation' : lane === 'source_replacement' ? authorityAcquisitionClass : null,
  }];
});

const sorted = candidates.sort((a, b) => b.priority_score - a.priority_score || a.species_id.localeCompare(b.species_id));
const nextBatch = sorted.slice(0, 50).map((item, index) => ({ rank: index + 1, ...item }));
const laneCounts = Object.fromEntries((['conflict_resolution', 'identity_review', 'variant_projection_review', 'taxonomy_reconciliation', 'source_projection_sync', 'source_replacement', 'targeted_field_research'] as Lane[])
  .map(lane => [lane, sorted.filter(item => item.lane === lane).length]));

const normalizeIdentityLabel = (value: string) => value.trim().replace(/\s+/g, ' ').toLowerCase();
const sourceReplacementRows = sorted.filter(item => item.lane === 'source_replacement');
const sourceReplacementByIdentity = new Map<string, Array<(typeof sourceReplacementRows)[number]>>();
for (const item of sourceReplacementRows) {
  const key = normalizeIdentityLabel(item.scientific_name);
  const group = sourceReplacementByIdentity.get(key) ?? [];
  group.push(item);
  sourceReplacementByIdentity.set(key, group);
}
const sourceReplacementResearchPlan = [...sourceReplacementByIdentity.values()].flatMap(group => {
  const catalogRows = group.map(item => fishById.get(item.species_id)).filter(Boolean);
  const sameScientificName = new Set(group.map(item => normalizeIdentityLabel(item.scientific_name))).size === 1;
  const sameCommonName = new Set(group.map(item => normalizeIdentityLabel(item.common_name))).size === 1;
  const sameLifeType = new Set(group.map(item => item.life_type ?? '')).size === 1;
  const sameTargetedFields = new Set(group.map(item => [...(item.targeted_fields ?? [])].sort().join('|'))).size === 1;
  const sameCategory = catalogRows.length === group.length && new Set(catalogRows.map(item => item!.category)).size === 1;
  const catalogScientificNamesMatch = catalogRows.length === group.length
    && new Set(catalogRows.map(item => normalizeIdentityLabel(item!.scientificName))).size === 1
    && normalizeIdentityLabel(catalogRows[0]!.scientificName) === normalizeIdentityLabel(group[0].scientific_name);
  const noIdentityBoundary = group.every(item => !item.identity_queue && !item.dependency && !item.canonical_relationship);
  const noVariantMarker = !hasVariantLikeScientificLabel(group[0].scientific_name) && !/\bblue\b|\bx\b|×/i.test(group[0].scientific_name);
  const safeSharedResearch = group.length > 1
    && sameScientificName
    && sameCommonName
    && sameLifeType
    && sameTargetedFields
    && sameCategory
    && catalogScientificNamesMatch
    && noIdentityBoundary
    && noVariantMarker;

  if (safeSharedResearch) {
    return [{
      scientific_name: group[0].scientific_name,
      common_name: group[0].common_name,
      species_ids: group.map(item => item.species_id),
      object_rows: group.length,
      priority_score: Math.max(...group.map(item => item.priority_score)),
      authority_acquisition_class: group[0].authority_acquisition_class,
      targeted_fields: group[0].targeted_fields,
      shared_research_safe: true,
      policy: 'research exact identity once; field-level authority must still be explicitly attached to each catalog object until runtime projection is separately reviewed',
    }];
  }

  return group.map(item => ({
    scientific_name: item.scientific_name,
    common_name: item.common_name,
    species_ids: [item.species_id],
    object_rows: 1,
    priority_score: item.priority_score,
    authority_acquisition_class: item.authority_acquisition_class,
    targeted_fields: item.targeted_fields,
    shared_research_safe: false,
    policy: 'research separately; exact-identity sharing safety was not proven',
  }));
}).sort((a, b) => b.priority_score - a.priority_score || a.scientific_name.localeCompare(b.scientific_name));
const sourceReplacementSharedGroups = sourceReplacementResearchPlan.filter(item => item.shared_research_safe);
const avoidableDuplicateResearchSlots = sourceReplacementRows.length - sourceReplacementResearchPlan.length;

const deferredNotApplicableFeedingSources = matrix.rows.filter(row => {
  if (row.field_status.feeding !== 'not_applicable') return false;
  const fish = fishById.get(row.species_id);
  if (!fish) return false;
  const domain = sourceDomainOf(fish.feedingProfile?.sourceUrl);
  const template = Boolean(fish.feedingProfile?.sourceName?.toLowerCase().includes('template'));
  return domain === 'missing' || domain === 'invalid' || domain === 'www.google.com' || template;
}).length;
const acquisitionClassCounts = Object.fromEntries((['taxonomy_reconciliation', 'professional_ecology_review', 'husbandry_source_discovery', 'unregistered_source_discovery'] as const).map(kind => [kind, sorted.filter(item => item.authority_acquisition_class === kind).length]));

const deferredPlantKnowledgeResearchRows = matrix.rows.filter(row => row.life_type === 'plant' && !row.direct_compatibility_profile && row.reviewed_unknown_resolutions.some(item => item.mode === 'targeted_source_expansion' && ['environment', 'space'].includes(item.field))).length;
const deferredCareResearchRows = matrix.rows.filter(row => row.life_type !== 'hardscape' && row.reviewed_unknown_resolutions.some(item => item.mode === 'targeted_source_expansion' && item.field === 'care')).length;
const deferredProjectionDebt = fishData.filter(fish => !fish.waterType).length;
const output = {
  generation_policy: 'deterministic_source_controlled_artifact',
  purpose: 'Prioritize species authority work by decision impact and evidence weakness. Projection-only omissions such as legacy fishData.waterType do not consume the active queue when reviewed runtime authority already exists.',
  catalog_object_count: fishData.length,
  actionable_count: sorted.length,
  next_batch_size: nextBatch.length,
  lane_counts: laneCounts,
  resolved_source_disagreements: resolvedSourceDisagreements,
  terminal_identity_holds: terminalIdentityHolds,
  authority_acquisition_class_counts: acquisitionClassCounts,
  source_replacement_research_targets: {
    object_rows: sourceReplacementRows.length,
    effective_research_targets: sourceReplacementResearchPlan.length,
    avoidable_duplicate_research_slots: avoidableDuplicateResearchSlots,
    safe_shared_identity_groups: sourceReplacementSharedGroups.length,
    policy: 'deduplicate research planning only when exact identity and field scope are proven equivalent; runtime authority remains species-id explicit until separately reviewed',
    targets: sourceReplacementResearchPlan,
  },
  deferred_not_applicable_feeding_sources: {
    rows: deferredNotApplicableFeedingSources,
    policy: 'feeding is not applicable, so weak legacy feedingProfile source URLs do not consume authority acquisition work; retain their plant/coral/environment sources in the relevant knowledge domains instead',
  },
  deferred_plant_knowledge_research: {
    rows: deferredPlantKnowledgeResearchRows,
    policy: 'plant environment/space source expansion remains visible for encyclopedia quality but does not block Compatibility/backend closure while the plant has no direct Compatibility decision surface',
  },
  deferred_content_research: {
    care_rows: deferredCareResearchRows,
    policy: 'care-only source expansion is visible but does not block Compatibility/backend closure; promote it when it creates a user-facing contradiction or enters a dedicated content-quality batch',
  },
  deferred_projection_debt: {
    missing_explicit_legacy_water_type: deferredProjectionDebt,
    policy: 'deferred unless it creates a runtime inconsistency; do not mechanically backfill 486 catalog rows',
  },
  next_batch: nextBatch,
  all_actionable: sorted,
};

writeFileSync('docs/species_authority_debt_queue.json', `${JSON.stringify(output, null, 2)}\n`);
const markdown = [
  '# Species Authority Debt Queue',
  '',
  'This queue combines user-facing catalog source quality with reviewed Knowledge / Compatibility decision impact. It is intentionally not a species-count expansion list.',
  '',
  `Actionable rows: ${sorted.length}; next batch: ${nextBatch.length}.`,
  `Lanes: ${Object.entries(laneCounts).map(([lane, count]) => `${lane}=${count}`).join(', ')}.`,
  `Resolved reviewed-source disagreements kept for audit but removed from active backlog: ${resolvedSourceDisagreements.length}.`,
  `Terminal identity evidence-ceiling holds excluded from active backlog and source replacement: ${terminalIdentityHolds.length}.`,
  `Feeding-not-applicable weak legacy sources excluded from feeding acquisition: ${deferredNotApplicableFeedingSources}.`,
  `Deferred plant encyclopedia research: ${deferredPlantKnowledgeResearchRows} rows with environment/space gaps outside the Compatibility decision surface.`,
  `Acquisition classes: ${Object.entries(acquisitionClassCounts).map(([kind, count]) => `${kind}=${count}`).join(', ')}.`,
  `Source-replacement research targets: ${sourceReplacementRows.length} object rows → ${sourceReplacementResearchPlan.length} effective exact-identity targets; ${avoidableDuplicateResearchSlots} duplicate research slots removed from planning across ${sourceReplacementSharedGroups.length} proven shared-identity groups.`,
  `Deferred legacy projection debt: ${deferredProjectionDebt} rows missing explicit fishData.waterType; these do not consume the active queue unless they cause runtime inconsistency.`,
  `Deferred care-content research: ${deferredCareResearchRows} rows; care-only gaps do not consume the active decision queue.`,
  '',
  '| Rank | Species | Lane | Score | Why |',
  '|---:|---|---|---:|---|',
  ...nextBatch.map(item => `| ${item.rank} | ${item.common_name} (${item.species_id}) | ${item.lane} | ${item.priority_score} | ${item.reasons.join(', ')} |`),
  '',
].join('\n');
writeFileSync('docs/species_authority_debt_queue.md', markdown);
console.log(JSON.stringify({ actionable: sorted.length, nextBatch: nextBatch.length, laneCounts, acquisitionClassCounts, sourceReplacementResearchTargets: { objectRows: sourceReplacementRows.length, effectiveResearchTargets: sourceReplacementResearchPlan.length, avoidableDuplicateResearchSlots, safeSharedIdentityGroups: sourceReplacementSharedGroups.length }, resolvedSourceDisagreements: resolvedSourceDisagreements.length, terminalIdentityHolds: terminalIdentityHolds.length, deferredNotApplicableFeedingSources, deferredPlantKnowledgeResearchRows, deferredProjectionDebt, deferredCareResearchRows, top10: nextBatch.slice(0, 10).map(item => ({ rank: item.rank, id: item.species_id, name: item.common_name, lane: item.lane, score: item.priority_score })) }, null, 2));
