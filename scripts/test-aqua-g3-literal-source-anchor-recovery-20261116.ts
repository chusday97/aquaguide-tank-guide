/** Local G3 candidate-only, literal publisher anchor recovery.
 * A model-edited quote is NEVER shown as evidence; only a long unique
 * *actual source* sentence can become a candidate for independent NLI.
 */
import assert from 'node:assert/strict';
import {recoverAquaG3LiteralOriginalFromAnchor}
 from '../apps/api/src/aquarium-qa-external-evidence-provider';
const original='A continuously running aquarium filter can make a humming noise when air gets trapped in the unit, and the noise can change depending on water movement and equipment vibration.';
const document='Background about aquarium equipment. '+original+
 ' A different paragraph explains maintenance considerations.';
const edited=original.slice(0,151)
 +' and always guarantees an infection.';
const recovered=recoverAquaG3LiteralOriginalFromAnchor(document,edited);
assert.equal(recovered,original,'must copy only exact publisher words from source');
assert.ok(document.includes(recovered));
assert.equal(edited===recovered,false,'model invented continuation cannot be kept');
assert.equal(recoverAquaG3LiteralOriginalFromAnchor(document,
 'Aquarium filters cause everything to become dangerous for all fish.'),null,
 'no long exact anchor');
assert.equal(recoverAquaG3LiteralOriginalFromAnchor(document+' '+original,edited),null,
 'duplicate source anchor fails closed');
assert.equal(recoverAquaG3LiteralOriginalFromAnchor(
 'There is no supporting source here.',edited),null,
 'unverified original absent');
const badlyChanged=original.slice(0,73)
 +' all treatment events medications and outcomes are completely and utterly certified after observation and without evidence of any mechanical cause, and should always be prescribed.';
assert.equal(recoverAquaG3LiteralOriginalFromAnchor(document,badlyChanged),null,
 'an invented long continuation cannot be rescued from superficial overlap');
console.log('AQUA_G3_LITERAL_SPAN_REPAIRED_FROM_SOURCE_NOT_MODEL_QUOTE_PASS');
