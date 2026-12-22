import { getCompatibilityEvidenceAudit } from '../src/data/compatibilityEvidence';
import { applyReviewedCompatibilityBootstrap, getRuntimeReviewedFieldAuthority, resetRuntimeCompatibilityEvidenceForTest, type CompatibilityBootstrapResponse } from '../src/data/runtimeCompatibilityRegistry';
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { catalogFieldReviews, getApprovedCatalogFieldReviews, getCatalogFieldReviews, catalogContentVerifiedSourceIds, catalogFieldReviewSchema } from '../src/data/catalogFieldReviews';import { getCatalogReviewSourceCandidates } from '../src/data/catalogReviewSourceCandidates';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { executeSpeciesAddition, reviewSpeciesAdditions } from '../src/services/aquarium/species-addition.service';import type { Aquarium } from '../src/types';

const id = 'sp_0025';
const citation = 'm2-abwak-2008-banggai-conspecific-pair-aggression';
const fish = fishData.find(x => x.id === id);
assert.ok(fish && fish.scientificName === 'Pterapogon kauderni');
const records = getCatalogFieldReviews(id).filter(x => x.field === 'territoriality' && x.citationIds.includes(citation));
assert.equal(records.length, 1);
const candidate = records[0]!;
assert.ok(catalogFieldReviewSchema.safeParse(candidate).success);
assert.equal(candidate.usageScope, 'husbandry_decision');
assert.equal(candidate.status, 'draft');
assert.equal(candidate.resolution, null);
assert.equal(candidate.reviewedAt, null);
assert.deepEqual(candidate.proposedValue, { traits: ['conspecific_aggression_after_pair_formation'] });
const source = getCatalogReviewSourceCandidates(id).find(x => x.id === citation);
assert.ok(source);
assert.equal(source.reviewStatus, 'draft');
assert.equal(source.sourceType, 'professional_association');
assert.equal(source.url, 'https://abwak.org/wp-content/uploads/2020/06/Banggai-Cardinalfish-2008.pdf');
assert.equal(catalogContentVerifiedSourceIds.has(citation), false);
const secondSourceId = 'm2-hawaii-seagrant-2005-banggai-pair-social-aggression-corroboration';
const independentCorroboration = getCatalogReviewSourceCandidates(id).find(x => x.id === secondSourceId);
assert.ok(independentCorroboration, 'Independent husbandry corroboration must be in existing reviewer source queue');
assert.equal(independentCorroboration.sourceType, 'curated_husbandry');
assert.equal(independentCorroboration.reviewStatus, 'draft', 'NOAA hosting alone is not reuse permission');
assert.equal(independentCorroboration.url, 'https://repository.library.noaa.gov/view/noaa/41164/noaa_41164_DS1.pdf');
assert.equal(catalogContentVerifiedSourceIds.has(secondSourceId), false, 'Unverified license and PDF SHA must not be promoted');
assert.ok(!candidate.citationIds.includes(secondSourceId), 'Do not silently add supporting source to field approval citation list');
assert.ok(!getApprovedCatalogFieldReviews(id).some(x => x.field === 'territoriality'));
const coverage = getCompatibilityCoreFieldCoverageRow(fish);
assert.ok(coverage);
assert.equal(coverage.fields.territoriality.status, 'reviewed_unknown');
assert.notEqual(coverage.fields.territoriality.authoritySource, 'catalog_field_review');

const tank: Aquarium = {
  id: 'm2-banggai-source-scoped-two-three-real-test',
  name: 'Banggai local evidence pending',
  waterType: 'Saltwater',
  targetTemperature: '25',
  ph: '8.1',
  dimensions: { length: '180', width: '70', height: '65' },
  equipment: { filter: '桶滤', heater: true, oxygen: true, light: '普通灯' },  fishes: [],
};
const twoFish = reviewSpeciesAdditions({
  aquarium: tank, items: [{ fishId: id, quantity: 2 }], speciesCatalog: fishData,
});
assert.ok(twoFish);
const threeFish = reviewSpeciesAdditions({
  aquarium: tank, items: [{ fishId: id, quantity: 3 }], speciesCatalog: fishData,
});
assert.ok(threeFish);
assert.notEqual(twoFish.status, 'compatible', 'Unreviewed field cannot authorize stocking');
assert.notEqual(threeFish.status, 'compatible', 'Unreviewed field cannot authorize stocking');
assert.deepEqual(tank.fishes, [], 'Draft candidate cannot mutate aquarium');
// Only an isolated hypothetical approval fixture: the real source, science
// reviewer and rights authorization have NOT been promoted or signed.
const fieldCaution = 'conspecific_pair_aggression_context';
const planned = (quantity: number) => reviewSpeciesAdditions({
  aquarium: tank, items: [{ fishId: id, quantity }], speciesCatalog: fishData,
});
assert.ok(!twoFish.decision.warningRules.some(rule => rule.code === fieldCaution));
assert.ok(!threeFish.decision.warningRules.some(rule => rule.code === fieldCaution));
const hypotheticalReviewed = {
  ...candidate,
  status: 'reviewed' as const,
  resolution: 'supported' as const,
  reviewedAt: '2026-11-27T00:00:00.000Z',
};
catalogFieldReviews.push(hypotheticalReviewed);
try {
  // Status alone is insufficient: a source must also satisfy the existing
  // independent verified-citation gate before the Domain sees this risk.
  assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'territoriality').length, 0);
  assert.ok(!planned(2)?.decision.warningRules.some(rule => rule.code === fieldCaution));
  catalogContentVerifiedSourceIds.add(citation);
  try {
    // The published projection is immutable; mutating research-review arrays
    // must never create public authority. Test the supported DB bootstrap path
    // with an isolated, explicitly hypothetical partial-field response instead.
    assert.equal(getCompatibilityCoreFieldCoverageRow(fish).fields.territoriality.status, 'reviewed_unknown');
    assert.ok(!planned(2)?.decision.warningRules.some(rule => rule.code === fieldCaution));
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


    const field = 'territoriality' as const;
    const scopedSources = [{...source, reviewStatus:'reviewed' as const, version:1}];
    const authority: NonNullable<CompatibilityBootstrapResponse['fieldAuthorities']>[number] = {
      catalogKey:id, approvedFields:[field], version:1,
      fieldCitations:{[field]:scopedSources},
      fact:{
        id, waterType:'unknown', reviewed:false, lifeType:'fish', size:'Small',

        behaviorTraits:['conspecific_aggression_after_pair_formation'], predationTargets:[], evidenceIds:scopedSources.map(s=>s.id),
        compatibilityRequiredFacts:[field], compatibilityReviewedFacts:[field],
        compatibilityFactDispositions:{water:'research_pending',temperature:'research_pending',
          ph:'research_pending',adult_size:'research_pending',tank_size:'research_pending',
          social_behavior:'research_pending',territoriality:'ready',predation:'research_pending'},
      },
    };
    assert.equal(applyReviewedCompatibilityBootstrap(base).source,'reviewed-db');
    assert.equal(applyReviewedCompatibilityBootstrap({...base,fieldAuthorities:[authority]}).source,'reviewed-db');
    const hydrated=getRuntimeReviewedFieldAuthority(id);
    assert.ok(hydrated);
    assert.equal(hydrated.fact.reviewed,false);
    assert.deepEqual(hydrated.approvedFields,[field]);
    assert.equal(hydrated.fact.compatibilityFactDispositions?.[field],'ready');
    assert.ok(!planned(1)?.decision.warningRules.some(rule => rule.code === fieldCaution),
      'One candidate cannot imply that conspecific pair formation occurred');
    for (const quantity of [2, 3]) {
      const result = planned(quantity);
      assert.ok(result);
      assert.equal(result.status, 'insufficient_data');
      assert.equal(result.policy, 'complete_information');
      const risk = result.decision.warningRules.find(rule => rule.code === fieldCaution);
      assert.ok(risk, 'Exact signed field must reach official risk warnings');
      assert.equal(risk.reviewStatus, 'reviewed');
      assert.deepEqual(risk.citations.map(source => source.id), [citation],
        'Warning must carry only its actual reviewed field source');
      assert.ok(risk.evidence.includes('配对后') && risk.evidence.includes('不能判定已经配对'));
      assert.ok(result.keyRules.some(rule => rule.code === fieldCaution),
        'Partial reviewed risk must remain visible with the missing-profile hold');
      assert.ok(result.keyRules.some(rule => rule.code === 'species_runtime_profile_missing'));
      const attempt = executeSpeciesAddition({
        aquarium: tank, aquariums: [tank], items: [{ fishId: id, quantity }],
        speciesCatalog: fishData, confirmedCaution: true,
      });
      assert.equal(attempt.added, false, 'Single risk approval cannot authorize stocking');
      assert.deepEqual(tank.fishes, []);
    }
    // Actual two-/three-SPECIES plans (rather than 2/3 individuals only).
    // The reviewed warning applies to Banggai conspecific quantities, not
    // unsupported cross-species aggression or a generic positive PairRule.
    for (const fishIds of [['sp_0023'], ['sp_0023', 'sp_0024']]) {
      assert.ok(fishIds.every(key => fishData.some(item => item.id === key)));
      const mixed = reviewSpeciesAdditions({
        aquarium: tank, speciesCatalog: fishData,
        items: [{ fishId: id, quantity: 2 }, ...fishIds.map(fishId => ({ fishId, quantity: 1 }))],
      });
      assert.ok(mixed);
      assert.notEqual(mixed.policy, 'allow');
      const warning = mixed.decision.warningRules.find(rule => rule.code === fieldCaution);
      assert.ok(warning, 'Conspecific pair risk must survive mixed-species aggregation');
      assert.deepEqual(warning.citations.map(source => source.id), [citation]);
      const noConspecificPair = reviewSpeciesAdditions({
        aquarium: tank, speciesCatalog: fishData,
        items: [{ fishId: id, quantity: 1 }, ...fishIds.map(fishId => ({ fishId, quantity: 1 }))],
      });
      assert.ok(noConspecificPair);
      assert.ok(!noConspecificPair.decision.warningRules.some(rule => rule.code === fieldCaution),
        'Do not claim cross-species aggression from single Banggai');
    }
  } finally {
    resetRuntimeCompatibilityEvidenceForTest();
    catalogContentVerifiedSourceIds.delete(citation);
  }
} finally {
  catalogFieldReviews.pop();
}
assert.equal(getApprovedCatalogFieldReviews(id).filter(x => x.field === 'territoriality').length, 0);
assert.ok(!planned(2)?.decision.warningRules.some(rule => rule.code === fieldCaution));
console.log('AQUA_M2_BANGGAI_ISOLATED_APPROVAL_RISK_DELTA_PASS', JSON.stringify({
  cases: [1, 2, 3], sourceId: citation,
  realApproval: false, scientificAndRightsSignatures: false,
  fixtureOnlyRiskDelta: true, realProductDelta: false,
  permittedStocking: false,
}));
console.log('AQUA_M2_BANGGAI_REAL_HUSBANDRY_FIELD_DRAFT_GATE_PASS', JSON.stringify({
  speciesId: id, field: candidate.field,
  twoFishStatus: twoFish.status, threeFishStatus: threeFish.status,
  approvedNewFields: 0, positivePairPermissions: 0,
  scienceSignature: false, rightsSignature: false, productionWrites: 0,
}));
