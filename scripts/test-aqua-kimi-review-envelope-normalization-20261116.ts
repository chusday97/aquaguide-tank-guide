/** Syntactic normalization is allowed ONLY for complete independent
 * Reviewer decisions; no source, support axis or action permission invented.
 * No model/network call.
 */
import assert from 'node:assert/strict';
import {normalizeAquaKimiReviewerDecisions}
 from './aqua-rag-m0-bailian-kimi-k3';
const expected=[{id:'a',passageId:'publisher#0'},
 {id:'b',passageId:'publisher#1'}];
const decision=(id:string,passageId:string)=>({
 id,passageId,status:'supported',verifiedRelation:'observation',
 originalSpan:'Most aquarium fish are diurnal, meaning they move about during the day and rest at night.',
 supportAxes:{subject:true,condition:true,relation:true,conclusion:true},
 questionRelevance:true,reason:'approved by independent semantic assessment',
 taskEffectProof:{relation:'generic_background',
  questionFocusQuote:'熄灯后变安静',originalEffectQuote:'rest at night'}
});
const full=[decision('a','publisher#0'),decision('b','publisher#1')];
for(const raw of [JSON.stringify(full),JSON.stringify(JSON.stringify(full)),
 JSON.stringify(JSON.stringify({decisions:full}))]){
 const restored=JSON.parse(normalizeAquaKimiReviewerDecisions(raw,expected));
 assert.equal(restored.decisions.length,2);
 assert.deepEqual(restored.decisions,full);
}
const invalids=[
 [decision('a','publisher#0')],
 [decision('a','publisher#0'),decision('a','publisher#0')],
 [decision('a','forged#9'),decision('b','publisher#1')],
 [{...decision('a','publisher#0'),supportAxes:{subject:true}},
  decision('b','publisher#1')],
 [{...decision('a','publisher#0'),taskEffectProof:undefined},
  decision('b','publisher#1')],
 [{...decision('a','publisher#0'),questionRelevance:undefined},
  decision('b','publisher#1')],
 [{...decision('a','publisher#0'),originalSpan:''},
  decision('b','publisher#1')]
];
for(const raw of invalids)assert.throws(()=>
 normalizeAquaKimiReviewerDecisions(JSON.stringify(raw),expected),
 /AQUA_G3_KIMI_REVIEW_ENVELOPE_/u);
assert.throws(()=>
 normalizeAquaKimiReviewerDecisions(JSON.stringify('non decision'),expected),
 /AQUA_G3_KIMI_REVIEW_ENVELOPE_/u);
console.log('AQUA_KIMI_REVIEW_JSON_ENVELOPE_STRICT_NO_SOURCE_GRANT_PASS');
