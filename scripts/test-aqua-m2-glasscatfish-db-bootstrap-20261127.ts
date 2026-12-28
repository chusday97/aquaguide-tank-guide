import assert from 'node:assert/strict';
import { getCompatibilityEvidenceAudit } from '../src/data/compatibilityEvidence';
import { fishData } from '../src/data/fishData';
import {
  applyReviewedCompatibilityBootstrap, getRuntimeCompatibilityStatus,
  getRuntimeReviewedFieldAuthority, resetRuntimeCompatibilityEvidenceForTest,
  type CompatibilityBootstrapResponse,
} from '../src/data/runtimeCompatibilityRegistry';
import { reviewSpeciesAdditions, executeSpeciesAddition } from '../src/services/aquarium/species-addition.service';
import type { Aquarium } from '../src/types';

const audit = getCompatibilityEvidenceAudit();
const toSource = (source: (typeof audit.reviewedProfiles)[number]['citations'][number]) => ({
  id: source.id, title: source.title, publisher: source.publisher, url: source.url,
  sourceType: source.sourceType, reviewStatus: 'reviewed' as const, version: 1,
});
const base: CompatibilityBootstrapResponse = {
  authority: 'reviewed-db',
  counts: { profiles: audit.reviewedProfiles.length, pairRules: audit.reviewedPairRules.length },
  profiles: audit.reviewedProfiles.map(profile => ({
    catalogKey: profile.speciesId,
    behaviorTraits: [...profile.behaviorTraits],
    minimumGroupSize: profile.minimumGroupSize,
    predationTargets: [...profile.predationTargets],
    confidence: profile.confidence,
    reviewStatus: 'reviewed' as const,
    citations: profile.citations.map(toSource),
    requiredFacts: [...(profile.requiredFacts || [])],
    ...(profile.stockingGuidance ? {
      stockingGuidance: {
        ...profile.stockingGuidance,
        constraints: [...profile.stockingGuidance.constraints],
        evidenceIds: [...profile.stockingGuidance.evidenceIds],
      },
    } : {}),
    stageRiskRules: audit.reviewedStageRiskProfiles.filter(rule => rule.speciesId === profile.speciesId).map(rule => ({
      ruleKey: `${rule.speciesId}:${rule.riskType}`,
      youngerStages: [...rule.youngerStages], olderStages: [...rule.olderStages],
      verdict: rule.verdict, riskType: rule.riskType, reason: rule.reason,
      mitigation: [...rule.mitigation], basis: rule.basis,
      confidence: rule.confidence, reviewStatus: 'reviewed' as const,
      citations: rule.citations.map(toSource),
    })),
    version: 1,
  })),
  pairRules: audit.reviewedPairRules.map(rule => ({
    catalogKeys: [...rule.speciesIds].sort() as [string, string],
    verdict: rule.verdict, riskType: rule.riskType, reason: rule.reason,
    mitigation: [...rule.mitigation], basis: rule.basis,
    confidence: rule.confidence, reviewStatus: 'reviewed' as const,
    citations: rule.citations.map(toSource), version: 1,
  })),
};
const field = 'social_behavior' as const;
const id = 'sp_0458';
const sourceId = 'm2-ccby-gong2025-kryptopterus-schooling';
const source = {
  id: sourceId,
  title: 'Gong et al. (2025) controlled conspecific schooling',
  publisher: 'Bioinspiration & Biomimetics', url: 'https://doi.org/10.1088/1748-3190/ae17fd',
  sourceType: 'university' as const,
  reviewStatus: 'reviewed' as const,
  version: 1,
};
const scopedAuthority: NonNullable<CompatibilityBootstrapResponse['fieldAuthorities']>[number] = {
  catalogKey: id, approvedFields: [field], version: 1,
  fieldCitations: { social_behavior: [source] },
  fact: {
    id, waterType: 'unknown', reviewed: false,
    lifeType: 'fish', size: 'Small',
    socialMode: 'group', minimumGroupSize: null,
    behaviorTraits: [], predationTargets: [], evidenceIds: [sourceId],
    compatibilityRequiredFacts: [field],
    compatibilityReviewedFacts: [field],
    compatibilityFactDispositions: {
      water: 'research_pending', temperature: 'research_pending',
      ph: 'research_pending', adult_size: 'research_pending',
      tank_size: 'research_pending', social_behavior: 'ready',
      territoriality: 'research_pending', predation: 'research_pending',
    },
  },
};
const tank: Aquarium = {
  id: 'm2-private-db-bootstrap-qa', name: 'Read-only partial field bootstrap QA',
  waterType: 'Freshwater', targetTemperature: '25', ph: '7',
  dimensions: { length: '120', width: '50', height: '50' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },
  fishes: [],
};
const plan = (quantity: number, others: string[] = []) => reviewSpeciesAdditions({
  aquarium: tank, speciesCatalog: fishData,
  items: [{ fishId: id, quantity }, ...others.map(fishId => ({ fishId, quantity: 1 }))],
});
try {
  resetRuntimeCompatibilityEvidenceForTest();
  assert.equal(getRuntimeReviewedFieldAuthority(id), undefined);
  assert.equal(applyReviewedCompatibilityBootstrap(base).source, 'reviewed-db');
  const baseline = plan(2);
  assert.ok(baseline);
  assert.ok(!baseline.keyRules.some(rule => rule.code === 'conspecific_group_behavior_without_minimum'));
  const beforeVersion = getRuntimeCompatibilityStatus().authorityVersion;
  assert.equal(applyReviewedCompatibilityBootstrap({ ...base, fieldAuthorities: [scopedAuthority] }).source, 'reviewed-db');
  assert.notEqual(getRuntimeCompatibilityStatus().authorityVersion, beforeVersion, 'Partial reviewed field must change authority version');
  const hydrated = getRuntimeReviewedFieldAuthority(id);
  assert.ok(hydrated);
  assert.equal(hydrated.fact.reviewed, false, 'One field must not become full reviewed Profile');
  assert.ok(hydrated.fact.behaviorTraits?.includes('conspecific_group_behavior_documented_no_minimum'));
  for (const qty of [1, 2, 3]) {
    const result = plan(qty);
    assert.ok(result);
    assert.equal(result.status, 'insufficient_data');
    assert.equal(result.policy, 'complete_information');
    const risk = result.decision.warningRules.find(rule => rule.code === 'conspecific_group_behavior_without_minimum');
    assert.ok(risk, 'Approved DB partial field must reach official compatibility warning');
    assert.deepEqual(risk.citations.map(s => s.id), [sourceId]);
    assert.deepEqual(risk.affectedSpeciesIds, [id]);
    assert.ok(result.keyRules.some(rule => rule.code === 'conspecific_group_behavior_without_minimum'));
    assert.ok(!result.decision.warningRules.some(rule => rule.code === 'minimum_group_not_met'));
    assert.equal(executeSpeciesAddition({
      aquarium: tank, aquariums: [tank], speciesCatalog: fishData,
      items: [{ fishId: id, quantity: qty }], confirmedCaution: true,
    }).added, false);
  }
  for (const others of [['sp_0042'], ['sp_0042','sp_0053']]) {
    const result = plan(2, others);
    assert.ok(result);
    assert.notEqual(result.policy, 'allow');
    const rule = result.decision.warningRules.find(r => r.code === 'conspecific_group_behavior_without_minimum');
    assert.ok(rule);
    assert.deepEqual(rule.citations.map(s => s.id), [sourceId]);
    assert.deepEqual(rule.affectedSpeciesIds, [id]);
  }
  assert.deepEqual(tank.fishes, []);
  // A forged, unreviewed source must invalidate the entire partial DB payload.
  const invalid = {
    ...scopedAuthority,
    fieldCitations: { social_behavior: [{ ...source, reviewStatus: 'draft' as const }] },
  };
  assert.equal(applyReviewedCompatibilityBootstrap({
    ...base, fieldAuthorities: [invalid as unknown as typeof scopedAuthority],  }).source, 'static-fallback');
  assert.equal(getRuntimeReviewedFieldAuthority(id), undefined);
  assert.ok(!plan(2)?.keyRules.some(rule => rule.code === 'conspecific_group_behavior_without_minimum'));
} finally {
  resetRuntimeCompatibilityEvidenceForTest();
}
console.log('AQUA_M2_DB_FIELD_BOOTSTRAP_TO_USER_DECISION_CONTRACT_PASS', JSON.stringify({
  speciesId: id, field, fixtureOnly: true, actualLiveReviewedRows: 0,
  readyWhenActuallyApproved: true, quantities: [1,2,3], mixedSpeciesCounts: [2,3],
  sourceScopeExact: true, unsupportedGroupMinimum: null,
  statusRemainsInsufficientData: true, allowedStocking: false,
  forgedUnreviewedSourceRejected: true, productionWrites: 0,
}));
