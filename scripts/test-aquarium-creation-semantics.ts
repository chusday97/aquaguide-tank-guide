import assert from 'node:assert/strict';
import { aquariumUpdateSchema } from '../packages/contracts/src/business';
import { buildAquariumWriteInput } from '../src/services/repository/api-aquaguide.repository';
import type { Aquarium } from '../src/types';
import { createAquariumDraft, getAquariumSetupStatus, normalizeAquariumRecord } from '../src/services/aquarium/aquarium-setup.service';

const draft = createAquariumDraft('真实新缸', new Date('2026-08-09T08:00:00.000Z'));
assert.equal(draft.startedAt, '2026-08-09');
assert.equal(draft.dimensions, undefined);
assert.equal(draft.waterType, undefined);
assert.equal(draft.targetTemperature, undefined);
assert.equal(draft.equipment, undefined);
assert.equal(draft.lastWaterChangeDate, undefined);

const normalized = normalizeAquariumRecord({ id: 'tank-1', name: '空缸', fishes: [] });
assert.equal(getAquariumSetupStatus(normalized), 'empty');
assert.equal(getAquariumSetupStatus({ ...normalized, fishes: [{ id: 'stock-1', fishId: 'sp_0001', quantity: 1, entryDate: '2026-08-09' }] }), 'incomplete');
assert.equal(getAquariumSetupStatus({ ...normalized, dimensions: { length: '60', width: '30', height: '30' }, waterType: 'Freshwater' }), 'usable');
assert.equal(getAquariumSetupStatus({ ...normalized, dimensions: { length: '60', width: '30', height: '30' }, waterType: 'Freshwater', targetTemperature: '25', equipment: { filter: '无' } }), 'complete');

// A freshly created cloud aquarium reads SQL NULL for unknown dates.
// Reproduce that runtime response rather than relying on TypeScript's optional types.
const cloudTank = { id: 'cloud-null-fixture', name: '云端新缸', fishes: [], waterType: 'Freshwater',
  dimensions: { length: '60', width: '30', height: '35' }, targetTemperature: '25',
  ph: '7.2', hardnessDgh: '8', startedAt: '2026-12-17', startedAtSource: 'created',
  lastWaterChangeDate: null, lastWaterStoredDate: null, startedAtConfirmedAt: null,
} as unknown as Aquarium;
const writeInput = JSON.parse(JSON.stringify({ ...buildAquariumWriteInput(cloudTank), version: 1 }));
assert.equal(aquariumUpdateSchema.safeParse(writeInput).success, true);
for (const field of ['lastWaterChangeAt', 'lastWaterStoredAt', 'startedAtConfirmedAt']) assert.equal(field in writeInput, false);
assert.equal(writeInput.ph, 7.2);
assert.equal(writeInput.hardnessDgh, 8);
const cleared = buildAquariumWriteInput({ ...cloudTank, ph: undefined, hardnessDgh: undefined });
assert.equal(cleared.ph, null);
assert.equal(cleared.hardnessDgh, null);
assert.equal(aquariumUpdateSchema.safeParse({ ...cleared, version: 1 }).success, true);

console.log('aquarium creation semantics verified: unknown facts stay unknown and setup status is derived');
