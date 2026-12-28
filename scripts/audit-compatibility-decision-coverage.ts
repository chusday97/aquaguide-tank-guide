import fs from 'node:fs';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfile } from '../src/data/compatibilityEvidence';
import { evaluateCompatibilityDecision } from '../src/modules/knowledge/compatibilityKnowledge';
import { getLifeType, isSaltwaterSpecies } from '../src/modules/species/species.service';
import { buildCompatibilityCoreFieldCoverage, type CompatibilityFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getCompatibilityDataLimitationReason } from '../src/services/compatibility/compatibility-decision-plan.service';
import { COMPATIBILITY_DECISION_REQUIRED_FACTS } from '../packages/contracts/src/catalog';

type Status = 'compatible' | 'caution' | 'not_recommended' | 'insufficient_data';
type WaterGroup = 'freshwater' | 'saltwater';
type SurfaceName = 'catalog' | 'identityReady' | 'decisionReady' | 'genericReady';
type InputMode = 'complete' | 'minimal';

type PairSurface = {
  species: number;
  pairs: number;
  statuses: Record<Status, number>;
  insufficientReasons: Record<string, number>;
  directVerdictRate: number;
  topUnknownSpecies: Array<{
    speciesId: string;
    name: string;
    scientificName: string;
    pairCount: number;
    identityReadiness: CompatibilityFieldCoverageRow['identityReadiness'];
    decisionReady: boolean;
    genericOnboardingReady: boolean;
  }>;
  sampleUnknownPairs: Array<{
    speciesIds: [string, string];
    names: [string, string];
    reason: string;
    ruleCodes: string[];
  }>;
};

const outputPath = 'evaluation/product/compatibility-decision-coverage.v1.json';
const coverage = buildCompatibilityCoreFieldCoverage();
const coverageById = new Map(coverage.rows.map(row => [row.speciesId, row]));
const catalogFish = fishData.filter(fish => getLifeType(fish) === 'fish');
const identityReadyStatuses = new Set(['reviewed_canonical_variant', 'reviewed_direct_identity', 'legacy_reviewed_catalog_object']);
const decisionFactSet = new Set<string>(COMPATIBILITY_DECISION_REQUIRED_FACTS);
const identityReadyRows = coverage.rows.filter(row => row.lifeType === 'fish' && identityReadyStatuses.has(row.identityReadiness));
const identityReadyDecisionHeldRows = identityReadyRows.filter(row => !row.decisionReady);
const decisionHoldCohortMap = new Map<string, { reasonCode: string; fields: string[]; speciesIds: string[] }>();
for (const row of identityReadyDecisionHeldRows) {
  const hardMissing = Object.entries(row.fields).filter(([field, cell]) => (
    decisionFactSet.has(field) && cell.disposition !== 'ready' && cell.disposition !== 'not_applicable'
  ));
  const reasonCode = hardMissing.map(([, cell]) => cell.reasonCode ?? 'unknown').sort()[0] ?? 'unknown';
  const fields = hardMissing.map(([field]) => field).sort();
  const key = JSON.stringify({ reasonCode, fields });
  const cohort = decisionHoldCohortMap.get(key) ?? { reasonCode, fields, speciesIds: [] };
  cohort.speciesIds.push(row.speciesId);
  decisionHoldCohortMap.set(key, cohort);
}
const decisionHoldCohorts = [...decisionHoldCohortMap.values()]
  .map(cohort => ({ ...cohort, speciesIds: cohort.speciesIds.sort(), speciesCount: cohort.speciesIds.length }))
  .sort((a, b) => b.speciesCount - a.speciesCount || a.reasonCode.localeCompare(b.reasonCode));
const machineActionableIdentityReadyDecisionHeldFish = identityReadyDecisionHeldRows.filter(row => (
  Object.entries(row.fields).some(([field, cell]) => decisionFactSet.has(field) && cell.disposition === 'targeted_source_expansion')
)).length;

const makeTank = (waterGroup: WaterGroup, inputMode: InputMode = 'complete') => ({
  id: `coverage-${waterGroup}-${inputMode}`,
  name: `Coverage ${waterGroup} ${inputMode}`,
  fishes: [],
  dimensions: { length: '300', width: '100', height: '80' },
  ...(inputMode === 'complete'
    ? {
        waterType: waterGroup === 'saltwater' ? 'Saltwater' as const : 'Freshwater' as const,
        targetTemperature: '25',
        equipment: { filter: '桶滤' as const, heater: true, oxygen: true, light: '普通灯' as const },
      }
    : {}),
});

const quantityFor = (speciesId: string) => Math.max(
  1,
  getReviewedCompatibilityProfile(speciesId)?.minimumGroupSize ?? 1,
);

const directVerdictRate = (statuses: Record<Status, number>, total: number) => (
  total === 0 ? 1 : 1 - statuses.insufficient_data / total
);

const surfacePredicates: Record<SurfaceName, (row: CompatibilityFieldCoverageRow) => boolean> = {
  catalog: () => true,
  identityReady: row => identityReadyStatuses.has(row.identityReadiness),
  decisionReady: row => row.decisionReady,
  genericReady: row => row.genericOnboardingReady,
};

const auditSurface = (
  waterGroup: WaterGroup,
  surface: SurfaceName,
  inputMode: InputMode = 'complete',
): PairSurface => {
  const source = catalogFish
    .filter(fish => (waterGroup === 'saltwater') === isSaltwaterSpecies(fish))
    .filter(fish => {
      const row = coverageById.get(fish.id);
      return row ? surfacePredicates[surface](row) : false;
    });

  const statuses: Record<Status, number> = {
    compatible: 0,
    caution: 0,
    not_recommended: 0,
    insufficient_data: 0,
  };
  const insufficientReasons = new Map<string, number>();
  const unknownSpecies = new Map<string, number>();
  const sampleUnknownPairs: PairSurface['sampleUnknownPairs'] = [];
  let pairs = 0;

  for (let leftIndex = 0; leftIndex < source.length; leftIndex += 1) {
    for (let rightIndex = leftIndex + 1; rightIndex < source.length; rightIndex += 1) {
      pairs += 1;
      const left = source[leftIndex];
      const right = source[rightIndex];
      const decision = evaluateCompatibilityDecision({
        tank: makeTank(waterGroup, inputMode),
        items: [
          { species: left, quantity: quantityFor(left.id), origin: 'existing' },
          { species: right, quantity: quantityFor(right.id), origin: 'candidate' },
        ],
      });

      statuses[decision.status] += 1;

      if (decision.status !== 'insufficient_data') continue;

      const reason = getCompatibilityDataLimitationReason(decision) ?? 'other';
      insufficientReasons.set(reason, (insufficientReasons.get(reason) ?? 0) + 1);
      unknownSpecies.set(left.id, (unknownSpecies.get(left.id) ?? 0) + 1);
      unknownSpecies.set(right.id, (unknownSpecies.get(right.id) ?? 0) + 1);

      if (sampleUnknownPairs.length < 25) {
        sampleUnknownPairs.push({
          speciesIds: [left.id, right.id],
          names: [left.name, right.name],
          reason,
          ruleCodes: decision.metadata.domainRuleCodes,
        });
      }
    }
  }

  const topUnknownSpecies = [...unknownSpecies.entries()]
    .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
    .slice(0, 30)
    .map(([speciesId, pairCount]) => {
      const fish = fishData.find(item => item.id === speciesId);
      const row = coverageById.get(speciesId);
      if (!fish || !row) throw new Error(`Coverage audit lost species row: ${speciesId}`);
      return {
        speciesId,
        name: fish.name,
        scientificName: fish.scientificName,
        pairCount,
        identityReadiness: row.identityReadiness,
        decisionReady: row.decisionReady,
        genericOnboardingReady: row.genericOnboardingReady,
      };
    });

  return {
    species: source.length,
    pairs,
    statuses,
    insufficientReasons: Object.fromEntries(
      [...insufficientReasons.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])),
    ),
    directVerdictRate: Number((directVerdictRate(statuses, pairs) * 100).toFixed(2)),
    topUnknownSpecies,
    sampleUnknownPairs,
  };
};

const surfaces = Object.fromEntries(
  (['catalog', 'identityReady', 'decisionReady', 'genericReady'] as SurfaceName[]).map(surface => [
    surface,
    {
      freshwater: auditSurface('freshwater', surface),
      saltwater: auditSurface('saltwater', surface),
    },
  ]),
) as Record<SurfaceName, Record<WaterGroup, PairSurface>>;

const minimalInputSurfaces = Object.fromEntries(
  (['decisionReady', 'genericReady'] as const).map(surface => [
    surface,
    {
      freshwater: auditSurface('freshwater', surface, 'minimal'),
      saltwater: auditSurface('saltwater', surface, 'minimal'),
    },
  ]),
) as Record<'decisionReady' | 'genericReady', Record<WaterGroup, PairSurface>>;

const result = {
  version: 1,
  kind: 'compatibility_decision_coverage',
  generatedAt: new Date().toISOString(),
  policy: {
    purpose: 'Measure direct-verdict coverage separately from engine correctness and authority readiness.',
    pairUnit: 'unordered_same_water_group_fish_pair',
    tankAssumption: 'Large fully-equipped representative tank with explicit water type and 25C target; quantities honor reviewed minimum group size when available.',
    minimalInputTankAssumption: 'Tank dimensions are present; water type, exact temperature, pH, hardness and equipment are unreported. Same-water species authority must carry optional context without fabricating a missing-data blocker.',
    surfaceDefinitions: {
      catalog: 'Every catalog object classified as fish.',
      identityReady: 'Both objects pass the canonical Compatibility identity-readiness gate.',
      decisionReady: 'Both objects have enough reviewed hard facts for a useful Compatibility decision.',
      genericReady: 'Both objects satisfy the strict 8/8 generic onboarding authority contract.',
    },
    interpretation: {
      catalogUnknownsAreNotEngineFailures: true,
      identityOrEvidenceHoldsRemainFailClosed: true,
      decisionReadyInsufficientDataIsRegression: true,
      decisionReadyMinimalInputInsufficientDataIsRegression: true,
      doNotRelaxAuthorityToImproveCoverageRate: true,
    },
  },
  summary: {
    catalogFish: catalogFish.length,
    decisionReadyFish: coverage.rows.filter(row => row.lifeType === 'fish' && row.decisionReady).length,
    genericReadyFish: coverage.rows.filter(row => row.lifeType === 'fish' && row.genericOnboardingReady).length,
    hardDecisionHeldFish: coverage.rows.filter(row => row.lifeType === 'fish' && !row.decisionReady).length,
    identityReadyFish: identityReadyRows.length,
    identityReadyDecisionHeldFish: identityReadyDecisionHeldRows.length,
    machineActionableIdentityReadyDecisionHeldFish,
    decisionReadyPairInsufficient: (
      surfaces.decisionReady.freshwater.statuses.insufficient_data
      + surfaces.decisionReady.saltwater.statuses.insufficient_data
    ),
    genericReadyPairInsufficient: (
      surfaces.genericReady.freshwater.statuses.insufficient_data
      + surfaces.genericReady.saltwater.statuses.insufficient_data
    ),
    decisionReadyMinimalInputPairInsufficient: (
      minimalInputSurfaces.decisionReady.freshwater.statuses.insufficient_data
      + minimalInputSurfaces.decisionReady.saltwater.statuses.insufficient_data
    ),
    genericReadyMinimalInputPairInsufficient: (
      minimalInputSurfaces.genericReady.freshwater.statuses.insufficient_data
      + minimalInputSurfaces.genericReady.saltwater.statuses.insufficient_data
    ),
  },
  fieldCoverageSummary: coverage.summary,
  authorityGapCohorts: decisionHoldCohorts,
  surfaces,
  minimalInputSurfaces,
};

fs.mkdirSync('evaluation/product', { recursive: true });
fs.writeFileSync(outputPath, `${JSON.stringify(result, null, 2)}\n`);

console.log(JSON.stringify({
  outputPath,
  summary: result.summary,
  freshwater: Object.fromEntries(
    Object.entries(surfaces).map(([name, groups]) => [name, {
      species: groups.freshwater.species,
      pairs: groups.freshwater.pairs,
      directVerdictRate: groups.freshwater.directVerdictRate,
      insufficientData: groups.freshwater.statuses.insufficient_data,
    }]),
  ),
  saltwater: Object.fromEntries(
    Object.entries(surfaces).map(([name, groups]) => [name, {
      species: groups.saltwater.species,
      pairs: groups.saltwater.pairs,
      directVerdictRate: groups.saltwater.directVerdictRate,
      insufficientData: groups.saltwater.statuses.insufficient_data,
    }]),
  ),
  minimalInput: {
    freshwater: {
      decisionReady: {
        pairs: minimalInputSurfaces.decisionReady.freshwater.pairs,
        directVerdictRate: minimalInputSurfaces.decisionReady.freshwater.directVerdictRate,
        insufficientData: minimalInputSurfaces.decisionReady.freshwater.statuses.insufficient_data,
      },
      genericReady: {
        pairs: minimalInputSurfaces.genericReady.freshwater.pairs,
        directVerdictRate: minimalInputSurfaces.genericReady.freshwater.directVerdictRate,
        insufficientData: minimalInputSurfaces.genericReady.freshwater.statuses.insufficient_data,
      },
    },
    saltwater: {
      decisionReady: {
        pairs: minimalInputSurfaces.decisionReady.saltwater.pairs,
        directVerdictRate: minimalInputSurfaces.decisionReady.saltwater.directVerdictRate,
        insufficientData: minimalInputSurfaces.decisionReady.saltwater.statuses.insufficient_data,
      },
      genericReady: {
        pairs: minimalInputSurfaces.genericReady.saltwater.pairs,
        directVerdictRate: minimalInputSurfaces.genericReady.saltwater.directVerdictRate,
        insufficientData: minimalInputSurfaces.genericReady.saltwater.statuses.insufficient_data,
      },
    },
  },
}, null, 2));
