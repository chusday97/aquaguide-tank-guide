import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { getCatalogCanonicalIdentity } from '../src/data/catalogCanonicalIdentity';
import { getPhase2Authority } from '../src/modules/knowledge/phase2AuthorityRegistry';

const queue = JSON.parse(readFileSync('docs/species_authority_debt_queue.json', 'utf8')) as {
  generation_policy: string;
  catalog_object_count: number;
  actionable_count: number;
  next_batch_size: number;
  lane_counts: Record<string, number>;
  resolved_source_disagreements: Array<{ species_id: string; field: string; resolution: string }>;
  terminal_identity_holds: Array<{ species_id: string; queue: string; gate: string }>;
  deferred_projection_debt: { missing_explicit_legacy_water_type: number; policy: string };
  deferred_content_research: { care_rows: number; policy: string };
  deferred_not_applicable_feeding_sources: { rows: number; policy: string };
  deferred_plant_knowledge_research: { rows: number; policy: string };
  authority_acquisition_class_counts: Record<string, number>;
  source_replacement_research_targets: { object_rows: number; effective_research_targets: number; avoidable_duplicate_research_slots: number; safe_shared_identity_groups: number; policy: string; targets: Array<{ scientific_name: string; species_ids: string[]; object_rows: number; shared_research_safe: boolean; targeted_fields?: string[] }> };
  next_batch: Array<{ rank: number; species_id: string; lane: string; priority_score: number; reasons: string[]; dependency: string | null }>;
  all_actionable: Array<{ species_id: string; scientific_name: string; lane: string; catalog_source_domain: string; dependency: string | null; feeding_projection_review_required?: boolean; targeted_fields?: string[]; reviewed_feeding_authority_status?: string | null; feeding_field_status?: string; life_type?: string; direct_compatibility_profile?: boolean; authority_acquisition_class?: string | null }>;
};

assert.equal(queue.generation_policy, 'deterministic_source_controlled_artifact');
assert.equal(queue.catalog_object_count, 486);
assert.equal(queue.next_batch_size, 50, 'authority debt queue should expose one bounded 50-row working batch');
assert.deepEqual(queue.next_batch.map(item => item.rank), Array.from({ length: 50 }, (_, index) => index + 1));
assert.ok(queue.actionable_count >= queue.next_batch_size);
assert.equal(queue.lane_counts.conflict_resolution, 0, 'all currently known reviewed-source conflicts should be either resolved at runtime or absent from the active backlog');
const compatibilityIdentityReview = JSON.parse(readFileSync('evaluation/product/compatibility-identity-review-queue.v1.json', 'utf8')) as {
  summary: { actionableManualIntervention: number; terminalEvidenceCeilingHolds: number };
  items: Array<{ speciesId: string; queue: string }>;
};
const liveIdentityRows = queue.all_actionable.filter(item => item.lane === 'identity_review');
const expectedLiveIds = compatibilityIdentityReview.items
  .filter(item => item.queue !== 'evidence_ceiling_hold')
  .map(item => item.speciesId).sort();
const actualLiveIds = liveIdentityRows.map(item => item.species_id).sort();
assert.equal(queue.lane_counts.identity_review, liveIdentityRows.length, 'lane count must equal actual live identity-review rows');
assert.equal(queue.lane_counts.identity_review, compatibilityIdentityReview.summary.actionableManualIntervention,
  'authority queue must track current actionable manual Compatibility identity interventions, not a historical fixed count');
assert.deepEqual(actualLiveIds, expectedLiveIds,
  'current identity review must match the independent Compatibility identity queue, without losing held trade names or reintroducing superseded identities');
assert.equal(actualLiveIds.includes('sp_0201'), false, 'reviewed L240 exact-object identity must not reenter the manual review queue');
assert.equal(compatibilityIdentityReview.summary.terminalEvidenceCeilingHolds, 68,
  'terminal identity evidence ceilings remain separately preserved, never silently promoted or discarded');
assert.equal(queue.terminal_identity_holds.length, 68, 'terminal evidence-ceiling identity holds must remain auditable but outside active work');
assert.ok(queue.lane_counts.identity_review > 0, 'ambiguous catalog identities must have a dedicated lane');
const weakCatalogRows = queue.all_actionable.filter(item => ['www.google.com', 'missing', 'invalid'].includes(item.catalog_source_domain));
const weakSourceGuardLanes = new Set(['identity_review', 'variant_projection_review', 'taxonomy_reconciliation', 'source_projection_sync', 'source_replacement']);
assert.ok(weakCatalogRows.every(item => (
  weakSourceGuardLanes.has(item.lane)
  || (item.lane === 'targeted_field_research' && ['reviewed_supported', 'inherited_reviewed'].includes(item.feeding_field_status || ''))
)), 'weak raw catalog sources must remain explicitly gated unless reviewed feeding authority is already satisfied and the row is active only for other targeted fields');
assert.equal(queue.source_replacement_research_targets.object_rows, queue.lane_counts.source_replacement, 'research planner must account for every source-replacement object row');
assert.ok(queue.source_replacement_research_targets.effective_research_targets <= queue.source_replacement_research_targets.object_rows, 'exact-identity planning may reduce research units but never increase them');
assert.equal(queue.source_replacement_research_targets.avoidable_duplicate_research_slots, queue.source_replacement_research_targets.object_rows - queue.source_replacement_research_targets.effective_research_targets);
assert.match(queue.source_replacement_research_targets.policy, /research planning only/i);
for (const target of queue.source_replacement_research_targets.targets.filter(item => item.shared_research_safe)) {
  assert.ok(target.species_ids.length > 1, 'shared research target must cover multiple exact-identity catalog objects');
  assert.equal(target.object_rows, target.species_ids.length);
}
assert.ok(queue.lane_counts.source_projection_sync >= 0, 'projection-only source drift must have its own lane');
assert.ok(queue.lane_counts.variant_projection_review > 0, 'reviewed variants and variant-like labels must be isolated from direct source replacement until feeding inheritance is reviewed');
assert.equal(queue.lane_counts.taxonomy_reconciliation, 0, 'trade-name/taxon ambiguity must be represented by the identity gate rather than a duplicate taxonomy-reconciliation lane');
assert.ok(queue.all_actionable.some(item => item.species_id === 'sp_0056' && item.lane === 'identity_review'), 'sp_0056 must move from taxonomy reconciliation to explicit identity review');
assert.equal(queue.deferred_not_applicable_feeding_sources.rows, 77, 'all feeding-not-applicable weak legacy sources must be visible but excluded from active feeding authority work');
assert.match(queue.deferred_not_applicable_feeding_sources.policy, /feeding is not applicable/i);
assert.equal(queue.deferred_plant_knowledge_research.rows, 66, 'plant environment/space research must remain visible without blocking Compatibility closure');
assert.match(queue.deferred_plant_knowledge_research.policy, /does not block Compatibility\/backend closure/i);
assert.ok(queue.deferred_projection_debt.missing_explicit_legacy_water_type > 400, 'legacy waterType projection debt should remain visible');
assert.match(queue.deferred_projection_debt.policy, /do not mechanically backfill/i);
assert.ok(queue.deferred_content_research.care_rows > 0, 'care-only research debt must remain visible');
assert.match(queue.deferred_content_research.policy, /does not block Compatibility\/backend closure/i);

const crystalShrimp = queue.all_actionable.find(item => item.species_id === 'sp_0002');
assert.equal(crystalShrimp?.lane, 'identity_review');
assert.equal(crystalShrimp?.dependency, 'resolve_identity_before_field_research');
const mysterySnailIds = ['sp_0429', 'sp_0456'] as const;
for (const id of mysterySnailIds) {
  const row = queue.all_actionable.find(item => item.species_id === id);
  assert.equal(row?.scientific_name, 'Pomacea bridgesii');
  assert.equal(row?.lane, 'identity_review', id + ' must remain identity-gated rather than returning to ordinary source replacement');
  assert.equal(row?.dependency, 'resolve_identity_before_field_research');
}
const terminalIds = new Set(queue.terminal_identity_holds.map(item => item.species_id));
assert.equal(queue.all_actionable.some(item => terminalIds.has(item.species_id)), false, 'terminal identity holds must never leak into source replacement or other active lanes');
const directSourceRows = queue.all_actionable.filter(item => item.lane === 'source_replacement');
const turtleWaveIds = new Set(['sp_0460','sp_0461','sp_0462','sp_0463','sp_0464','sp_0465','sp_0466']);
assert.equal(queue.all_actionable.some(item => turtleWaveIds.has(item.species_id)), false, 'Turtle Wave A must retire all seven exact catalog objects from actionable authority debt rather than moving them to another lane');
const jellyWaveIds = new Set(['sp_0377','sp_0378','sp_0379','sp_0380','sp_0381','sp_0382','sp_0383','sp_0384']);
assert.equal(queue.all_actionable.some(item => jellyWaveIds.has(item.species_id)), false, 'Jellyfish Wave B must retire all eight exact catalog objects from actionable authority debt rather than moving them to another lane');
const sourceProjectionRows = queue.all_actionable.filter(item => item.lane === 'source_projection_sync');
assert.ok(sourceProjectionRows.every(item => getPhase2Authority(item.species_id)?.feeding?.status === 'reviewed_supported'), 'projection sync lane must only contain rows with existing reviewed feeding authority');
assert.equal(directSourceRows.some(item => getPhase2Authority(item.species_id)?.feeding?.status === 'reviewed_supported'), false, 'source replacement must mean authority acquisition, not legacy projection sync');
assert.equal(directSourceRows.some(item => item.feeding_field_status === 'not_applicable'), false, 'feeding-not-applicable objects must never consume source-replacement work');
assert.ok(directSourceRows.every(item => item.authority_acquisition_class && item.authority_acquisition_class !== 'taxonomy_reconciliation'), 'every direct source-replacement row must expose an actionable evidence-acquisition class');
const taxonomyRows = queue.all_actionable.filter(item => item.lane === 'taxonomy_reconciliation');
assert.deepEqual(new Set(taxonomyRows.map(item => item.scientific_name)), new Set(), 'taxonomy reconciliation must stay empty once Heros trade-name ambiguity is owned by identity review');
const pleco = queue.all_actionable.find(item => item.species_id === 'sp_0026');
assert.notEqual(pleco?.lane, 'taxonomy_reconciliation', 'Hypostomus plecostomus exact-species feeding authority should retire the old feeding taxonomy-acquisition blocker');
assert.equal(getPhase2Authority('sp_0026')?.feeding?.status, 'reviewed_supported');
assert.equal(directSourceRows.some(item => Boolean(getCatalogCanonicalIdentity(item.species_id))), false, 'reviewed canonical variants must never be researched as if they were independent stable taxa');
assert.equal(directSourceRows.some(item => /(?:^|\\s)(?:var\\.|sp\\.|cf\\.|aff\\.)(?:\\s|$)/i.test(item.scientific_name)), false, 'variant-like scientific labels must leave the direct source-replacement lane');
const variantProjectionRows = queue.all_actionable.filter(item => item.lane === 'variant_projection_review');
assert.ok(variantProjectionRows.every(item => item.feeding_projection_review_required === true));
const targetedResearchRows = queue.all_actionable.filter(item => item.lane === 'targeted_field_research');
const inheritedWeakTargetedRows = targetedResearchRows.filter(item => ['www.google.com', 'missing', 'invalid'].includes(item.catalog_source_domain));
assert.ok(inheritedWeakTargetedRows.every(item => item.feeding_field_status === 'inherited_reviewed'), 'weak-source rows may enter targeted field research only after feeding is satisfied by reviewed inheritance');
assert.ok(inheritedWeakTargetedRows.every(item => !(item.targeted_fields || []).includes('feeding')), 'reviewed-inherited feeding must not remain an active targeted research field');
assert.ok(targetedResearchRows.every(item => (item.targeted_fields || []).length > 0));
assert.equal(targetedResearchRows.some(item => (item.targeted_fields || []).includes('care')), false, 'care-only research must be deferred rather than occupy the active decision queue');
assert.equal(targetedResearchRows.some(item => item.life_type === 'plant' && !item.direct_compatibility_profile), false, 'plant encyclopedia-only environment/space gaps must be deferred when they are outside the Compatibility decision surface');
assert.equal(queue.all_actionable.some(item => item.life_type === 'plant' && ['source_replacement','source_projection_sync','variant_projection_review','taxonomy_reconciliation'].includes(item.lane)), false, 'plants must not appear in feeding-source lanes when feeding is not applicable');

const oscarResolution = queue.resolved_source_disagreements.find(item => item.species_id === 'sp_0451' && item.field === 'environment.temperature');
assert.ok(oscarResolution, 'Oscar temperature source disagreement must remain auditable after runtime resolution');
assert.match(oscarResolution!.resolution, /22-25|22–25/);
const oscarActive = queue.all_actionable.find(item => item.species_id === 'sp_0451');
assert.notEqual(oscarActive?.lane, 'conflict_resolution', 'runtime-resolved source disagreements must not consume the active conflict queue');

for (let index = 1; index < queue.next_batch.length; index += 1) {
  assert.ok(queue.next_batch[index - 1].priority_score >= queue.next_batch[index].priority_score, 'next batch must be deterministically sorted by priority');
}
assert.ok(queue.all_actionable.some(item => item.catalog_source_domain === 'www.google.com'), 'legacy Google-source rows must remain auditable either behind identity/variant guards or as non-authoritative raw data while other decision fields remain under targeted research');

console.log(`species authority debt queue contract passed: ${queue.actionable_count} actionable rows, top ${queue.next_batch_size} selected`);
