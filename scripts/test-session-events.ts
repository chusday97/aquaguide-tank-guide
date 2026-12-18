import assert from 'node:assert/strict';
import { getSessionEvents, resetSessionEvents, trackSessionEvent, configureSessionAnalyticsDelivery, setSessionAnalyticsSink, captureLegacyAnalytics } from '../src/services/analytics/session-events.service';

resetSessionEvents();
const unsafeInput = {
  action: 'complete',
  status: 'watch',
  entry: 'aquarium',
  userDescription: '这里不应被记录',
  answers: { odor: '明显异味' },
};
trackSessionEvent('daily_check_completed', unsafeInput);
let events = getSessionEvents();
assert.equal(events.length, 1);
assert.deepEqual(Object.keys(events[0]).sort(), [
  'action',
  'appVersion',
  'badcaseCount',
  'badcaseKind',
  'candidateCount',
  'durationBucket',
  'entry',
  'failureReason',
  'filterType',
  'goal',
  'locale',
  'name',
  'occurredAt',
  'pairKey',
  'riskLevel',
  'source',
  'status',
  'task',
  'unknownReason',
]);
assert.equal(JSON.stringify(events).includes('这里不应被记录'), false);
assert.equal(JSON.stringify(events).includes('明显异味'), false);

trackSessionEvent('compatibility_pair_evaluated', {
  action: 'evaluate_pair',
  status: 'insufficient_data',
  entry: 'compatibility_v2',
  source: 'rules',
  pairKey: 'sp_0436__sp_0431',
  unknownReason: 'unresolved_identity',
});
events = getSessionEvents();
assert.equal(events[1].pairKey, 'sp_0431__sp_0436', 'catalog pair keys must be direction-independent and normalized');
assert.equal(events[1].status, 'insufficient_data');
assert.equal(events[1].unknownReason, 'unresolved_identity');

trackSessionEvent('compatibility_pair_evaluated', {
  action: 'evaluate_pair',
  status: 'not_recommended',
  entry: 'compatibility_v2',
  source: 'rules',
  pairKey: 'sp_0039__sp_0431',
  unknownReason: 'public_evidence_insufficient',
});
events = getSessionEvents();
assert.equal(events[2].status, 'not_recommended');
assert.equal(events[2].unknownReason, 'public_evidence_insufficient', 'a stronger verdict may still carry an independent machine-readable data limitation');

trackSessionEvent('compatibility_pair_evaluated', {
  action: 'evaluate_pair',
  status: 'caution',
  pairKey: '../../user-text__sp_0431',
  unknownReason: '../../user-text' as any,
});
events = getSessionEvents();
assert.equal(events[3].pairKey, undefined, 'free text/path-like values must not enter pair telemetry');
assert.equal(events[3].unknownReason, undefined, 'unknown reasons must be restricted to the machine-readable compatibility allowlist');
assert.equal(JSON.stringify(events).includes('../../user-text'), false);

trackSessionEvent('compatibility_pair_evaluated', {
  action: 'evaluate_pair',
  status: 'compatible',
  pairKey: 'sp_0431__sp_0431',
});
events = getSessionEvents();
assert.equal(events[4].pairKey, undefined, 'self-pairs are not valid compatibility telemetry');

trackSessionEvent('compatibility_badcase_observed', {
  action: 'observe_badcase',
  status: 'insufficient_data',
  entry: 'full_compatibility',
  source: 'rules',
  badcaseKind: 'identity_resolution_failed',
  badcaseCount: 3,
  unknownReason: 'unresolved_identity',
});
events = getSessionEvents();
assert.equal(events[5].badcaseKind, 'identity_resolution_failed');
assert.equal(events[5].badcaseCount, 3);

resetSessionEvents();
assert.equal(getSessionEvents().length, 0);

configureSessionAnalyticsDelivery(true);
const first = trackSessionEvent('product_opened', { action: 'open' });
captureLegacyAnalytics('species_favorited', { species_id: 'sp_0017' });
const delivered: Array<{ name: string; occurredAt: string; properties: Record<string, unknown> }> = [];
setSessionAnalyticsSink(event => delivered.push(event));
assert.deepEqual(delivered.map(event => event.name), ['product_opened', 'species_favorited']);
assert.equal(delivered[0].occurredAt, first.occurredAt);
trackSessionEvent('daily_check_completed', unsafeInput);
assert.equal(delivered.length, 3);
assert.equal(JSON.stringify(delivered).includes('明显异味'), false);
configureSessionAnalyticsDelivery(false);
trackSessionEvent('product_opened', { action: 'open' });
assert.equal(delivered.length, 3);
resetSessionEvents();
console.log('deferred analytics: ordered delivery, original timestamp, sanitized payload and disabled state PASS');

console.log('session events: allowlist, pair-key normalization, privacy rejection and memory-only reset passed');
