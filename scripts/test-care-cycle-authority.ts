import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getReviewedWaterChangeCycleDays } from '../src/modules/knowledge/phase2AuthorityRegistry';
import { deriveWaterChangeDecision } from '../src/services/aquarium/water-change-decision.service';

assert.equal(getReviewedWaterChangeCycleDays('sp_0015'), 7, 'kissing gourami weekly husbandry guidance should be structured as 7 days');
assert.equal(getReviewedWaterChangeCycleDays('sp_0451'), 7, 'Oscar weekly husbandry guidance should be structured as 7 days');

assert.equal(
  getReviewedWaterChangeCycleDays('sp_0001'),
  undefined,
  'weekly renewal used in a Neocaridina experiment must not be promoted to a universal normative care cycle',
);
assert.equal(
  getReviewedWaterChangeCycleDays('sp_0459'),
  undefined,
  'wild Neocaridina experimental renewal must remain non-normative',
);
assert.equal(
  getReviewedWaterChangeCycleDays('sp_0433'),
  undefined,
  '"regular partial water changes" without a numeric interval must not be guessed as seven days',
);

const kissingGourami = fishData.find(species => species.id === 'sp_0015');
assert.ok(kissingGourami, 'sp_0015 must exist in catalog');

const decision = deriveWaterChangeDecision({
  aquarium: {
    id: 'care-cycle-authority-test',
    name: 'Care cycle authority test',
    fishes: [{ id: 'stock-1', fishId: 'sp_0015', quantity: 1, entryDate: '2026-10-01' }],
    waterChangeHistory: ['2026-10-18'],
  } as any,
  speciesCatalog: [{ ...kissingGourami, waterChangeCycle: 30 }],
  tankStateEvidence: null,
  now: new Date('2026-10-25T12:00:00+09:00'),
});

assert.equal(decision.baselineDays, 7, 'reviewed structured care authority must override conflicting legacy catalog cycle');
assert.equal(decision.scheduleStatus, 'due');

console.log('care cycle authority PASS: explicit reviewed weekly guidance is structured and preferred; prose/experimental intervals are not promoted');
