import { getCompatibilityEvidenceAudit } from '../src/data/compatibilityEvidence';
import { applyReviewedCompatibilityBootstrap, getRuntimeReviewedFieldAuthority, resetRuntimeCompatibilityEvidenceForTest, type CompatibilityBootstrapResponse } from '../src/data/runtimeCompatibilityRegistry';
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { catalogFieldReviews, catalogContentVerifiedSourceIds, getApprovedCatalogFieldReviews, getCatalogFieldReviews } from '../src/data/catalogFieldReviews';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { executeSpeciesAddition, reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';
import type { Aquarium } from '../src/types';

const id = 'sp_0458';
const riskCode = 'conspecific_group_behavior_without_minimum';
const expectedSources = ['m2-ccby-gong2025-kryptopterus-schooling', 'm2-ccby-smith2023-kryptopterus-welfare'];
const fish = fishData.find(x => x.id === id);
assert.ok(fish && fish.scientificName === 'Kryptopterus vitreolus');
const candidate = getCatalogFieldReviews(id).find(x => x.field === 'social_behavior' && expectedSources.every(s => x.citationIds.includes(s)));
assert.ok(candidate);
assert.equal(candidate.status, 'draft');
assert.equal(candidate.reviewedAt, null);
assert.deepEqual(candidate.proposedValue, { mode: 'group', minimumGroupSize: null });
assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'social_behavior').length, 0);
expectedSources.forEach(sourceId => assert.equal(catalogContentVerifiedSourceIds.has(sourceId), false));
assert.equal(getCompatibilityCoreFieldCoverageRow(fish).fields.social_behavior.status, 'reviewed_unknown');

const tank: Aquarium = {
  id: 'm2-glasscatfish-conditional-field-qa', name: 'Isolated glass catfish field QA',
  waterType: 'Freshwater', targetTemperature: '25', ph: '7',
  dimensions: { length: '120', width: '50', height: '50' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' }, fishes: [],
};
const plan = (quantity: number, additionalSpecies: string[] = []) => reviewSpeciesAdditions({
  aquarium: tank, speciesCatalog: fishData,
  items: [{ fishId: id, quantity }, ...additionalSpecies.map(fishId => ({ fishId, quantity: 1 }))],
});
for (const q of [1, 2, 3]) {
  const result = plan(q);
  assert.ok(result);
  assert.equal(result.status, 'insufficient_data');
  assert.ok(!result.decision.warningRules.some(rule => rule.code === riskCode));
  assert.ok(!result.keyRules.some(rule => rule.code === riskCode));
}
const fixture = { ...candidate, status: 'reviewed' as const, resolution: 'supported' as const, reviewedAt: '2026-11-27T00:00:00Z' };
catalogFieldReviews.push(fixture);
try {
  assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'social_behavior').length, 0);
  assert.ok(!plan(2)?.decision.warningRules.some(rule => rule.code === riskCode));
  expectedSources.forEach(sourceId => catalogContentVerifiedSourceIds.add(sourceId));
  try {
    // The published projection is immutable; mutating research-review arrays
    // must never create public authority. Test the supported DB bootstrap path
    // with an isolated, explicitly hypothetical partial-field response instead.
    assert.equal(getCompatibilityCoreFieldCoverageRow(fish).fields.social_behavior.status, 'reviewed_unknown');
    assert.ok(!plan(2)?.decision.warningRules.some(rule => rule.code === riskCode));
    resetRuntimeCompatibilityEvidenceForTest();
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

    const fixtureSources = [
     {id:expectedSources[0],title:'Gong et al. exact glass catfish schooling',publisher:'Bioinspiration & Biomimetics',url:'https://doi.org/10.1088/1748-3190/ae17fd',sourceType:'peer_reviewed' as const,reviewStatus:'reviewed' as const,version:1},
     {id:expectedSources[1],title:'Smith et al. fish welfare',publisher:'Animals',url:'https://doi.org/10.3390/ani13162548',sourceType:'peer_reviewed' as const,reviewStatus:'reviewed' as const,version:1},
    ];

    const field = 'social_behavior' as const;
    const scopedSources = fixtureSources;
    const authority: NonNullable<CompatibilityBootstrapResponse['fieldAuthorities']>[number] = {
      catalogKey:id, approvedFields:[field], version:1,
      fieldCitations:{[field]:scopedSources},
      fact:{
        id, waterType:'unknown', reviewed:false, lifeType:'fish', size:'Small',
        socialMode: 'group', minimumGroupSize: null,
        behaviorTraits:[], predationTargets:[], evidenceIds:scopedSources.map(s=>s.id),
        compatibilityRequiredFacts:[field], compatibilityReviewedFacts:[field],
        compatibilityFactDispositions:{water:'research_pending',temperature:'research_pending',
          ph:'research_pending',adult_size:'research_pending',tank_size:'research_pending',
          social_behavior:'ready',territoriality:'research_pending',predation:'research_pending'},
      },
    };
    assert.equal(applyReviewedCompatibilityBootstrap(base).source,'reviewed-db');
    assert.equal(applyReviewedCompatibilityBootstrap({...base,fieldAuthorities:[authority]}).source,'reviewed-db');
    const hydrated=getRuntimeReviewedFieldAuthority(id);
    assert.ok(hydrated);
    assert.equal(hydrated.fact.reviewed,false);
    assert.deepEqual(hydrated.approvedFields,[field]);
    assert.equal(hydrated.fact.compatibilityFactDispositions?.[field],'ready');
    for (const quantity of [1, 2, 3]) {
      const result = plan(quantity);
      assert.ok(result);
      assert.equal(result.status, 'insufficient_data');
      assert.equal(result.policy, 'complete_information');
      const risk = result.decision.warningRules.find(rule => rule.code === riskCode);
      assert.ok(risk);
      assert.equal(risk.reviewStatus, 'reviewed');
      assert.deepEqual(risk.citations.map(source => source.id).sort(), [...expectedSources].sort());
      assert.deepEqual(risk.affectedSpeciesIds, [id]);
      assert.ok(risk.evidence.includes('没有经过核验的最低饲养数量'));
      assert.ok(result.keyRules.some(rule => rule.code === riskCode));
      assert.ok(result.keyRules.some(rule => rule.code === 'species_runtime_profile_missing'));
      assert.ok(!result.decision.warningRules.some(rule => rule.code === 'minimum_group_not_met'));
      const attempted = executeSpeciesAddition({
        aquarium: tank, aquariums: [tank], speciesCatalog: fishData,
        items: [{ fishId: id, quantity }], confirmedCaution: true,
      });
      assert.equal(attempted.added, false);
      assert.deepEqual(tank.fishes, []);
    }
    for (const mixedIds of [['sp_0042'], ['sp_0042', 'sp_0053']]) {
      assert.ok(mixedIds.every(key => fishData.some(item => item.id === key)));
      const mixed = plan(2, mixedIds);
      assert.ok(mixed);
      assert.notEqual(mixed.policy, 'allow');
      const scoped = mixed.decision.warningRules.find(rule => rule.code === riskCode);
      assert.ok(scoped);
      assert.deepEqual(scoped.citations.map(source => source.id).sort(), [...expectedSources].sort());
      assert.deepEqual(scoped.affectedSpeciesIds, [id]);
    }
  } finally {
    resetRuntimeCompatibilityEvidenceForTest();
    expectedSources.forEach(sourceId => catalogContentVerifiedSourceIds.delete(sourceId));
  }
} finally {
  catalogFieldReviews.pop();
}
assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'social_behavior').length, 0);
assert.ok(!plan(2)?.decision.warningRules.some(rule => rule.code === riskCode));
console.log('AQUA_M2_GLASSCATFISH_EXACT_FIELD_CONSUMPTION_GATE_PASS', JSON.stringify({
  speciesId: id, field: 'social_behavior', testedQuantities: [1,2,3], mixedSpeciesCounts: [2,3],
  fixtureOnlySources: expectedSources, actualApprovedNewFields: 0,
  actualReviewStatus: 'draft', minimumGroupSize: null,
  independentScienceAndRightsSignatures: false,
  positiveStockingPermission: false, productionWrites: 0,
}));
