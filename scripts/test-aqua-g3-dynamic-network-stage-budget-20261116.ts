/** G3-local network budget cannot silently change V2's search fallbacks.
 * Do not confuse a Europe PMC URL candidate with factual support.
 */
import assert from 'node:assert/strict';
import {shouldAquaTryBroadModelSourceSearch}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
assert.equal(shouldAquaTryBroadModelSourceSearch(0,0,1),true,
 'unflagged V2 must retain its legacy broad source search');
assert.equal(shouldAquaTryBroadModelSourceSearch(0,0,1,false),true);
assert.equal(shouldAquaTryBroadModelSourceSearch(0,0,1,true),false,
 'opt-in G3 can avoid slow redundant search only with real academic URLs');
assert.equal(shouldAquaTryBroadModelSourceSearch(0,0,0,true),true,
 'no academic results: G3 must still attempt generic search');
assert.equal(shouldAquaTryBroadModelSourceSearch(1,0,0,true),false);
assert.equal(shouldAquaTryBroadModelSourceSearch(0,1,0,false),false);
console.log('AQUA_G3_ONLY_FAST_ACADEMIC_DISCOVERY_V2_DEFAULT_PRESERVED_PASS');
