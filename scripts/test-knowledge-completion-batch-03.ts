import assert from 'node:assert/strict';
import { fishData } from '../src/data/fishData';
import { getReviewedCompatibilityProfile } from '../src/data/compatibilityEvidence';
import { phase2Batch03Authority, phase2Batch03Knowledge, phase2Batch03Subjects } from '../src/modules/knowledge/phase2Batch03Authority';
import { getReviewedSpeciesKnowledge } from '../src/modules/knowledge/speciesKnowledge';

const ids = Object.keys(phase2Batch03Subjects);
for (const id of ids) {
  assert.ok(fishData.some(item => item.id === id), `${id}: missing catalog object`);
  const effective = getReviewedSpeciesKnowledge(id);
  if (id === 'sp_0112' || id === 'sp_0115') {
    // Later reviewed behavior/space evidence supersedes the early source-limited batch.
    assert.ok(effective, `${id}: missing later reviewed knowledge`);
    assert.equal(effective.socialBehavior?.evidence.reviewStatus, 'reviewed');
    assert.equal(effective.socialBehavior?.swimmingZone, id === 'sp_0112' ? 'upper' : 'middle');
  } else {
    assert.equal(effective, phase2Batch03Knowledge[id], `${id}: missing direct knowledge or unsupported promotion`);
  }
  if (['sp_0052', 'sp_0112', 'sp_0115'].includes(id)) {
    assert.ok(getReviewedCompatibilityProfile(id), `${id}: later reviewed Compatibility authority must supersede the old batch-03 absence expectation`);
  } else {
    assert.equal(getReviewedCompatibilityProfile(id), undefined, `${id}: unsupported variant must not gain a Compatibility profile from this old batch`);
  }
  for (const section of [phase2Batch03Knowledge[id]?.environment, phase2Batch03Knowledge[id]?.socialBehavior, phase2Batch03Knowledge[id]?.spaceAndGrowth]) {
    assert.equal(section?.evidence.reviewStatus, 'reviewed');
    assert.ok(section?.evidence.sourceIds.length);
  }
  for (const field of ['feeding', 'care'] as const) {
    const authority = phase2Batch03Authority[id]?.[field];
    assert.equal(authority?.status, 'reviewed_unknown');
    assert.ok(authority?.citationIds.length);
    assert.ok(authority?.factEvidence.trim());
  }
}
assert.equal(phase2Batch03Knowledge.sp_0052?.environment?.evidence.confidence, 'verified');
assert.equal(phase2Batch03Knowledge.sp_0112?.environment?.evidence.confidence, 'verified');
assert.equal(phase2Batch03Knowledge.sp_0115?.environment?.evidence.confidence, 'verified');
for (const id of ids.slice(3)) assert.equal(phase2Batch03Knowledge[id]?.environment?.evidence.confidence, 'unknown', `${id}: variant inherited unsupported environment`);
console.log(`knowledge completion batch 03 contract: PASS (${ids.length} direct records)`);
