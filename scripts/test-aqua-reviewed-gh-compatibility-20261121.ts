import assert from 'node:assert/strict';
import { evaluateCompatibility, type DomainSpeciesFact } from '../packages/domain-rules/src/compatibility';
import { fishData } from '../src/data/fishData';
import { evaluateSpeciesCombination, evaluateTankCompatibility } from '../src/services/compatibility/compatibility.service';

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
const rejected = evaluateSpeciesCombination([neon, guppy]);
assert.equal(rejected.status, 'not_recommended');
assert(rejected.metadata.domainRuleCodes.includes('gh_range_conflict'));
const ghConflict = rejected.blockingRules.find(r => r.code === 'gh_range_conflict');
assert(ghConflict);
assert(ghConflict.evidence.includes('1–2 dGH') && ghConflict.evidence.includes('9–19 dGH'));
assert(ghConflict.citations.some(x => x.id === 'batch33-fishbase-paracheirodon-innesi'));
assert(ghConflict.citations.some(x => x.id === 'batch33-fishbase-poecilia-reticulata'));
const reversed = evaluateSpeciesCombination([guppy, neon]);
assert.equal(reversed.status, rejected.status);
assert.equal(reversed.blockingRules.find(r => r.code === 'gh_range_conflict')?.evidence, ghConflict.evidence);

const screened = evaluateSpeciesCombination([fish('sp_0468'), fish('sp_0469')]);
assert.notEqual(screened.status, 'compatible', 'GH overlap is not stocking authorization');
const matches = screened.passedRules.filter(x => x.code === 'gh_range_overlap');
assert.equal(matches.length, 1, 'Do not duplicate the same GH result');
assert(matches[0].evidence.includes('1–10 dGH'));
assert(matches[0].citations.length >= 2);
const unreviewedVariantGh = evaluateSpeciesCombination([fish('sp_0171'), neon]);
assert(!unreviewedVariantGh.metadata.domainRuleCodes.includes('gh_range_conflict'),
  'Canonical variants must not inherit the new GH field without separate approved scope');
const tankGH = evaluateTankCompatibility({
  tank: {id:'gh-measurement',name:'GH measurement test',fishes:[],
    dimensions:{length:'120',width:'45',height:'45'},waterType:'Freshwater',
    targetTemperature:'25',ph:'6.7',hardnessDgh:'20'},
  existingSpecies:[{species:fish('sp_0468'),record:{quantity:8}}],
  candidateSpecies:fish('sp_0469'),candidateQuantity:8,
  candidateLifeStage:'adult',intent:'planned_addition',
});
assert(tankGH.metadata.domainRuleCodes.includes('tank_gh_outside_reviewed_range'));
assert(tankGH.warningRules.some(r => r.code==='tank_gh_outside_reviewed_range'
  && r.evidence.includes('20 dGH') && r.citations.length>=2),
  'Actual tank GH mismatch must retain specific data and reviewed source');
assert.notEqual(tankGH.status,'compatible');
const tankNoGH = evaluateTankCompatibility({
  tank: {id:'gh-unmeasured',name:'GH unmeasured test',fishes:[],
    dimensions:{length:'120',width:'45',height:'45'},waterType:'Freshwater',
    targetTemperature:'25',ph:'6.7'},
  existingSpecies:[{species:fish('sp_0468'),record:{quantity:8}}],
  candidateSpecies:fish('sp_0469'),candidateQuantity:8,
  candidateLifeStage:'adult',intent:'planned_addition',
});
assert(!tankNoGH.metadata.domainRuleCodes.includes('tank_gh_outside_reviewed_range'),
  'No measured GH is not evidence of mismatch');
console.log('AQUA_REVIEWED_GH_COMPATIBILITY_PASS', JSON.stringify({
  domainConflict: conflict.status, domainEdge: boundary.status,
  realConflict: rejected.status, realIntersection: screened.status,
  matchingGhExplanations: matches.length, greenStillBlocked: true,
}));
