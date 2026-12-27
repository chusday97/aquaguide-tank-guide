import assert from 'node:assert/strict';
import { evaluateCompatibility, type DomainSpeciesFact } from '../packages/domain-rules/src/compatibility';
import { fishData } from '../src/data/fishData';
import { evaluateSpeciesCombination, evaluateTankCompatibility } from '../src/services/compatibility/compatibility.service';
import { getPublicApprovedCatalogGhReview } from '../src/data/catalogReviewedPublicProjection';
import { getCompatibilitySpeciesOverview } from '../src/services/compatibility/compatibility-species-overview.service';

const base = (id: string, min?: number, max?: number): DomainSpeciesFact => ({
  id, waterType: 'freshwater',
  temperatureMinC: 22, temperatureMaxC: 26, phMin: 6.4, phMax: 7,
  hardnessMinDgh: min, hardnessMaxDgh: max,
  reviewed: true, compatibilityRequiredFacts: [], behaviorTraits: [],
});
const decide = (a: DomainSpeciesFact, b: DomainSpeciesFact) => evaluateCompatibility({
  intent: 'record_existing', tank: null, existingSpecies: [a],
  candidateSpecies: b, candidateQuantity: 1,
});
const conflict = decide(base('a', 1, 2), base('b', 9, 19));
assert.equal(conflict.status, 'not_recommended');
assert(conflict.ruleCodes.includes('gh_range_conflict'));
const boundary = decide(base('a', 1, 5), base('b', 5, 19));
assert.equal(boundary.status, 'caution');
assert(boundary.ruleCodes.includes('gh_range_edge_overlap'));
assert(!decide(base('a', 1, 2), base('b')).ruleCodes.some(x => x.startsWith('gh_range_')));

const fish = (id: string) => {
  const found = fishData.find(f => f.id === id);
  assert(found, 'Missing real species ' + id);
  return found;
};
const neon = fish('sp_0431'), guppy = fish('sp_0436');
const goldTriangle = fish('sp_0468'), ember = fish('sp_0469');
const audited = [neon,guppy,goldTriangle,ember];

// Preserve descriptive reviewed SpeciesKnowledge GH for household display.
// It cannot become a high-impact conflict or green-approval rule without
// exact-species public GH Field Authority and reviewed source parity.
assert.deepEqual(audited.map(f=>getCompatibilitySpeciesOverview(f).reviewedRanges.gh),[
  {min:1,max:2},{min:9,max:19},{min:1,max:12},{min:1,max:10},
]);
assert.ok(audited.every(f=>getPublicApprovedCatalogGhReview(f.id)===null),
  'descriptive reviewed GH is not the separately signed public GH decision');
const neonGuppy = evaluateSpeciesCombination([neon,guppy]);
assert.equal(neonGuppy.status,'caution','pH boundary is still explicitly shown while GH is unsigned');
assert.ok(neonGuppy.metadata.domainRuleCodes.includes('ph_range_edge_overlap'));
assert.ok(!neonGuppy.metadata.domainRuleCodes.some(code=>code.startsWith('gh_range_')),
  'unsigned descriptive GH must not produce a blocking or positive rule');
const reversed = evaluateSpeciesCombination([guppy,neon]);
assert.equal(reversed.status,neonGuppy.status);
assert.ok(!reversed.metadata.domainRuleCodes.some(code=>code.startsWith('gh_range_')));
const screened = evaluateSpeciesCombination([goldTriangle,ember]);
assert.ok(!screened.metadata.domainRuleCodes.some(code=>code.startsWith('gh_range_')),
  'descriptive GH overlap is not a positive PairRule');
assert.equal(screened.passedRules.filter(x=>x.code==='gh_range_overlap').length,0);
const unreviewedVariantGh = evaluateSpeciesCombination([fish('sp_0171'),neon]);
assert.ok(!unreviewedVariantGh.metadata.domainRuleCodes.some(code=>code.startsWith('gh_range_')),
  'variant cannot inherit decision-grade GH');
const aquarium = (hardnessDgh?: string) => ({
  id:'gh-measurement',name:'GH audit in memory',fishes:[],
  dimensions:{length:'120',width:'45',height:'45'},
  waterType:'Freshwater' as const,targetTemperature:'25',ph:'6.7',
  ...(hardnessDgh ? {hardnessDgh} : {}),
});
const checkTank = (hardnessDgh?: string) => evaluateTankCompatibility({
  tank:aquarium(hardnessDgh),
  existingSpecies:[{species:goldTriangle,record:{quantity:8}}],
  candidateSpecies:ember,candidateQuantity:8,candidateLifeStage:'adult',
  intent:'planned_addition',
});
const measured = checkTank('20'),notMeasured = checkTank();
for(const result of [measured,notMeasured]){
  assert.ok(!result.metadata.domainRuleCodes.some(code=>code.startsWith('tank_gh_')),
    'GH descriptive only: measured mismatch is not an independently proved hard rule');
  assert.equal(result.status,'insufficient_data',
    'missing direct positive proof and lifecycle remain fail-closed');
  assert.ok(result.missingData.some(rule=>rule.code==='positive_pair_direct_evidence_missing'));
}
console.log('AQUA_REVIEWED_GH_COMPATIBILITY_PASS',JSON.stringify({
  syntheticApprovedDomainGhConflict:conflict.status,
  syntheticApprovedDomainGhBoundary:boundary.status,
  realNeonGuppyStatus:neonGuppy.status,
  decisionGradeGhApprovedAmongSample:0,
  descriptiveGhPreserved:true,
  unsignedGhBlockedFromDomain:true,
  realTankGreen:false,
}));
