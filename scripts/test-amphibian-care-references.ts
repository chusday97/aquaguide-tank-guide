import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import {
  amphibianCareIds,
  getAmphibianCareReference,
} from '../src/data/catalogAmphibianCareReferences';

assert.deepEqual([...amphibianCareIds], ['sp_0007', 'sp_0008', 'sp_0009']);

for (const id of amphibianCareIds) {
  const fish = fishData.find((f) => f.id === id);
  assert.ok(fish, `fishData must contain ${id}`);
  const profile = getAmphibianCareReference(fish);
  assert.ok(profile, `amphibian care profile must resolve for ${id}`);
  assert.ok(profile.sources.length >= 1, `${id} must cite at least one institutional source`);
  assert.ok(
    profile.sources.every((s) => /^https:\/\//.test(s.url)),
    `${id} sources must have https URLs`,
  );
  assert.equal(profile.fields.length, 6, `${id} must expose all 6 amphibian husbandry fields`);
  assert.equal(
    getAmphibianCareReference({ id, scientificName: 'Mismatched species' }),
    null,
    `${id} must fail closed on scientificName mismatch`,
  );
}

console.log('✅ test-amphibian-care-references: all 3 amphibian profiles & guards passed.');
