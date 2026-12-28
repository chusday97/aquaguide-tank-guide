import assert from 'node:assert/strict';
import { buildM2FieldGapTriage, classifyReviewedUnknown } from './aqua-m2-field-gap-67-25-triage-20261128';

const rows = buildM2FieldGapTriage();
const get = (species: string, field: string) => {
  const found = rows.find(row => row.speciesId === species && row.field === field);
  assert.ok(found, 'Missing direct gap');
  return found;
};
assert.equal(rows.length, 95);
assert.equal(rows.filter(row => row.lane === 'NEW_SOURCE_DISCOVERY').length, 61);
assert.equal(rows.filter(row => row.lane === 'REVIEWED_UNKNOWN_SCOPE_REPAIR').length, 25);
assert.equal(rows.filter(row => row.lane === 'EXISTING_DRAFT_REVIEWER').length, 9);
assert.deepEqual(rows.filter(row => row.lane === 'EXISTING_DRAFT_REVIEWER')
  .map(row => row.speciesId + '/' + row.field).sort(), [
    'sp_0025/territoriality', 'sp_0060/social_behavior', 'sp_0061/social_behavior',
    'sp_0106/social_behavior', 'sp_0134/social_behavior', 'sp_0458/social_behavior',
    'sp_0470/social_behavior', 'sp_0472/social_behavior', 'sp_0473/social_behavior',
  ]);
assert.equal(get('sp_0198','tank_size').reasonCode,'CONFLICTING_MINIMUM_VOLUME_SOURCES');
assert.equal(get('sp_0185','ph').reasonCode,'SINGLE_OPTIMUM_NOT_VALID_PH_RANGE');
assert.equal(get('sp_0047','territoriality').reasonCode,'BREEDING_NEST_DEFENSE_NOT_PERMANENT_TERRITORY');
assert.equal(get('sp_0023','predation').reasonCode,'DIET_WITHOUT_EXACT_AQUARIUM_PREY_DIRECTION_STAGE');
assert.equal(get('sp_0040','predation').lane,'NEW_SOURCE_DISCOVERY');
assert.equal(get('sp_0458','social_behavior').reasonCode,'DRAFT_SCIENCE_AND_RECORD_RIGHTS_SIGNOFF_PENDING');
assert.ok(rows.filter(row => row.lane === 'REVIEWED_UNKNOWN_SCOPE_REPAIR')
  .every(row => row.citationIds.length > 0 && row.originalReviewNotes.length > 0));
assert.ok(rows.every(row => row.mayAutoApprove === false));
assert.equal(rows.filter(row => row.field === 'predation' && row.lane === 'NEW_SOURCE_DISCOVERY').length,14);
assert.equal(rows.filter(row => row.field === 'social_behavior' && row.lane === 'NEW_SOURCE_DISCOVERY').length,15);
assert.equal(get('sp_0061','predation').scientificName,get('sp_0137','predation').scientificName);
assert.notEqual(get('sp_0061','predation').speciesId,get('sp_0137','predation').speciesId);
assert.throws(() => classifyReviewedUnknown({speciesId:'sp_0047',field:'predation'}, [], ['some-id']), /WITHOUT_PROVENANCE/);
assert.throws(() => classifyReviewedUnknown({speciesId:'sp_0047',field:'predation'}, ['a note'], []), /WITHOUT_PROVENANCE/);
console.log('AQUA_M2_67_25_SOURCE_AND_UNKNOWN_TRIAGE_PASS 61 new sources 25 evidence gaps 9 drafts; preserved glass catfish reviewer, no automatic permissions');
