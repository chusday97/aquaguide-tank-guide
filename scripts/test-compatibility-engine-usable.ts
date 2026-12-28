import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { isAquaM2Focus60Fish } from '../src/data/aquaM2Focus60';
import {
  evaluateSpeciesCombination,
  evaluateTankCompatibility,
  getTankCompatibilityAddPolicy,
} from '../src/services/compatibility/compatibility.service';
import { getBasicCompatibilityScreeningGaps } from '../src/services/compatibility/compatibility-authority-guard';
import { getCompatibilityCoreFieldCoverageRow } from '../src/services/compatibility/compatibility-field-coverage.service';
import { getCompatibilityScreenedAlternatives } from '../src/services/compatibility/compatibility-alternative-screening.service';

const fish = (id: string) => {
  const match = fishData.find(item => item.id === id);
  assert.ok(match, `missing required sample species: ${id}`);
  return match;
};

const cardinal = fish('sp_0432'); // 宝莲灯；sp_0001 is 极火虾, not 宝莲灯.
const panda = fish('sp_0443');
const miniParrot = fish('sp_0021');
const angelfish = fish('sp_0446');
const snakehead = fish('sp_0224');
const guppy = fish('sp_0436');
const clownfish = fish('sp_0452');

const runPair = (left: typeof cardinal, right: typeof cardinal) =>
  evaluateSpeciesCombination([left, right]);

const cardinalPanda = runPair(cardinal, panda);
const miniParrotAngel = runPair(miniParrot, angelfish);
const miniParrotSnakehead = runPair(miniParrot, snakehead);
const freshwaterSaltwater = runPair(guppy, clownfish);

assert.equal(miniParrotAngel.status, 'caution',
  'mini parrot + angelfish must retain concrete behavior warnings');
assert.ok(miniParrotAngel.warningRules.some(rule => /fin.?nipping|追鳍/u.test(
  `${rule.code} ${rule.title} ${rule.evidence}`,
)), 'mini parrot + angelfish must expose a fin-nipping warning');
assert.ok(miniParrotAngel.warningRules.some(rule => /territor|领地/u.test(
  `${rule.code} ${rule.title} ${rule.evidence}`,
)), 'mini parrot + angelfish must expose a territorial warning');

assert.equal(miniParrotSnakehead.status, 'not_recommended',
  'mini parrot + snakehead must preserve the reviewed predation block');
assert.ok([...miniParrotSnakehead.blockingRules, ...miniParrotSnakehead.warningRules].some(rule =>
  /predat|捕食|吞食/u.test(`${rule.code} ${rule.title} ${rule.evidence}`),
), 'mini parrot + snakehead must explain the predation risk');

assert.equal(freshwaterSaltwater.status, 'not_recommended',
  'freshwater + saltwater must remain blocked');
assert.ok(freshwaterSaltwater.blockingRules.some(rule =>
  /water.?type|水体类型|淡水|海水/u.test(`${rule.code} ${rule.title} ${rule.evidence}`),
), 'freshwater + saltwater must identify the water-type conflict');

const focus = fishData.filter(item => isAquaM2Focus60Fish(item.id))
  .sort((a, b) => a.id.localeCompare(b.id));
assert.equal(focus.length, 60, 'the distribution sample must cover the active 60-species scope');

const offsets = [1, 7, 17, 29];
const seenPairs = new Set<string>();
const sampledPairs: Array<[typeof cardinal, typeof panda]> = [];
for (let index = 0; index < focus.length; index += 1) {
  for (const offset of offsets) {
    const otherIndex = (index + offset) % focus.length;
    if (otherIndex === index) continue;
    const left = focus[index];
    const right = focus[otherIndex];
    const key = [left.id, right.id].sort().join('::');
    if (seenPairs.has(key)) continue;
    seenPairs.add(key);
    sampledPairs.push([left, right]);
  }
}

const distribution = {
  compatible: 0,
  caution: 0,
  not_recommended: 0,
  insufficient_data: 0,
};
const insufficientWithCompleteBasics: Array<{ ids: string[]; names: string[]; summary: string }> = [];
const compatibleExamples: Array<{ ids: string[]; names: string[] }> = [];
const compatibleWithoutReviewedCriticalFacts: Array<{ ids: string[]; names: string[] }> = [];
for (const [left, right] of sampledPairs) {
  const result = runPair(left, right);
  distribution[result.status] += 1;
  if (result.status === 'insufficient_data'
    && getBasicCompatibilityScreeningGaps(left).length === 0
    && getBasicCompatibilityScreeningGaps(right).length === 0) {
    insufficientWithCompleteBasics.push({
      ids: [left.id, right.id],
      names: [left.name, right.name],
      summary: result.summary,
    });
  }
  if (result.status === 'compatible' && compatibleExamples.length < 8) {
    compatibleExamples.push({ ids: [left.id, right.id], names: [left.name, right.name] });
  }
  if (result.status === 'compatible' && (
    !getCompatibilityCoreFieldCoverageRow(left).decisionReady ||
    !getCompatibilityCoreFieldCoverageRow(right).decisionReady
  )) compatibleWithoutReviewedCriticalFacts.push({ ids: [left.id, right.id], names: [left.name, right.name] });
}

assert.equal(sampledPairs.length, 240, 'deterministic sample must cover 240 unique pairs across all 60 species');
assert.ok(distribution.compatible > 0, 'compatible must be a real non-zero outcome in the 60-species sample');
assert.ok(compatibleWithoutReviewedCriticalFacts.every(({ ids }) => {
  const verdict = runPair(fish(ids[0]), fish(ids[1]));
  return verdict.metadata.decisionReadiness === 'partial'
    && verdict.metadata.domainRuleCodes.includes('screening_science_review_pending')
    && verdict.blockingRules.length === 0 && verdict.warningRules.length === 0;
}), 'every pending-science preliminary green must disclose partial readiness without erasing concrete risks');assert.equal(insufficientWithCompleteBasics.length, 0,
  'insufficient_data must not be returned when all four basic screening fields are present');

const plannedAddition = evaluateTankCompatibility({
  scope: 'tank',
  intent: 'planned_addition',
  tank: null,
  existingSpecies: [cardinal],
  candidateSpecies: panda,
  candidateQuantity: 6,
  candidateLifeStage: 'adult',
});
const addPolicy = getTankCompatibilityAddPolicy(plannedAddition.status);
assert.notEqual(addPolicy, 'allow',
  'a compatible species-only screen must not bypass the real-tank stocking gate');

const alternatives = getCompatibilityScreenedAlternatives([fish('sp_0017'), fish('sp_0431')], null, 3);
assert.ok(alternatives.length >= 2 && alternatives.length <= 3,
  'the alternative screen should return two or three candidates when reviewed candidates exist');
assert.ok(alternatives.every(item => item.species.temperament === 'Peaceful'),
  'every alternative must be catalogued Peaceful');
assert.ok(alternatives.every(item => fishData.some(fish => fish.id === item.species.id)),
  'every substitute must originate from the established catalog');assert.ok(alternatives.every(item => item.unverifiedDirectPairs >= 1),
  'alternatives must remain explicitly pending direct-pair review');

const userExpectationMismatch = cardinalPanda.status !== 'compatible';
const report = {
  gate: 'AQUA_COMPATIBILITY_ENGINE_USABLE',
  sampleScope: 'AQUA_M2_FOCUS_60',
  sampledPairs: sampledPairs.length,
  distribution,
  compatiblePercent: Number((distribution.compatible / sampledPairs.length * 100).toFixed(2)),
  insufficientWithCompleteBasics: insufficientWithCompleteBasics.length,
  compatibleWithoutReviewedCriticalFacts: compatibleWithoutReviewedCriticalFacts.length,
  compatibleExamples,
  exactCases: {
    cardinalPanda: {
      ids: [cardinal.id, panda.id],
      names: [cardinal.name, panda.name],
      userExpected: 'compatible',
      actual: cardinalPanda.status,
      warningCodes: cardinalPanda.warningRules.map(rule => rule.code),
      blockingCodes: cardinalPanda.blockingRules.map(rule => rule.code),
    },
    miniParrotAngel: {
      ids: [miniParrot.id, angelfish.id],
      names: [miniParrot.name, angelfish.name],
      actual: miniParrotAngel.status,
      warningCodes: miniParrotAngel.warningRules.map(rule => rule.code),
    },
    miniParrotSnakehead: {
      ids: [miniParrot.id, snakehead.id],
      names: [miniParrot.name, snakehead.name],
      actual: miniParrotSnakehead.status,
      blockingCodes: miniParrotSnakehead.blockingRules.map(rule => rule.code),
    },
    freshwaterSaltwater: {
      ids: [guppy.id, clownfish.id],
      names: [guppy.name, clownfish.name],
      actual: freshwaterSaltwater.status,
      blockingCodes: freshwaterSaltwater.blockingRules.map(rule => rule.code),
    },
  },
  alternatives: alternatives.map(item => ({
    id: item.species.id,
    name: item.species.name,
    temperament: item.species.temperament,
    temperatureOverlap: item.temperatureOverlap,
    phOverlap: item.phOverlap,
    hardnessOverlap: item.hardnessOverlap,
    pendingDirectPairs: item.unverifiedDirectPairs,
  })),
  realTankAddGate: {
    scope: 'tank',
    status: plannedAddition.status,
    addPolicy,
  },
  userExpectationMismatch,
  decisionNote: userExpectationMismatch
    ? '宝莲灯与熊猫鼠的已录范围仅在 pH 6.0 边界相接；引擎保留 ph_range_edge_overlap 的谨慎结论。不能为了通过测试把边界相接伪装成有余量的兼容。'
    : null,
};

console.log('AQUA_COMPATIBILITY_ENGINE_USABLE_RESULT', JSON.stringify(report));
if (userExpectationMismatch) {
  console.error('AQUA_COMPATIBILITY_ENGINE_ACCEPTANCE_HOLD: cardinal + panda is caution because the reviewed pH ranges touch at a single boundary value (6.0).');
  process.exitCode = 1;
}
