/** Frozen RAG source-scope boundary: decorations are not taxonomic fish IDs.
 * Root cause: '鼠鱼 ... 沉木下' was mapped to sp_0346 (driftwood/hardscape)
 * and the archived 2-call Qwen answer had zero cited source authority.
 * Keep plants and named real Corydoras identities working.
 */
import assert from 'node:assert/strict';
import {fishData} from '../src/data/fishData';
import {buildAquariumBaselineRoute,extractAquariumSpeciesIds,classifyAquariumQaDomain}
 from '../src/modules/knowledge/retrieval/retrieval.baseline';
const hardscape=fishData.find(f=>f.id==='sp_0346');
assert.ok(hardscape);
assert.equal(hardscape.category,'硬景/底床');
assert.match(hardscape.name,/沉木/u);
const root='鼠鱼换到另一个缸以后常躲在沉木下，喂食时仍会出来，可能有哪些原因？';
const original=buildAquariumBaselineRoute(root);
assert.equal(original.domainDecision,'aquarium');
assert.equal(original.risk,'low');
assert.ok(!original.speciesIds.includes(hardscape.id),
 'Decoration cannot occupy animal speciesIds or be treated as living taxon');
const panda=buildAquariumBaselineRoute('熊猫鼠换缸后总躲在沉木下面，可能有哪些原因？');
assert.ok(panda.speciesIds.includes('sp_0443'),'real named Corydoras identity retained');
assert.ok(!panda.speciesIds.includes(hardscape.id));
const pygmy=buildAquariumBaselineRoute('精灵鼠吃东西后躲藏可能是因为什么？');
assert.ok(pygmy.speciesIds.includes('sp_0053'));
const pebble=buildAquariumBaselineRoute('我鱼缸里的青龙石会让水变硬吗？');
assert.equal(pebble.domainDecision,'aquarium');
assert.deepEqual(pebble.speciesIds,[]);
const driftwood=buildAquariumBaselineRoute('沉木新放进鱼缸以后水变黄，怎么处理？');
assert.equal(driftwood.domainDecision,'aquarium');
assert.deepEqual(driftwood.speciesIds,[]);
assert.deepEqual(extractAquariumSpeciesIds('鼠鱼换缸后躲在沉木下'),[],
 'generic 鼠鱼 cannot be guessed as a particular species');
assert.equal(classifyAquariumQaDomain('鱼缸里有沉木'),'aquarium');
console.log('AQUA_HARDSCAPE_TAXON_ROUTE_GATE_PASS',JSON.stringify({
 originalSpeciesIds:original.speciesIds,namedCory:panda.speciesIds,
 otherCory:pygmy.speciesIds,hardscapeNeverTaxon:true,
 projectScientificReview:false,parentM0:'FAILED',production:'BLOCKED',
}));
