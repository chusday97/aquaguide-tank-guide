import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { buildSpeciesKnowledgeProfile } from '../src/modules/knowledge/speciesKnowledge';
import { getSpeciesMinimumSpacePresentation } from '../src/modules/knowledge/speciesMinimumSpacePresentation';

const facts = (id: string) => {
  const fish = fishData.find(row => row.id === id);
  assert.ok(fish);
  return buildSpeciesKnowledgeProfile(fish).knowledge.spaceAndGrowth;
};

assert.deepEqual(getSpeciesMinimumSpacePresentation(facts('sp_0117'), false),
  { label: '最低缸长', value: '≥ 200 cm', authority: 'reviewed_length' },
  'a reviewed 2-metre tank-length claim cannot turn into invented 60 litres');
assert.deepEqual(getSpeciesMinimumSpacePresentation(facts('sp_0117'), true),
  { label: 'Minimum Tank Length', value: '≥ 200 cm', authority: 'reviewed_length' });
assert.deepEqual(getSpeciesMinimumSpacePresentation(facts('sp_0119'), true),
  { label: 'Tank Volume', value: '≥ 81 L', authority: 'reviewed_volume' });
assert.deepEqual(getSpeciesMinimumSpacePresentation(facts('sp_0113'), true),
  { label: 'Tank Volume', value: '≥ 41 L', authority: 'reviewed_volume' });

const evidence = { reviewStatus: 'reviewed' as const, confidence: 'verified' as const, sourceIds: ['source'] };
assert.equal(getSpeciesMinimumSpacePresentation({ evidence, adultLengthCm: { max: 80 } }, true).authority, 'unverified');
assert.deepEqual(getSpeciesMinimumSpacePresentation({ evidence: { ...evidence, reviewStatus: 'unreviewed' }, minVolumeLiters: 60 }, true),
  { label: 'Minimum Tank Space', value: 'Not yet verified', authority: 'unverified' });
assert.equal(getSpeciesMinimumSpacePresentation({ evidence: { ...evidence, sourceIds: [] }, minVolumeLiters: 60 }, false).value, '待核验');
assert.equal(getSpeciesMinimumSpacePresentation({ evidence, minVolumeLiters: 0, minTankLengthCm: 200 }, false).value, '≥ 200 cm');
assert.equal(getSpeciesMinimumSpacePresentation({ evidence, minVolumeLiters: 60 }, true).value, '≥ 60 L',
  'real sourced 60 L facts remain eligible, only fabricated 60 L defaults are forbidden');
console.log('Species minimum space PASS: exact reviewed volumes/lengths, no 60 L default, fail-closed uncertainty.');
