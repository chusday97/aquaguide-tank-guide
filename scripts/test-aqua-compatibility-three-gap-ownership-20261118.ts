import assert from 'node:assert/strict';
import { getCompatibilityMissingExplanation } from '../src/services/compatibility/compatibility-missing-explanation.service';
import type { TankCompatibilityRule, TankCompatibilityResult } from '../src/lib/tankCompatibilityEngine';

const rule = (code: string, basis: TankCompatibilityRule['basis'] = 'species_trait'): TankCompatibilityRule => ({
  code, title: code, evidence: code, severity: 'medium', basis, confidence: 'unknown',
  reviewStatus: 'draft', affectedSpeciesIds: [], citations: [],
});
const describe = (
  status: TankCompatibilityResult['status'],
  ...rules: TankCompatibilityRule[]
) => getCompatibilityMissingExplanation({ status, missingData: rules });

const tank = describe('insufficient_data', rule('tank_volume_missing', 'tank_condition'));
assert.equal(tank.cause, 'tank_input');
assert.match(tank.headline, /鱼缸条件/);
assert.match(tank.userAction || '', /长、宽、高/);
assert.equal(tank.systemAction, null);
assert.deepEqual(tank.missingIdentity, []);
assert.deepEqual(tank.missingScience, []);

const identity = describe('insufficient_data', rule('species_identity_unresolved'));
assert.equal(identity.cause, 'identity');
assert.equal(identity.userAction, null);
assert.match(identity.systemAction || '', /物种或品系身份/);

const science = describe('insufficient_data', rule('species_runtime_profile_missing'));
assert.equal(science.cause, 'science_evidence');
assert.equal(science.userAction, null);
assert.match(science.systemAction || '', /专业风险证据/);

const mixed = describe(
  'insufficient_data',
  rule('tank_volume_missing', 'tank_condition'),
  rule('species_identity_unresolved'),
  rule('species_evidence_unreviewed'),
  rule('tank_length_missing', 'tank_condition'),
);
assert.equal(mixed.cause, 'identity');
assert.equal(mixed.missingIdentity.length, 1);
assert.equal(mixed.missingScience.length, 1);
assert.match(mixed.systemAction || '', /物种或品系身份/);
assert.match(mixed.systemAction || '', /专业风险证据/);
assert.ok(mixed.systemAction);
assert.equal((mixed.userAction || '').match(/长、宽、高/g)?.length, 1);

const unknown = describe('insufficient_data', rule('some_new_unreviewed_risk', 'tank_condition'));
assert.equal(unknown.cause, 'science_evidence');
assert.equal(unknown.userAction, null, 'Unknown rules should not be assigned to user by guessing');
assert.ok(unknown.systemAction, 'Unknown risks must remain Aqua-owned science gaps');

const resolved = describe('caution', rule('tank_volume_missing', 'tank_condition'));
assert.equal(resolved.cause, 'none');
assert.equal(resolved.headline, '');
assert.equal(resolved.userAction, null);

console.log(JSON.stringify({ result: 'PASS', cases: 6, preservation: 'projection_only', releaseAuthority: 'unchanged' }));
