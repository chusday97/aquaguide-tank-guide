/** Exact T2 user-actionability regression. Never writes data, PairRules or production. */
import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import type { Aquarium } from '../src/types';
import { evaluateCompatibilityTwoStages } from '../src/services/compatibility/compatibility-two-stage.service';
import { AQUA_M2_FOCUS_60_IDS } from '../src/data/aquaM2Focus60';
import { getReviewedSpeciesKnowledgeForFish } from '../src/modules/knowledge/speciesKnowledge';
import { evaluateSpeciesCombination } from '../src/services/compatibility/compatibility.service';
import { evaluateSpeciesForAquarium } from '../src/lib/speciesFitEngine';
import { getCompatibilitySpeciesOverview } from '../src/services/compatibility/compatibility-species-overview.service';
import { getPublicLatestReviewedFieldDecision } from '../src/data/catalogReviewedPublicProjection';

const pick = (id: string) => {
  const fish = fishData.find(item => item.id === id);
  assert.ok(fish, 'missing fixed fish ID: ' + id);
  return fish;
};

const groups = [
  { name: 'cardinal_panda', ids: ['sp_0432', 'sp_0443'], normal: 'caution' },
  { name: 'neon_rummy', ids: ['sp_0431', 'sp_0433'], normal: 'insufficient_data' },
  { name: 'tiger_danio', ids: ['sp_0439', 'sp_0435'], normal: 'not_recommended' },
  { name: 'mini_parrot_angel', ids: ['sp_0021', 'sp_0446'], normal: 'insufficient_data' },
  { name: 'neon_panda_ember', ids: ['sp_0431', 'sp_0443', 'sp_0469'], normal: 'insufficient_data' },
  { name: 'cardinal_panda_tiger', ids: ['sp_0432', 'sp_0443', 'sp_0439'], normal: 'insufficient_data' },
  { name: 'species_only_green_without_pair_rule', ids: ['sp_0468', 'sp_0469'], normal: 'insufficient_data' },
] as const;

const tank: Aquarium = {
  id: 'two-stage-space-input-qa', name: 'QA only', fishes: [],
  waterType: 'Freshwater', targetTemperature: '25',
  ph: '7', hardnessDgh: '8',
  dimensions: { length: '120', width: '45', height: '45' },
};

let caseCount = 0;
let userSpacePrompts = 0;
for (const group of groups) {
  const items = group.ids.map(id => ({
    species: pick(id), quantity: 8, origin: 'candidate' as const,
    candidateLifeStage: 'adult' as const,
  }));
  const notSelected = evaluateCompatibilityTwoStages({ items });
  const actual = evaluateCompatibilityTwoStages({ items, tank });
  const unsafeTank = evaluateCompatibilityTwoStages({
    items, tank: { ...tank, targetTemperature: '18', ph: '9', hardnessDgh: '20' },
  });
  const dimensionsMissing = evaluateCompatibilityTwoStages({
    items, tank: { ...tank, dimensions: undefined },
  });
  const heightMissing = evaluateCompatibilityTwoStages({
    items, tank: { ...tank, dimensions: { length: '120', width: '45', height: '' } },
  });
  const noNumericWater = evaluateCompatibilityTwoStages({
    items, tank: { ...tank, dimensions: undefined, targetTemperature: undefined, ph: undefined, hardnessDgh: undefined },
  });

  caseCount += 6;
  for (const result of [notSelected, actual, unsafeTank, dimensionsMissing, heightMissing, noNumericWater]) {
    assert.equal(result.screening.canAuthorizeStocking, false, group.name + ': species-only screen may not authorize stocking');
    assert.equal(result.stocking.canAddNow, false, group.name + ': no extra T1 reviewed pairing permits auto stocking');
  }
  assert.equal(notSelected.stocking.scope, 'tank_not_selected');
  assert.equal(notSelected.stocking.missingUserInputs.some(item => item.field === 'tank'), true);
  assert.equal(actual.stocking.status, group.normal, group.name + ': existing real tank verdict drifted');
  assert.equal(actual.stocking.missingUserInputs.some(item => item.field === 'space'), false);
  if (group.name === 'neon_rummy') {
    // Screening caution and a formal insufficient-data stocking verdict are distinct.
    // The fixed scenario includes only 8 red-nose tetras (reviewed minimum: 10).
    assert.equal(actual.screening.status, 'caution');
    assert.equal(actual.stocking.status, 'insufficient_data');
    assert.equal(actual.stocking.canAddNow, false);
    assert.ok(actual.stocking.riskFindings.some(rule => rule.code === 'minimum_group_not_met'
      && rule.affectedSpeciesIds.includes('sp_0433')));
    assert.ok(actual.stocking.pendingSystemEvidence.some(rule => rule.code === 'positive_pair_direct_evidence_missing'
      && rule.affectedSpeciesIds.includes('sp_0431') && rule.affectedSpeciesIds.includes('sp_0433')));
    assert.ok(actual.stocking.pendingSystemEvidence.some(rule => rule.code === 'positive_species_risk_fields_unverified'
      && rule.affectedSpeciesIds.includes('sp_0433') && rule.detail.includes('predation')));
    assert.equal(actual.stocking.missingUserInputs.length, 0,
      'source review is Aqua responsibility; do not ask the user to supply scientific proof');
  }
  assert.equal(unsafeTank.stocking.status, 'not_recommended', group.name + ': actual water conflict must still block');
  for (const [scenario, result] of [
    ['all dimensions missing', dimensionsMissing],
    ['height missing', heightMissing],
    ['all measurements missing', noNumericWater],
  ] as const) {
    // A concrete reviewed hard risk takes precedence over missing dimensions.
    // Do not turn red into grey or green merely to request user measurements.
    if (result.stocking.status === 'not_recommended') {
      assert.equal(result.stocking.canAddNow, false);
      continue;
    }
    assert.equal(result.stocking.status, 'insufficient_data', group.name + ': ' + scenario + ' must remain insufficient_data');    assert.equal(
      result.stocking.missingUserInputs.filter(item => item.field === 'space').length, 1,
      group.name + ': ' + scenario + ' should tell user to enter real length/width/height',
    );
    assert.equal(
      result.stocking.pendingSystemEvidence.some(item => ['tank_volume_missing', 'tank_length_missing'].includes(item.code)),
      false,
      group.name + ': ' + scenario + ' must not present missing tank measurements as system-owned evidence',
    );
    assert.ok(result.stocking.explanation.includes('你可以先补充真实鱼缸条件'),
      group.name + ': missing tank measurements must have a human-actionable next step');
    if (result.stocking.pendingSystemEvidence.length) {
      assert.ok(result.stocking.explanation.includes('Aqua'),
        group.name + ': system evidence must be separately assigned to Aqua');
    }
    userSpacePrompts++;
  }
  if (group.name === 'mini_parrot_angel') {
    assert.ok(actual.stocking.pendingSystemEvidence.some(rule => rule.code === 'species_identity_unresolved'));
  }
  if (group.name === 'species_only_green_without_pair_rule') {
    assert.equal(notSelected.screening.status, 'compatible');
    assert.ok(actual.stocking.pendingSystemEvidence.some(rule => rule.code === 'positive_pair_direct_evidence_missing'));
    assert.ok(actual.stocking.explanation.includes('Aqua 尚缺两鱼直接兼容的已审核配对依据'),
      'source gap only must not ask user to repeatedly adjust water');
    assert.equal(actual.stocking.missingUserInputs.length, 0);
  }
}


/** The latest applicable exact pH approval must drive overview, Domain and fit.
 * Historical public UNKNOWN predating a later independent review stays historical. */
const approvedPhCases = [
  { id: 'sp_0444', min: 6, max: 8, inside: 7, outside: 5.7 },
  { id: 'sp_0447', min: 4.5, max: 7, inside: 4.7, outside: 7.5 },
  { id: 'sp_0468', min: 5, max: 7, inside: 6.5, outside: 7.3 },
] as const;
let approvedPhTankCases = 0;
for (const { id, min, max, inside, outside } of approvedPhCases) {
  const species = pick(id);
  const decision = getPublicLatestReviewedFieldDecision(id, 'ph');
  assert.equal(decision?.resolution, 'supported');
  assert.equal(decision?.provenance, 'direct');
  assert.deepEqual(decision?.proposedValue, { min, max });
  const overview = getCompatibilitySpeciesOverview(species);
  assert.deepEqual(overview.reviewedRanges.ph, { min, max }, id + ': overview must show exact approved pH');
  assert.equal(overview.ph.reviewed, true);
  for (const [ph, shouldMatch] of [[inside, true], [outside, false]] as const) {
    const actualTank = { ...tank, ph: String(ph) };
    const fit = evaluateSpeciesForAquarium(species, actualTank, []);
    const twoStage = evaluateCompatibilityTwoStages({
      items: [{ species, quantity: 8, origin: 'candidate' as const, candidateLifeStage: 'adult' as const }],
      tank: actualTank,
    });
    assert.equal(fit.matchedItems.some(item => item.type === 'ph'), shouldMatch,
      id + ': aquarium fit must use approved pH');
    assert.equal(fit.warnings.some(item => item.type === 'ph_mismatch'), !shouldMatch,
      id + ': aquarium mismatch must follow approved pH');
    assert.equal(twoStage.stocking.riskFindings.some(item => item.code === 'tank_ph_conflict'), !shouldMatch,
      id + ': Domain tank pH risk must agree with approved pH');
    assert.equal(twoStage.stocking.canAddNow, false, id + ': pH match never authorizes stocking');
    approvedPhTankCases++;
  }
}
let identityHeldPhCases = 0;
for (const id of ['sp_0134', 'sp_0458'] as const) {
  const species = pick(id);
  const overview = getCompatibilitySpeciesOverview(species);
  assert.equal(overview.reviewedRanges.ph, null, id + ': species identity must be reviewed first');
  assert.equal(overview.ph.reviewed, false);
  const actualTank = { ...tank, ph: '5.5' };
  const fit = evaluateSpeciesForAquarium(species, actualTank, []);
  assert.equal(fit.matchedItems.some(item => item.type === 'ph'), false);
  assert.equal(fit.warnings.some(item => item.type === 'ph_mismatch'), false);
  const twoStage = evaluateCompatibilityTwoStages({
    items: [{ species, quantity: 8, origin: 'candidate' as const, candidateLifeStage: 'adult' as const }],
    tank: actualTank,
  });
  assert.equal(twoStage.stocking.canAddNow, false);
  assert.equal(twoStage.stocking.riskFindings.some(item => item.code === 'tank_ph_conflict'), false);
  identityHeldPhCases++;
}
let laterKnowledgeWinsOldUnknown = 0;
for (const id of ['sp_0431','sp_0432','sp_0433','sp_0434','sp_0435','sp_0436','sp_0439'] as const) {
  const species = pick(id);
  const publicDecision = getPublicLatestReviewedFieldDecision(id, 'ph');
  const knowledge = getReviewedSpeciesKnowledgeForFish(species)?.environment;
  assert.equal(publicDecision?.resolution, 'unknown');
  assert.equal(knowledge?.evidence.reviewStatus, 'reviewed');
  assert.ok(Date.parse(knowledge!.evidence.reviewedAt!) > Date.parse(publicDecision!.reviewedAt!),
    id + ': source chronology must justify retaining later independent knowledge');
  assert.deepEqual(getCompatibilitySpeciesOverview(species).reviewedRanges.ph, knowledge!.phRange,
    id + ': historical UNKNOWN must not erase a later reviewed species field');
  laterKnowledgeWinsOldUnknown++;
}
console.log('AQUA_PH_THREE_CONSUMER_PARITY_PASS', JSON.stringify({
  exactApprovedSpecies: approvedPhCases.length,
  actualTankCases: approvedPhTankCases,
  identityHeldCases: identityHeldPhCases,
  laterReviewedKnowledgePreserved: laterKnowledgeWinsOldUnknown,
  unsafeStockingPermissions: 0,
  scienceApprovals: 0,
  productionWrites: 0,
}));

// A green preliminary result with unreviewed behavior must name that gap,
// while the formal stocking decision remains independent and fail-closed.
const uncertainGreen = evaluateCompatibilityTwoStages({ items: [
  { species: pick('sp_0431'), quantity: 8, origin: 'candidate' },
  { species: pick('sp_0470'), quantity: 8, origin: 'candidate' },
] });
assert.equal(uncertainGreen.screening.status, 'compatible');
assert.equal(uncertainGreen.screening.uncertainties.length, 1);
assert.ok(uncertainGreen.screening.explanation.includes('行为资料尚未审核'));
assert.ok(uncertainGreen.screening.explanation.includes('1 项'));
assert.equal(uncertainGreen.screening.canAuthorizeStocking, false);


// Existing legacy species-only screening uses reviewed minimum group sizes
// as assumptions; the TwoStage calculator instead uses the entered counts.
// Reconcile them with IDENTICAL quantities before calling a verdict drift.
// Do not modify the Domain engine or make a 1-fish shoal look safe.
let focusPairCount = 0;
let sameQuantityMismatch = 0;
let singleFishQuantityDifference = 0;
const focusIds = [...AQUA_M2_FOCUS_60_IDS];
const reviewedMinimum = (species: ReturnType<typeof pick>) => {
  const social = getReviewedSpeciesKnowledgeForFish(species)?.socialBehavior;
  const n = social?.evidence?.reviewStatus === 'reviewed'
    ? social.minimumGroupSize : undefined;
  return Number.isSafeInteger(n) && Number(n) > 1 ? Number(n) : 1;
};
for (let left = 0; left < focusIds.length; left += 1) {
  for (let right = left + 1; right < focusIds.length; right += 1) {
    const speciesA = pick(focusIds[left]);
    const speciesB = pick(focusIds[right]);
    const legacy = evaluateSpeciesCombination([speciesA, speciesB]);
    const normalizedItems = [
      { species: speciesA, quantity: reviewedMinimum(speciesA), origin: 'candidate' as const },
      { species: speciesB, quantity: reviewedMinimum(speciesB), origin: 'candidate' as const },
    ];
    const sameQuantity = evaluateCompatibilityTwoStages({ items: normalizedItems });
    const oneEach = evaluateCompatibilityTwoStages({ items: [
      { species: speciesA, quantity: 1, origin: 'candidate' as const },
      { species: speciesB, quantity: 1, origin: 'candidate' as const },
    ] });
    focusPairCount += 1;
    if (legacy.status !== sameQuantity.screening.status) {
      sameQuantityMismatch += 1;
    }
    if (legacy.status !== oneEach.screening.status) {
      singleFishQuantityDifference += 1;
    }
    assert.equal(sameQuantity.screening.canAuthorizeStocking, false);
    assert.equal(oneEach.screening.canAuthorizeStocking, false);
    assert.equal(sameQuantity.stocking.canAddNow, false);
  }
}
assert.equal(focusPairCount, 1770, 'Focus60 must contain all 60 choose 2 pairs');
assert.equal(sameQuantityMismatch, 0,
  'legacy and TwoStage species-only must agree at the same reviewed minimum group sizes');
assert.ok(singleFishQuantityDifference > 0,
  'single individual vs reviewed group-size assumption must remain distinguishable');
console.log('AQUA_FOCUS60_SAME_CONTEXT_SCREENING_PARITY_PASS', JSON.stringify({
  focusPairs: focusPairCount,
  sameQuantityMismatch,
  oneEachVersusReviewedMinimumDifferences: singleFishQuantityDifference,
  normalizerAssumption: 'reviewed minimum group size, otherwise one',
  noAutomaticStockingPermission: true,
  productionWrites: 0,
}));
console.log('AQUA_TWO_STAGE_TANK_MISSING_SPACE_INPUT_PASS', JSON.stringify({
  groups: groups.length, engineCalls: caseCount, actionableSpaceMissingCases: userSpacePrompts,
  unsafeStockingPermissions: 0, coreDomainVerdictsUnchanged: true,  reviewedPairAndIdentityGapsPreserved: true, productionWrites: 0,
}));
